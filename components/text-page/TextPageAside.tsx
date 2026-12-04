import { ButtonLink, Eyebrow } from "@/components/ui";
import { ui } from "@/content/ui";
import type { TextPageContent } from "@/content/types";
import { cn } from "@/lib/cn";

type TextPageAsideProps = {
  aside: NonNullable<TextPageContent["aside"]>;
  titleId: string;
  className?: string;
};

/**
 * CTA card beside the text (sand, radius 18 / 24 like every card, as the 6art / mar booking card).
 * The first action is the primary accent button, the rest are outline buttons (all the same
 * height). Buttons are full width on mobile and in the desktop side column, side by side
 * on tablet. The text is the site's card text (`text-body`; leading 1.65, 1.75 from 768px; the
 * design's 15px `text-body-sm` until 2026-12-01). Wide (≥1280px, type scale): the title grows
 * 22 → 25px (`text-h3`), the text 16 → 18px and the padding 28 → 32px.
 */
export function TextPageAside({ aside, titleId, className }: TextPageAsideProps) {
  return (
    <aside aria-labelledby={titleId} className={cn("rounded-[18px] bg-sand p-5 md:rounded-[24px] md:p-7 xl:p-fluid-28/32", className)}>
      {aside.eyebrow ? <Eyebrow className="mb-1.5">{aside.eyebrow}</Eyebrow> : null}
      <h2 id={titleId} className="font-heading text-[20px] leading-[1.25] tracking-display text-balance text-heading md:text-h3">
        {aside.title}
      </h2>
      {/* Balanced: in the narrow side column `text-pretty` still left "behandlere." alone. */}
      {aside.text ? <p className="mt-2 text-body leading-[1.65] text-balance text-muted md:leading-[1.75]">{aside.text}</p> : null}
      {/* The credit warning next to /finansiering's application button: semibold, heading colour. */}
      {aside.note ? (
        <p className="mt-2 text-body leading-[1.65] font-semibold text-balance text-heading md:leading-[1.75]">{aside.note}</p>
      ) : null}
      <div className="mt-5 flex flex-col gap-2.5 md:mt-6 md:flex-row md:flex-wrap lg:flex-col">
        {aside.actions.map((action, i) => (
          <ButtonLink
            key={action.href}
            href={action.href}
            variant={i === 0 ? "primary" : "outline"}
            size="mdTight"
            mobileSize="lg"
            // The primary button gets a transparent 1px border so it is exactly as tall as the
            // outline buttons (1px accent border) on the same padding.
            className={cn("max-md:w-full lg:w-full", i === 0 && "border border-transparent")}
            // Another site (Sundhed+'s application) opens in a new tab, as the Trustpilot links.
            {...(action.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
          >
            {action.label}
            {action.href.startsWith("http") ? <span className="sr-only">{` (${ui.opensInNewTab})`}</span> : null}
          </ButtonLink>
        ))}
      </div>
    </aside>
  );
}
