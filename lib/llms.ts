import { site } from "@/config/site";
import { blogPostHref, hasArticleBody, posts } from "@/content/blog";
import { clinics } from "@/content/clinics";
import { layoutCopy } from "@/content/layout";
import { legalNav, treatmentCategories } from "@/content/navigation";
import { aboutPage } from "@/content/pages/about";
import { blogPage } from "@/content/pages/blog";
import { clinicsPage } from "@/content/pages/clinics";
import { contactPage } from "@/content/pages/contact";
import { fillersPage } from "@/content/pages/fillers";
import { financingPage } from "@/content/pages/financing";
import { homePage } from "@/content/pages/home";
import { llmsCopy } from "@/content/pages/llms";
import { menPage } from "@/content/pages/men";
import { newHerePage } from "@/content/pages/new-here";
import { practitionerPage } from "@/content/pages/practitioner";
import { treatmentsOverview } from "@/content/pages/treatments";
import { pricesPage } from "@/content/prices";
import { routes } from "@/content/routes";
import { team, teamMemberHref } from "@/content/team";
import { getTreatment, treatmentHref } from "@/content/treatments";
import { formatPrice } from "@/lib/format";
import { fillTemplate } from "@/lib/template";

/** Absolute URL of a site path ("/" → "https://fillox.dk"). */
const abs = (path: string) => (path === "/" ? site.url : `${site.url}${path}`);

/** One Markdown list item: "- [title](url): text", or "- [title](url)" without text. */
const item = (title: string, url: string, text?: string) => `- [${title}](${url})${text ? `: ${text}` : ""}`;

const section = (heading: string, lines: string[]) => (lines.length ? [`## ${heading}`, "", ...lines, ""] : []);

type Meta = { title: string; description?: string };

/**
 * The text of /llms.txt (content/pages/llms.ts explains the file). Built from the same content as
 * the pages and the sitemap: pages with their own title and description, every treatment (once,
 * under its first category) with its short text and lowest price, the open clinics with address and
 * hours (a coming clinic with its note), the practitioners with a profile page, the published
 * articles with a written text, and the contact details.
 */
export function buildLlmsTxt(): string {
  const pages: [Meta, string][] = [
    [treatmentsOverview.meta, routes.treatments],
    [fillersPage.meta, routes.fillers],
    [menPage.meta, routes.men],
    [pricesPage.meta, routes.prices],
    [financingPage.meta, routes.financing],
    [clinicsPage.meta, routes.clinics],
    [practitionerPage.index.meta, routes.practitioners],
    [aboutPage.meta, routes.about],
    [newHerePage.meta, routes.newHere],
    [blogPage.meta, routes.blog],
    [contactPage.meta, routes.contact],
    [{ title: layoutCopy.booking.metaTitle, description: layoutCopy.booking.metaDescription }, routes.booking],
  ];

  const listed = new Set<string>();
  const categories = treatmentCategories.flatMap((category) => {
    const lines = category.treatments.flatMap((slug) => {
      const treatment = getTreatment(slug);
      if (!treatment || listed.has(slug)) return [];
      listed.add(slug);
      const price = treatment.priceFrom === undefined ? "" : ` ${fillTemplate(llmsCopy.priceFrom, { price: formatPrice(treatment.priceFrom) })}`;
      return [item(treatment.name, abs(treatmentHref(slug)), `${treatment.short}${price}`)];
    });
    return section(fillTemplate(llmsCopy.categoryHeading, { category: category.name }), lines);
  });

  const clinicLines = clinics.map((clinic) => {
    const where =
      clinic.status === "open"
        ? `${clinic.address.join(", ")}. ${clinic.hours.map((h) => `${h.days} ${h.hours}`).join(", ")}.`
        : (clinic.openingNote ?? "");
    return item(clinic.fullName, abs(`${routes.clinics}#${clinic.slug}`), where);
  });

  const practitionerLines = team.map((member) =>
    item(member.fullName ?? member.name, abs(teamMemberHref(member.slug)), member.title ?? member.role),
  );

  const articleLines = posts.filter(hasArticleBody).map((post) => item(post.title, abs(blogPostHref(post.slug)), post.excerpt));

  const contactLines = [
    `- ${llmsCopy.phoneLabel}: [${site.contact.phone}](${site.contact.phoneHref})`,
    `- ${llmsCopy.emailLabel}: [${site.contact.email}](${site.contact.emailHref})`,
    item(layoutCopy.booking.title, abs(routes.booking)),
    `- ${site.company.registrationLabel} ${site.company.registrationNumber}`,
  ];

  return [
    `# ${site.name}`,
    "",
    `> ${homePage.meta.description}`,
    "",
    layoutCopy.footer.tagline,
    "",
    ...section(llmsCopy.pagesHeading, pages.map(([meta, path]) => item(meta.title, abs(path), meta.description))),
    ...categories,
    ...section(llmsCopy.clinicsHeading, clinicLines),
    ...section(llmsCopy.practitionersHeading, practitionerLines),
    ...section(llmsCopy.articlesHeading, articleLines),
    ...section(llmsCopy.contactHeading, contactLines),
    ...section(llmsCopy.optionalHeading, legalNav.map((link) => item(link.label, abs(link.href)))),
  ]
    .join("\n")
    .trimEnd()
    .concat("\n");
}
