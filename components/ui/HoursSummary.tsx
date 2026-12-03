import { cn } from "@/lib/cn";

/**
 * Opening hours as one line joined by "·", e.g. ["Man–fre 9–18", "Lør 10–17"]
 * (Clinic.hours formatted) or ["Hverdage 10–19", "Weekend 10–17"] (Clinic.hoursSummary split
 * on " · "). A narrow column wraps between parts: a part moves to the next line as a whole and
 * only breaks inside (balanced) when it alone is wider than the box ("Microneedling med NCTF 135
 * HA" on a 320px screen was cut off while parts never wrapped). When a part wraps, its "·" (drawn
 * in the column gap) falls outside the box and is clipped, so no line starts or ends with a
 * dangling separator. `lg:flex-col` in className stacks the parts one per line from lg (the
 * separators are clipped the same way). Also used for price labels ("Sunekos Performa · 3
 * behandlinger": components/treatment/PriceSection, components/prices/PriceCategories).
 */
export function HoursSummary({
  parts,
  as: Tag = "p",
  className,
}: {
  parts: string[];
  /** "span" inside phrasing content (e.g. a link's spans); it still lays out as a block. */
  as?: "p" | "span";
  className?: string;
}) {
  // No hours known yet (a newly opened clinic): render nothing rather than an empty line.
  if (parts.length === 0) return null;
  if (parts.length < 2) return <Tag className={className}>{parts[0]}</Tag>;
  return (
    <Tag className={cn("flex flex-wrap gap-x-[.75em] overflow-hidden", className)}>
      {parts.map((part, i) => (
        <span key={i} className="min-w-0 text-balance">
          {/* Inline text (no-break spaces around the dot, about .75em wide), not an inline-block:
              the hover underline of a link around the label then runs through the separator. */}
          {/* tracking-normal: in a tracked label (2px, the profile eyebrows) the separator was 6px
              wider than the .75em it is pulled back, so a wrapped second line started 6px in. */}
          {i > 0 ? <span className="-ml-[.75em] tracking-normal">{"\u00a0·\u00a0"}</span> : null}
          {part}
        </span>
      ))}
    </Tag>
  );
}

/** "Hverdage 10–19 · Weekend 10–17" → ["Hverdage 10–19", "Weekend 10–17"]. */
export const splitHours = (text: string) => text.split(/\s+·\s+/);
