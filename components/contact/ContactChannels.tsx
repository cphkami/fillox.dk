import Link from "next/link";
import type { ReactNode } from "react";
import { ResponsiveText } from "@/components/ui";
import type { ContactChannel } from "@/content/pages/contact";
import { cn } from "@/lib/cn";

function ChannelCard({ href, className, children }: { href?: string; className: string; children: ReactNode }) {
  // No href: an information card (no link, no arrow). tel:/mailto: are plain anchors;
  // internal pages go through next/link.
  if (!href) return <div className={className}>{children}</div>;
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

type ContactChannelsProps = {
  channels: ContactChannel[];
  label: string;
};

/**
 * The three contact cards (phone, e-mail, on-call doctor). Desktop (6ko): label + value
 * on the left, a note on the right, the on-call card on the rose band (`bg-band`, the
 * design's dark accent card). Mobile (mc): large tap targets with an arrow circle, the on-call card
 * in sand. A card without `href` is not a link and has no arrow (none today: the on-call card
 * calls the akut number, 35 10 00 50). Label and value look like the footer's contact cards on
 * the same page (ARCHITECTURE → "Like for like"): the label is the eyebrow at every width (bold,
 * +2px, accent; band-accent on the rose card), the value Figtree 600, 19px, `text-h3` from 1024px
 * with -0.01em, as the footer's (it grew at 768px here, so the two differed at 768–1023), espresso
 * (on-band on the rose card). Until 2026-12-01 the value was Poppins 500
 * and the phone label muted semibold, the value accent on phones (as in mc).
 */
export function ContactChannels({ channels, label }: ContactChannelsProps) {
  return (
    <ul aria-label={label} className="flex flex-col gap-4 md:gap-3 xl:gap-fluid-12">
      {channels.map((channel) => {
        const accent = channel.tone === "accent";
        const linked = !!channel.href;
        return (
          <li key={channel.id} data-surface={accent ? "band" : undefined}>
            <ChannelCard
              href={channel.href}
              className={cn(
                "group relative flex items-center justify-between gap-4 rounded-[18px] px-5 py-[18px] transition-colors md:flex-wrap md:gap-y-1 md:rounded-[24px] md:px-7 md:py-[22px] xl:px-fluid-28 xl:py-fluid-22",
                accent ? "bg-sand md:bg-band" : "bg-white shadow-card",
                // Hover: the band a shade deeper (8% on-band mixed in; the band text stays ≥ 5:1).
                accent && linked && "md:hover:bg-[color-mix(in_oklab,var(--color-band)_92%,var(--color-on-band))]",
              )}
            >
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-micro font-bold tracking-[2px] text-accent uppercase md:mb-1.5",
                    accent && "md:text-band-accent",
                  )}
                >
                  <ResponsiveText mobile={channel.labelShort} desktop={channel.label} />
                </span>
                <span
                  className={cn(
                    "mt-0.5 block text-[19px] font-semibold break-words text-heading md:mt-0 lg:text-h3 lg:tracking-[-.01em]",
                    accent && "md:text-on-band",
                    !accent && linked && "md:group-hover:text-accent",
                  )}
                >
                  <ResponsiveText mobile={channel.valueShort} desktop={channel.value} />
                </span>
                {/* Below 768px the note is a third line under the value (the phone hours, the reply
                    time, the on-call number); the design (mc) hid it, so on a phone the hours
                    appeared nowhere on the site (2026-12-03). */}
                <span className="mt-1 block text-small text-muted md:hidden">{channel.note}</span>
              </span>
              {/* From 768px the note sits on the right, as in 6ko. text-small: 14px as in the design,
                  15px at 1600+ where the card is wide. */}
              <span className={cn("shrink-0 text-right text-small max-md:hidden", accent ? "text-band-body" : "text-muted")}>
                {channel.note}
              </span>
              {linked ? (
                <span
                  aria-hidden="true"
                  // The accent card is sand itself below 768px, so its badge is white (a sand badge
                  // disappeared and left a bare arrow).
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-full text-accent md:hidden",
                    accent ? "bg-white" : "bg-sand",
                  )}
                >
                  →
                </span>
              ) : null}
            </ChannelCard>
          </li>
        );
      })}
    </ul>
  );
}
