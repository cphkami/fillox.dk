import type { ClinicMapPin } from "@/content/pages/clinics";
import type { Clinic, ImageRef } from "@/content/types";
import { cn } from "@/lib/cn";
import { PinPulse } from "./PinPulse";

/** The map artwork's own size (public/images/clinics/kort.svg, viewBox 0 0 350 220). */
const ART_WIDTH = 350;
const ART_HEIGHT = 220;
/** The part of the artwork a card shows: about 1.45× the whole map, centred on the clinic. */
const VIEW_WIDTH = 240;
const VIEW_HEIGHT = 140;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

type ClinicLocationMapProps = {
  /** The clinic this card is about: its pin is the one with the label and the pulse. */
  clinic: Clinic;
  clinics: Clinic[];
  /** Map artwork (content/pages/clinics.ts → map.image), the same file as the mobile overview map. */
  image: ImageRef;
  /** Every clinic's pin, in % of the artwork (content/pages/clinics.ts → map.pins). */
  pins: ClinicMapPin[];
  className?: string;
};

/**
 * The desktop clinic card's location view (the owner, 2026-12-07: "en location view ligesom på
 * mobil men bare for hver klinik fremfor billeder"), in place of a photo from 768px: the mobile
 * overview map (ClinicMap) cropped around this clinic, its pin labelled, the other clinics as
 * small muted dots for context.
 *
 * The artwork is drawn by an inline <svg> whose viewBox is the crop (VIEW_WIDTH × VIEW_HEIGHT,
 * centred on the pin, kept inside the artwork) with `preserveAspectRatio="xMidYMid slice"`, so it
 * covers the card's slot at every width (200px / 260px high, 7:3 from 1280px) and the slot shows
 * the middle of the crop. The pins are HTML on top: the slot is a size container, and a point
 * (x, y) of the artwork sits at 50% + (x − crop centre) × scale, where the slice scale is
 * max(slot width / VIEW_WIDTH, slot height / VIEW_HEIGHT) = max(100cqw / 240, 100cqh / 140).
 *
 * Decorative for assistive technology (the card's address and "Rutevejledning" carry the
 * information). With a mouse the whole map opens the directions (the same link as
 * "Rutevejledning", out of the tab order). The pin pulses twice when the map comes into view, in
 * the mobile map's order (450ms per pin, so the four cards pulse one after the other), and again
 * when the card is hovered or gets keyboard focus (PinPulse; the same finite pulse as the mobile
 * pins, each done within 5 s); nothing moves with prefers-reduced-motion.
 */
export function ClinicLocationMap({ clinic, clinics, image, pins, className }: ClinicLocationMapProps) {
  const own = pins.find((pin) => pin.slug === clinic.slug);
  const toArt = (pin: ClinicMapPin) => ({ x: (pin.x / 100) * ART_WIDTH, y: (pin.y / 100) * ART_HEIGHT });
  const centre = own ? toArt(own) : { x: ART_WIDTH / 2, y: ART_HEIGHT / 2 };
  const viewX = clamp(centre.x - VIEW_WIDTH / 2, 0, ART_WIDTH - VIEW_WIDTH);
  const viewY = clamp(centre.y - VIEW_HEIGHT / 2, 0, ART_HEIGHT - VIEW_HEIGHT);
  const scale = `max(${100 / VIEW_WIDTH}cqw, ${100 / VIEW_HEIGHT}cqh)`;
  const place = (pin: ClinicMapPin) => {
    const { x, y } = toArt(pin);
    return {
      left: `calc(50% + ${(x - (viewX + VIEW_WIDTH / 2)).toFixed(2)} * ${scale})`,
      top: `calc(50% + ${(y - (viewY + VIEW_HEIGHT / 2)).toFixed(2)} * ${scale})`,
    };
  };
  const soon = clinic.status === "coming-soon";

  return (
    <div
      aria-hidden="true"
      data-pin-map=""
      className={cn("relative h-full overflow-hidden bg-sand [container-type:size]", className)}
    >
      <svg
        viewBox={`${viewX.toFixed(2)} ${viewY.toFixed(2)} ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        <image href={image.src} width={ART_WIDTH} height={ART_HEIGHT} />
      </svg>

      {/* The other clinics: small muted dots, no labels. */}
      {pins
        .filter((pin) => pin !== own && clinics.some((c) => c.slug === pin.slug))
        .map((pin) => (
          <span
            key={pin.slug}
            style={place(pin)}
            className="absolute size-2.5 -translate-1/2 rounded-full bg-accent/35 ring-2 ring-white/80"
          />
        ))}

      {clinic.directionsHref ? (
        // Mouse users: the map opens the directions. Keyboard and screen-reader users have the
        // card's own "Rutevejledning" link, so this one is out of the tab order.
        <a
          href={clinic.directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          className="absolute inset-0"
        />
      ) : null}

      {own ? (
        <span
          style={place(own)}
          className={cn(
            "pointer-events-none absolute flex -translate-y-1/2 items-center gap-2",
            own.labelSide === "right" ? "-translate-x-[10px]" : "-translate-x-[calc(100%-10px)] flex-row-reverse",
          )}
        >
          <span className="relative size-5 shrink-0">
            {soon ? null : (
              <PinPulse
                delayMs={pins.indexOf(own) * 450}
                className="absolute inset-0 rounded-full bg-accent group-hover/card:animate-pin-pulse-card group-has-[:focus-visible]/card:animate-pin-pulse-card motion-reduce:hidden"
              />
            )}
            <span
              className={cn(
                "absolute inset-0 rounded-full ring-4 ring-white/90",
                soon ? "border-[3px] border-accent bg-cream" : "bg-accent",
              )}
            />
          </span>
          <span className="rounded-full bg-white px-3.5 py-1.5 text-ui leading-[1.3] font-semibold whitespace-nowrap text-accent shadow-[0_2px_10px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]">
            {clinic.name}
          </span>
        </span>
      ) : null}
    </div>
  );
}
