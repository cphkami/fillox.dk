import Image from "next/image";
import Link from "next/link";
import { ConsentSettingsButton } from "@/components/consent";
import { HoursSummary } from "@/components/ui/HoursSummary";
import { JoinedLines } from "@/components/ui/JoinedLines";
import { site } from "@/config/site";
import { clinics } from "@/content/clinics";
import { consentCopy } from "@/content/consent";
import { layoutCopy } from "@/content/layout";
import { footerNav, legalNav } from "@/content/navigation";
import { routes } from "@/content/routes";
import { ui } from "@/content/ui";
import { buttonClasses } from "@/components/ui";
import { containerClasses } from "@/components/ui/Container";
import { FooterCredentials } from "./FooterCredentials";
import { FooterNewsletter } from "./FooterNewsletter";
import { FooterTrust } from "./FooterTrust";
import { logoSizes } from "./logoSizes";
import { NavLink } from "./NavLink";

type ContactCard = {
  label: string;
  value: string;
  href: string;
  /** A page on the site: rendered with next/link and a trailing arrow ("Find en tid →"). */
  internal?: boolean;
};

/** The contact band: three equal ways to reach Fillox (phone, e-mail, online booking). */
const contactCards: ContactCard[] = [
  { label: ui.callUs, value: site.contact.phone, href: site.contact.phoneHref },
  { label: ui.writeUs, value: site.contact.email, href: site.contact.emailHref },
  {
    label: layoutCopy.footer.bookingCard.label,
    value: layoutCopy.footer.bookingCard.value,
    href: site.booking.href,
    internal: true,
  },
];

/**
 * The legal links and the "Cookieindstillinger" button: 44px rows below lg; from lg an invisible
 * hit area 8px wider on each side and 44px high, centred on the text (the text does not move).
 */
const legalLinkClasses =
  "hover:text-footer-accent hover:underline hover:decoration-1 hover:underline-offset-[3px] max-lg:inline-flex max-lg:min-h-11 max-lg:items-center lg:relative lg:after:absolute lg:after:-inset-x-2 lg:after:inset-y-[calc(50%-22px)]";

const cardClasses =
  "group block rounded-[18px] bg-footer-card px-5 py-4 transition-colors hover:bg-footer-card-hover focus-visible:bg-footer-card-hover md:rounded-[24px] lg:px-7 lg:py-[22px]";

function ContactCardLink({ card }: { card: ContactCard }) {
  const content = (
    <>
      {/* The eyebrow look (Eyebrow: `text-micro`, bold, +2px), as "NYHEDSBREV" above the cards. */}
      <span className="mb-1 block text-micro font-bold tracking-[2px] text-footer-accent uppercase lg:mb-1.5">
        {card.label}
      </span>
      <span className="block text-[19px] font-semibold break-words text-on-footer lg:text-h3 lg:tracking-[-.01em]">
        {card.value}
        {card.internal ? (
          <>
            {" "}
            <span
              aria-hidden="true"
              className="inline-block leading-none transition-transform duration-200 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
            >
              →
            </span>
          </>
        ) : null}
      </span>
    </>
  );

  // Not prefetched, like the footer links: the header's "Book tid" already leads to the page.
  return card.internal ? (
    <Link href={card.href} prefetch={false} className={cardClasses}>
      {content}
    </Link>
  ) : (
    <a href={card.href} className={cardClasses}>
      {content}
    </a>
  );
}

/**
 * Footer block (design 6a bottom / mf bottom) in the header's colour (the owner, 2026-11-25:
 * "footer har den samme farve som header, lidt lysere beige"; it was a Sandbeige band): offwhite
 * like the page, opened by a hairline and set on the content gutter like the header, so its text
 * lines up with every section's; the beige is in its cards (`footer-card` = sand). Tokens in
 * app/globals.css (`--color-footer*`), espresso text, the dark logo and the accent button: newsletter signup (owner, 2026-10; `FooterNewsletter`, whose
 * "Tilmeld" is the footer's only filled button); contact band with three equal cards: phone, e-mail and
 * online booking ("Book online · Find en tid →", owner 2026-10: two buttons in the footer made no
 * sense, the header keeps its sticky "Book tid"); logo + tagline; one column per clinic; footer
 * links, with the financing strip above them (an outline button to /finansiering and the credit
 * warning, 2026-12-03); copyright + legal links + the "Cookieindstillinger" button (reopens the cookie banner,
 * components/consent); the Trustpilot strip (owner, 2026-10; `FooterTrust`); the registration and
 * membership line (owner, 2026-12-05; `FooterCredentials`). Spans the
 * fluid site canvas with the content gutter (like the header), its fr-based grids spread with the
 * width.
 *
 * Below 1024px the block is one column: logo + tagline, newsletter, the three contact cards
 * (stacked below 768px, one row from 768px), clinics, links, legal, Trustpilot, registration and
 * membership.
 */
export function Footer() {
  const clinicsHref = routes.clinics;
  const copyright = `© ${site.name} · ${site.company.registrationLabel} ${site.company.registrationNumber}`;

  return (
    <footer className={`${containerClasses("content")} mt-surface bg-footer`}>
      <div
        data-surface="footer"
        className="flex flex-col gap-[22px] border-t border-footer-line pt-9 pb-7 text-footer-body lg:block lg:pt-fluid-64 lg:pb-8"
      >
        {/* Newsletter (hidden on /blog, which has its own band right above the footer). Below lg a
            divider above it sets it apart from the logo; the divider under it belongs to the
            contact cards, so a page without the newsletter still has one line there. */}
        <FooterNewsletter className="border-t border-footer-line pt-7 lg:mb-10 lg:border-t-0 lg:border-b lg:pt-0 lg:pb-10" />

        {/* Contact band: three equal cards (phone, e-mail, online booking), stacked below 768px. */}
        <ul className="flex flex-col gap-2.5 max-lg:border-t max-lg:border-footer-line max-lg:pt-7 md:grid md:grid-cols-3 lg:mb-10 lg:gap-6 lg:border-b lg:border-footer-line lg:pb-10">
          {contactCards.map((card) => (
            <li key={card.href} className="flex flex-col *:flex-1">
              <ContactCardLink card={card} />
            </li>
          ))}
        </ul>

        {/* Brand + clinics. Below lg the wrapper dissolves so the brand can move above the contact band.
            1024–1279px: narrower gaps and a narrower brand column, so every clinic column fits its
            street on one line ("Nordre Frihavnsgade 13A") and the four columns stay the same height. */}
        <div className="contents lg:grid lg:grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,1.08fr))] lg:gap-6 lg:border-b lg:border-footer-line lg:pb-10 xl:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))] xl:gap-10">
          <div className="order-first flex flex-col gap-[22px] text-small leading-[1.6] lg:order-none lg:gap-5 lg:leading-[1.7]">
            {/* The dark logo (the header's). In Windows high contrast it keeps a white plate (a dark
                canvas would swallow it), as in the header. */}
            <Image
              src={site.brand.logoDark}
              alt={site.name}
              width={site.brand.logoWidth}
              height={site.brand.logoHeight}
              sizes={logoSizes(24, 28, 30)}
              // 24px mobile · 28px desktop · 28 → 30px from 1280 (in proportion to the 22 / 30 → 32px header logo).
              className="h-6 w-auto self-start forced-colors:bg-white forced-colors:forced-color-adjust-none lg:h-7 xl:h-[clamp(28px,calc(20px+0.625vw),30px)]"
            />
            {/* Balanced: the last word never stands alone ("… læger og / sygeplejersker."). */}
            <p className="max-w-[30ch] text-balance max-lg:max-w-none">{layoutCopy.footer.tagline}</p>
          </div>

          <ul
            aria-label={layoutCopy.footer.clinicsLabel}
            className="flex flex-col md:grid md:grid-cols-2 md:gap-x-10 lg:col-span-4 lg:grid-cols-4 lg:gap-x-6 xl:gap-x-10"
          >
            {clinics.map((c) => (
              <li
                key={c.slug}
                className="border-t border-footer-line py-4 text-small leading-[1.6] lg:border-0 lg:py-0 lg:leading-[1.7]"
              >
                <Link
                  href={`${clinicsHref}#${c.slug}`}
                  // The invisible after: box makes the name a 44px touch target without moving it.
                  className="relative mb-1 block text-body font-semibold text-on-footer after:absolute after:inset-x-0 after:-inset-y-2.5 hover:text-footer-accent hover:underline hover:decoration-1 hover:underline-offset-[3px] lg:mb-2"
                >
                  {c.name}
                </Link>
                {c.status === "coming-soon" ? (
                  <p className="font-semibold text-footer-accent lg:mt-2.5">{c.openingNote}</p>
                ) : (
                  <>
                    <p>
                      <JoinedLines parts={c.address} separator=", " />
                    </p>
                    <HoursSummary
                      parts={c.hours.map((h) => `${h.days} ${h.hours}`)}
                      className="text-footer-accent lg:mt-2.5 lg:flex-col"
                    />
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Footer links + legal. Not prefetched (still client-side navigation): they are on every
            page, and prefetching them all on scroll costs more mobile data than the rare click saves. */}
        {/* From lg: two centred rows, the links and under them the legal line, over the centred
            Trustpilot strip (owner 2026-11-28: the footer's second menu "kan godt gøres bedre … måske
            align center"; it was links left, legal right). 28px between the rows keeps their 44px hit
            areas from overlapping. */}
        <div className="flex flex-col gap-[22px] lg:items-center lg:gap-y-7 lg:pt-7">
          {/* Financing (the owner, 2026-12-03): a button to /finansiering with the credit warning
              beside it from 1024px (centred, as the rows under it) and under it below, on a hairline
              like every footer section on a phone. The outline pill keeps the newsletter's "Tilmeld"
              the only filled button. Not prefetched, as the footer links. */}
          <div className="flex flex-col items-start gap-3 border-t border-footer-line pt-[22px] lg:flex-row lg:items-center lg:justify-center lg:gap-5 lg:border-0 lg:pt-0">
            {/* NavLink: aria-current="page" on /finansiering, as the footer's other links. */}
            <NavLink href={routes.financing} prefetch={false} className={buttonClasses({ variant: "outline", size: "xs" })}>
              {layoutCopy.footer.financing.label}
            </NavLink>
            <p className="text-small leading-[1.6] font-semibold text-pretty text-on-footer">
              {layoutCopy.footer.financing.warning}
            </p>
          </div>
          {/* Below lg the links are 44px rows (touch targets) with no gap; the padding above and the
              negative margin below keep the first and last line where the design has them. From lg
              (one row) an invisible after: box enlarges each link's hit area to 44px high and 8px wider on each side. */}
          <nav aria-label={layoutCopy.footer.navLabel} className="max-lg:-mb-[11px]">
            <ul className="grid grid-cols-2 gap-x-4 border-t border-footer-line pt-[7px] text-ui-sm text-on-footer md:grid-cols-3 lg:flex lg:flex-wrap lg:justify-center lg:gap-7 lg:border-0 lg:pt-0">
              {footerNav.map((l) => (
                <li key={l.href}>
                  <NavLink
                    href={l.href}
                    prefetch={false}
                    // Below lg the whole grid cell is the link (44px high), not only the word.
                    className="hover:text-footer-accent hover:underline hover:decoration-1 hover:underline-offset-[3px] max-lg:flex max-lg:min-h-11 max-lg:items-center lg:relative lg:after:absolute lg:after:-inset-x-2 lg:after:inset-y-[calc(50%-22px)]"
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          {/* Legal text is `text-small` at every width (14 → 15px; 12px below 1024 until 2026-12-01). */}
          <div className="text-small leading-[1.7] text-footer-body lg:flex lg:flex-wrap lg:justify-center lg:gap-6 lg:leading-normal">
            {/* One per row below 414px (see the list): the copyright line takes a 44px row too, so
                the four lines stand on one 44px rhythm (it sat 23px over the first link, which then
                read as part of its line, 2026-12-01). */}
            <p className="max-[413px]:flex max-[413px]:min-h-11 max-[413px]:items-center">{copyright}</p>
            <nav aria-label={layoutCopy.footer.legalLabel}>
              {/* 44px touch targets below lg; the negative margin keeps the line where it was. At
                  14px the three need a ≈ 396px screen to share one line, so below 414px (with room
                  for other font rendering) they stand one per row, without the separator dots (a
                  wrapped "· Cookieindstillinger" would start its line with a dot; 390px did), right
                  under the copyright row (no negative top margin there). */}
              <ul className="flex flex-wrap max-lg:-mb-[11px] max-[413px]:flex-col max-[413px]:items-start min-[414px]:max-lg:-mt-[11px] lg:gap-6">
                {legalNav.map((l, i) => (
                  <li key={l.href} className="max-lg:flex max-lg:items-center">
                    {i > 0 ? (
                      <span aria-hidden="true" className="max-[413px]:hidden lg:hidden">
                        &nbsp;·&nbsp;
                      </span>
                    ) : null}
                    <NavLink href={l.href} prefetch={false} className={legalLinkClasses}>
                      {l.label}
                    </NavLink>
                  </li>
                ))}
                {/* Reopens the cookie banner (components/consent); only when the market has tags. */}
                {site.analytics.gtmId ? (
                  <li className="max-lg:flex max-lg:items-center">
                    <span aria-hidden="true" className="max-[413px]:hidden lg:hidden">
                      &nbsp;·&nbsp;
                    </span>
                    <ConsentSettingsButton label={consentCopy.footerButton} className={legalLinkClasses} />
                  </li>
                ) : null}
              </ul>
            </nav>
          </div>
        </div>

        {/* Trustpilot, then the registration and membership line (the owner, 2026-12-05), the
            last lines of the footer on every page. */}
        <FooterTrust className="border-t border-footer-line pt-6 lg:mt-7 lg:pt-7" />
        <FooterCredentials className="-mt-2 lg:mt-4" />
      </div>
    </footer>
  );
}
