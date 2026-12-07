import Image from "next/image";
import type { ClinicMapPin } from "@/content/pages/clinics";
import type { Clinic, ImageRef } from "@/content/types";
import { cn } from "@/lib/cn";

type ClinicMapProps = {
  /** Accessible name of the map group. */
  label: string;
  /** Map artwork, drawn at the design's 350 × 220 ratio. */
  image: ImageRef;
  pins: ClinicMapPin[];
  clinics: Clinic[];
  className?: string;
};

/**
 * Stylised clinic map (design mk, "Kort øverst"): static artwork with one pin per
 * clinic. Each pin jumps to that clinic's card (#slug). Pins are placed in % of the
 * artwork.
 *
 * The frame keeps the artwork's 350 × 220 ratio up to 260px high (mk: 350 × 220 at
 * 390px), so the map never fills a large phone or small tablet screen. Once capped,
 * the artwork and its pins sit together in a full-width 350:220 layer cropped by the
 * frame (like object-fit: cover; object-position: 50% 45%, a touch above centre as the
 * pins sit in the upper-middle band), so the pins stay on their spot. Uncapped, the
 * layer and the frame are the same box.
 *
 * Motion (the owner, 2026-12-07: "gør de cirkler interaktiv"): each open clinic's dot sends out a
 * soft ring twice, one pin after the other (450ms apart, all done within 5 s: WCAG 2.2.2), then
 * rests; none with prefers-reduced-motion. A tapped pin presses in and its label turns plum; the
 * page glides to the card (`data-smooth-anchors`, app/globals.css), which flashes a short ring
 * (ClinicCard, `target:`).
 */
export function ClinicMap({ label, image, pins, clinics, className }: ClinicMapProps) {
  return (
    <div
      role="group"
      aria-label={label}
      data-smooth-anchors=""
      className={cn("relative aspect-[350/220] max-h-[260px] w-full overflow-hidden rounded-[24px] bg-sand", className)}
    >
      <div className="absolute inset-x-0 top-[45%] aspect-[350/220] -translate-y-[45%]">
        {/* The map is the mobile LCP of /klinikker, so it is fetched at high priority. */}
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover"
        />
        <ul>
          {pins.map((pin, index) => {
            const clinic = clinics.find((c) => c.slug === pin.slug);
            if (!clinic) return null;
            const soon = clinic.status === "coming-soon";
            return (
              <li key={pin.slug}>
                <a
                  href={`#${pin.slug}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className={cn(
                    "group absolute flex -translate-y-1/2 items-center gap-1.5 rounded-full",
                    // 44px-high invisible tap area (mobile spec: secondary tap targets min. 44px).
                    "before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-['']",
                    pin.labelSide === "right" ? "-translate-x-[7px]" : "-translate-x-[calc(100%-7px)] flex-row-reverse",
                  )}
                >
                  <span aria-hidden="true" className="relative size-3.5 shrink-0">
                    {soon ? null : (
                      <span
                        className="absolute inset-0 animate-pin-pulse rounded-full bg-accent motion-reduce:hidden"
                        style={{ animationDelay: `${index * 450}ms` }}
                      />
                    )}
                    <span
                      className={cn(
                        "absolute inset-0 rounded-full ring-3 ring-white/90 transition-transform duration-150 group-active:scale-90",
                        soon ? "border-[3px] border-accent bg-cream" : "bg-accent",
                      )}
                    />
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-micro leading-[1.35] font-semibold whitespace-nowrap text-accent shadow-[0_2px_8px_color-mix(in_srgb,var(--color-ink)_10%,transparent)] transition-colors group-hover:bg-accent group-hover:text-on-accent group-active:bg-accent group-active:text-on-accent">
                    {clinic.name}
                    {soon && clinic.openingNote ? <span className="sr-only">{`, ${clinic.openingNote}`}</span> : null}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
