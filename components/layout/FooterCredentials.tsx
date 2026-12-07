import { layoutCopy } from "@/content/layout";
import type { FooterCredential } from "@/content/types";
import { ui } from "@/content/ui";
import { cn } from "@/lib/cn";

/** Line drawings on a 24px grid, stroked in the current colour. */
function CredentialIcon({ icon }: { icon: FooterCredential["icon"] }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[18px]"
    >
      {icon === "shield" ? (
        <>
          {/* A shield with a tick. */}
          <path d="M12 3.2 5 6v5.2c0 4.3 2.9 8 7 9.6 4.1-1.6 7-5.3 7-9.6V6l-7-2.8Z" />
          <path d="m8.9 12.1 2.2 2.2 4.1-4.3" />
        </>
      ) : (
        <>
          {/* A rosette: a ring with a tick and two ribbons. */}
          <circle cx="12" cy="9.5" r="5.6" />
          <path d="m9.8 9.6 1.6 1.6 2.8-3" />
          <path d="M8.7 14 7.6 20.5l4.4-2.2 4.4 2.2-1.1-6.5" />
        </>
      )}
    </svg>
  );
}

/**
 * The footer's last line, under the Trustpilot strip (the owner, 2026-12-05): the clinic's
 * registration with Styrelsen for Patientsikkerhed and its Kosmetika membership, each an icon in
 * a sand disc and the text (content/layout.ts → footer.credentials). A line with an `href` is an
 * external link (new tab, 44px row); without one it is plain text, so nothing looks clickable that
 * is not. Aligned like the Trustpilot strip above: centred from 1024px, on the left gutter below.
 * One step smaller than the strip's text (`text-fine`, 32px discs; the owner, 2026-12-07: "lidt
 * mindre … så den ikke stikker længere ud end trustpilot"), so the row is never wider than the strip.
 * Stacked below 768px, one row from 768px.
 */
export function FooterCredentials({ className }: { className?: string }) {
  const { credentials, credentialsLabel } = layoutCopy.footer;
  // A market without any (README → "Rebranding til fillox.no") renders nothing, not an empty list.
  if (credentials.length === 0) return null;

  return (
    <ul
      aria-label={credentialsLabel}
      className={cn(
        "flex flex-col gap-1 md:flex-row md:flex-wrap md:gap-x-8 md:gap-y-1 lg:justify-center",
        className,
      )}
    >
      {credentials.map((credential) => {
        const content = (
          <>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-footer-card text-footer-accent">
              <CredentialIcon icon={credential.icon} />
            </span>
            <span className="text-fine leading-[1.4] font-semibold text-pretty text-on-footer decoration-1 underline-offset-[3px] group-hover:underline group-focus-visible:underline">
              {credential.label}
            </span>
          </>
        );
        return (
          <li key={credential.label}>
            {credential.href ? (
              <a href={credential.href} target="_blank" rel="noopener" className="group flex min-h-11 items-center gap-3">
                {content}
                <span className="sr-only">{` (${ui.opensInNewTab})`}</span>
              </a>
            ) : (
              <span className="flex min-h-11 items-center gap-3">{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
