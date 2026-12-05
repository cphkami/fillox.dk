import { JsonLd, ORGANIZATION_ID, absoluteUrl, breadcrumbList, faqQuestion } from "@/components/seo";
import { site } from "@/config/site";
import type { TreatmentView } from "./treatmentView";

/**
 * schema.org Service + BreadcrumbList + FAQPage for a treatment page.
 * The Service is provided by the site-wide organisation node (root layout), whose clinics
 * carry the addresses; its Offer is the "fra" price the page shows (a minimum, not a fixed price;
 * none on a long-form page, which shows no price). The category crumb is only included when it
 * is a page of its own (For mænd → /behandlinger/for-maend, Fillers → /behandlinger/fillers, a
 * long-form page's parent → /behandlinger/rynkebehandling); otherwise it is an anchor on the overview
 * (/behandlinger#hudforbedring), which search engines treat as the overview URL itself. The shared fallback FAQ is not
 * marked up (it would be the same FAQPage on every page without its own FAQ), nor an FAQ shared by
 * several pages (`detail.faqShared`: the men's pages, which repeat Kæbelinje's, PRF hår's and
 * Laser hårfjerning's answers).
 */
export function TreatmentJsonLd({ view }: { view: TreatmentView }) {
  const url = absoluteUrl(view.path);
  const { priceFrom } = view;
  const categoryPage =
    view.category && !view.category.href.includes("#") ? [{ label: view.category.name, href: view.category.href }] : [];
  const crumbs = [view.overviewLink, ...categoryPage, { label: view.title, href: view.path }];
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: view.title,
      description: view.description,
      url,
      image: absoluteUrl(view.hero.image.src),
      provider: { "@id": ORGANIZATION_ID },
      // No Offer while the treatment takes no bookings (`detail.bookingClosed`: laser, 2026-12-06).
      ...(priceFrom !== undefined && !view.bookingClosed
        ? {
            offers: {
              "@type": "Offer",
              url,
              price: priceFrom,
              priceCurrency: site.currency,
              priceSpecification: { "@type": "PriceSpecification", minPrice: priceFrom, priceCurrency: site.currency },
            },
          }
        : {}),
    },
    breadcrumbList(crumbs),
  ];
  if (view.faqIsOwn && view.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: view.faq.map(faqQuestion),
    });
  }
  return <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />;
}
