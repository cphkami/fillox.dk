import { site } from "@/config/site";
import { openClinics } from "@/content/clinics";
import { layoutCopy } from "@/content/layout";
import { team } from "@/content/team";
import { inlineLinkClasses } from "@/components/ui";
import { ui } from "@/content/ui";
import { geckoDirectUrl, timmaReservationUrl } from "@/lib/booking";
import { cn } from "@/lib/cn";
import { formatChoice } from "@/lib/format";
import { BookingUnavailable } from "./BookingUnavailable";
import { ClinicHint, type ClinicHints } from "./ClinicHint";
import { GeckoEmbed } from "./GeckoEmbed";
import { TimmaEmbed, type TimmaClinic } from "./TimmaEmbed";

/**
 * Gecko ticks its first behandlingssted ("Fillox - City2") whatever the link says, so a clinic link
 * without a Gecko calendar id, and a practitioner link of someone who does not work in every clinic,
 * get a line naming the clinic(s) to pick (ClinicHint; copy: content/layout.ts → booking.clinicHint).
 */
function geckoClinicHints(): ClinicHints {
  const { clinicHint, params } = layoutCopy.booking;
  // A clinic name never breaks inside ("Fillox Amager / Centret" at 390px); the hint breaks between them.
  const keepTogether = (name: string) => name.replace(/ /g, " ");
  const clinicName = (slug: string) => {
    const name = openClinics.find((c) => c.slug === slug)?.fullName;
    return name ? keepTogether(name) : undefined;
  };
  return {
    [params.clinic]: Object.fromEntries(
      openClinics.filter((c) => !c.booking?.geckoCalendarId).map((c) => [c.slug, clinicHint(keepTogether(c.fullName))]),
    ),
    [params.practitioner]: Object.fromEntries(
      team.flatMap((member) => {
        const slugs = member.clinicSlugs ?? [];
        if (!slugs.length || openClinics.every((c) => slugs.includes(c.slug))) return [];
        const names = slugs.flatMap((slug) => clinicName(slug) ?? []);
        return [[member.slug, clinicHint(formatChoice(names))]];
      }),
    ),
  };
}

/**
 * The online booking on /booking for the market's provider (config/site.ts → booking):
 * - gecko (fillox.dk): Gecko Booking's calendar for every clinic. Gecko's fluid calendar keeps
 *   its 1280px width (1184px) and is centred in the card: wider, its rows (service ↔ price) and
 *   progress bar spread too far apart to read. Its text (11–14px) is set by Gecko and can't be
 *   restyled from here. Scaling the iframe up on wide screens was tried and rejected: CSS
 *   `zoom: 1.125` works in Chrome (content zoomed, Gecko's auto height still fits) but WebKit
 *   (Safari 26) zooms the content without growing its viewport, so the prices, the chevrons
 *   and the "Videre" button are cut off; a `transform: scale()` would need its own height
 *   bookkeeping around Gecko's height script and its scroll-into-view (`geckoCalcScrollTo`) on load.
 *   Above it, after a clinic or practitioner link, `ClinicHint` names the clinic(s) to tick.
 * - timma (fillox.no): a clinic picker + that clinic's TIMMA reservation page at full width.
 *   Only open clinics with a TIMMA id are offered (`npm run check:market` fails without one).
 * Adding a provider = a variant in config/types.ts (BookingConfig) + a case here.
 *
 * `className` styles the card around the embed (app/booking/page.tsx). Gecko's card keeps a
 * 640px minimum height, so the page does not jump while the calendar loads; when the calendar
 * cannot load, `BookingUnavailable` (phone and e-mail) shows in it instead; the TIMMA card wraps
 * the picker, and its iframe reserves its own height once a clinic is chosen.
 */
export function BookingEmbed({ className }: { className?: string }) {
  const booking = site.booking;
  switch (booking.provider) {
    case "gecko":
      return (
        <div className={cn("group/booking min-h-[640px]", className)}>
          {/* Hidden while the card shows BookingUnavailable (GeckoEmbed's status region has content):
              there is no calendar to pick in. */}
          <ClinicHint
            hints={geckoClinicHints()}
            className="mx-auto px-3 pt-3 pb-1 text-center text-body-sm font-semibold text-pretty text-accent group-has-[[role=status]:not(:empty)]/booking:hidden md:px-0 md:pt-0 md:pb-4 xl:max-w-[1184px]"
          />
          <GeckoEmbed
            host={booking.geckoHost}
            icCode={booking.geckoIcCode}
            title={layoutCopy.booking.iframeTitle}
            loadingText={layoutCopy.booking.loading}
            fallback={<BookingUnavailable />}
            className="mx-auto xl:max-w-[1184px]"
          />
          {/* Gecko's own page in a new window: inside the iframe Safari blocks Gecko's login cookie,
              so signing up loops there (2026-12-04). Hidden with the calendar's fallback. The link's
              invisible hit area (12px above and below) makes it a 44px touch target. */}
          <p className="mx-auto px-3 pt-4 pb-2 text-center text-body-sm text-pretty text-muted group-has-[[role=status]:not(:empty)]/booking:hidden md:px-0 md:pb-0 xl:max-w-[1184px]">
            {layoutCopy.booking.geckoDirect.text}{" "}
            <a
              href={geckoDirectUrl(booking.geckoHost, booking.geckoBookingId, booking.geckoIcCode)}
              target="_blank"
              rel="noopener"
              className={cn(inlineLinkClasses, "relative after:absolute after:-inset-x-1 after:-inset-y-3")}
            >
              {layoutCopy.booking.geckoDirect.link}
              <span className="sr-only">{` (${ui.opensInNewTab})`}</span>
            </a>
          </p>
        </div>
      );

    case "timma": {
      const { clinicPicker, params } = layoutCopy.booking;
      const clinics = openClinics.flatMap((clinic): TimmaClinic[] => {
        const timmaId = clinic.booking?.timmaId;
        if (!timmaId) return [];
        return [
          {
            slug: clinic.slug,
            name: clinic.name,
            src: timmaReservationUrl(booking.timmaBaseUrl, timmaId),
            title: clinicPicker.iframeTitle(clinic.name),
          },
        ];
      });
      return (
        <div className={className}>
          <TimmaEmbed
            clinics={clinics}
            param={params.clinic}
            copy={{ label: clinicPicker.label, hint: clinicPicker.hint, openDirect: clinicPicker.openDirect }}
          />
        </div>
      );
    }

    default: {
      const unknown: never = booking;
      throw new Error(`BookingEmbed: unknown booking provider ${JSON.stringify(unknown)}`);
    }
  }
}
