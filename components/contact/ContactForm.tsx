"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { buttonClasses } from "@/components/ui/Button";
import { HoneypotField } from "@/components/ui/HoneypotField";
import { inlineLinkClasses } from "@/components/ui/inlineLink";
import type { ContactFormCopy } from "@/content/pages/contact";
import { cn } from "@/lib/cn";
import { formPost, honeypotValue, isValidEmail, submitForm } from "@/lib/forms";
import { useHydrated } from "@/lib/useHydrated";
import { useMediaQuery } from "@/lib/useMediaQuery";

type Field = "name" | "email" | "phone" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "success";

/** Order in which invalid fields receive focus: the visual order on each layout. */
const FIELD_ORDER: Field[] = ["name", "phone", "email", "message"];
const FIELD_ORDER_MOBILE: Field[] = ["name", "email", "phone", "message"];

/** Digits, spaces, "+", "-", "(" and ")", with at least 6 digits. */
const PHONE_PATTERN = /^\+?[\d\s()-]+$/;

/** Tailwind's md breakpoint (48rem): below it the mobile design (mc) applies. */
const MOBILE_QUERY = "(max-width: 47.99rem)";

/**
 * The form's plain POST for its provider (config/site.ts → forms.contact): name, action, the
 * provider's hidden control fields and the honeypot's field name. A constant: the same in the
 * server HTML and in the browser.
 */
const post = formPost("contact");
/** No plain POST at this provider: the form can only be sent once React runs (see below). */
const scriptOnly = post.action === undefined;

/**
 * The privacy-policy link in the fine print: the site's inline link (components/ui/inlineLink),
 * one unbroken line, and an invisible hit area 15px above and below the link's own box (15–16px high at
 * text-fine, so the target is 45–46px; 12px gave 39–41px). It stays clear of the submit button, which
 * sits 20px below the line on mobile (14px gap + mt-1.5) and 24px from 768px (18px + mt-1.5).
 */
const privacyLinkClasses = cn(
  inlineLinkClasses,
  "relative whitespace-nowrap after:absolute after:-inset-x-1 after:-inset-y-[15px]",
);

/**
 * The line under the disabled button of a form that needs JavaScript (see ContactForm): the
 * submit error's look. Its two links (phone, e-mail) can wrap onto neighbouring lines, so they get
 * no invisible hit area (one would cover the other's text): 4px of padding above and below
 * instead, which makes each at least 24px high and takes no room in the line.
 */
const scriptOnlyLineClasses = "text-small leading-[1.6] font-semibold text-accent md:col-span-2";
const scriptOnlyLinkClasses =
  "py-1 whitespace-nowrap underline decoration-rule-strong underline-offset-[3px] transition-colors hover:decoration-accent";

/**
 * Mobile (mc): white pills, 52px high. Desktop (6ko): cream fields, 16px radius, 59px high.
 * Typed text is 16px up to 1280px (smaller text makes iOS zoom in on focus), then grows with
 * the body text (`text-body`, 18px at 1600) while the fields grow 59 → 64px (textarea
 * 120 → 132px) so the text keeps its inset. Placeholders are 15px on mobile as in mc, which
 * does not trigger the zoom.
 * Border: --color-field (Sandbeige deepened), ≥ 3:1 so the field's edge is visible (WCAG 1.4.11):
 * 3.40:1 against the sand card on mobile, 3.99 on the offwhite desktop field (whose fill is only
 * 1.05:1 on the white card). The design's hairline (line) was 1.1–1.4:1. Plum on hover and focus.
 */
const fieldBase =
  "block w-full border border-field bg-white px-5 text-[16px] text-ink transition-colors hover:border-accent focus:border-accent aria-[invalid=true]:border-accent md:bg-cream xl:text-body";
/**
 * One placeholder colour everywhere, --color-placeholder (5.0:1 on offwhite, 5.25:1 on white).
 * The design's lighter desktop grey (6ko, #9a8b87) failed WCAG AA and is gone.
 */
const placeholderColor = "placeholder:text-placeholder max-md:placeholder:text-[15px]";
const inputClasses = cn(
  fieldBase,
  placeholderColor,
  "h-[52px] rounded-full md:h-[59px] md:rounded-[16px] xl:h-fluid-59/64",
);

type ContactFormProps = {
  copy: ContactFormCopy;
  /** Clinic names for the clinic picker. */
  clinics: string[];
  titleId: string;
  className?: string;
};

/**
 * "Send en besked" (6ko / mc): name, phone, e-mail, clinic and message, and a fine-print line
 * above the button that links to the privacy policy's contact-form section (mc's consent box was
 * removed on 2026-11-26, content/pages/contact.ts → form.privacy). Validates on submit, sends
 * the fields to the form's provider via lib/forms.ts (submitForm; the component does not know
 * which provider: ARCHITECTURE.md → "Forms providers"), and shows inline errors, a submit error
 * and a success message. Without JavaScript the form posts straight to the provider
 * (method="post" to `formPost("contact").action`), which ends on the /kontakt/tak thank-you
 * page. A provider without a plain POST gives no action (Formspree, where the form is today: a
 * form posted there without JavaScript would end on a page at formspree.io): then the submit
 * button is disabled until React runs (a disabled default button also blocks Enter), so the form
 * can never be posted to this site's own address or put in a URL, and a line under the button
 * (`copy.noScript`) gives the phone number and the e-mail address instead. How that state looks
 * is CSS (app/globals.css → `[data-script-only]`, set on the form until React runs), as for the
 * newsletter (components/ui/NewsletterForm): on a normal page load nothing shows (the button
 * keeps its look for the moment before hydration, the line is hidden, so nothing moves); without
 * JavaScript the button looks disabled and the <noscript> copy of the line shows; with JavaScript
 * on but still no React after 8 seconds (a blocked or failed script, a very slow connection) the
 * button dims and the line (`data-script-only-note`) appears.
 * A request without an answer ends after lib/forms.ts's time limit, with the submit error.
 */
export function ContactForm({ copy, clinics, titleId, className }: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [submitFailed, setSubmitFailed] = useState(false);
  // Native validation (required, type="email") until React runs, so the no-JS POST never sends
  // an empty or malformed form; then the inline validation takes over.
  const hydrated = useHydrated();
  /**
   * Chosen clinic, shown by the styled overlay over the select. null in the server HTML and
   * until the select has mounted in the browser; meanwhile the select shows its own text.
   */
  const [clinic, setClinic] = useState<string | null>(null);

  const isMobile = useMediaQuery(MOBILE_QUERY);
  /**
   * The select is uncontrolled so a choice made before hydration survives it. When it
   * mounts, read its value (it may already be set) so the overlay shows the right clinic.
   */
  const syncClinic = useCallback((el: HTMLSelectElement | null) => {
    if (el) setClinic(el.value);
  }, []);
  const showOverlay = clinic !== null;

  const successRef = useRef<HTMLDivElement>(null);
  /** Where focus goes after the next render (set by handlers, consumed by the effect). */
  const focusNext = useRef<Field | "success" | null>(null);

  const uid = useId();
  const id = (key: string) => `${uid}-${key}`;

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (!target) return;
    if (target === "success") successRef.current?.focus();
    else document.getElementById(id(target))?.focus();
  });

  const { fields } = copy;

  if (status === "success") {
    return (
      <FormCard titleId={titleId} title={copy.title} className={className}>
        <div
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="rounded-[18px] bg-white px-5 py-5 focus:outline-none md:rounded-[16px] md:bg-cream md:px-6 md:py-6 md:shadow-card xl:p-fluid-24"
        >
          {/* The forms' one success message (the newsletter's too): the title Poppins `text-lead`,
              the text `text-body` under it (`text-body-sm` until 2026-12-01). */}
          <p className="font-heading text-lead tracking-display text-heading">{copy.success.title}</p>
          <p className="mt-2 text-body leading-[1.7] text-pretty text-muted">{copy.success.text}</p>
          {/* 44px touch target: a min-height on mobile, an invisible hit area from md (tablet). */}
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setSubmitFailed(false);
              setClinic(null);
              focusNext.current = "name";
              setStatus("idle");
            }}
            className="group mt-4 inline-flex items-center text-ui-sm text-ink transition-colors hover:text-accent max-md:mt-2 max-md:min-h-11 md:relative md:after:absolute md:after:-inset-x-1 md:after:-inset-y-2.5"
          >
            {/* Text-link underline as Button "textLink": plum (rule-strong), the accent on hover. */}
            <span className="border-b border-rule-strong pb-[3px] transition-colors group-hover:border-accent">
              {copy.success.again}
            </span>
          </button>
        </div>
      </FormCard>
    );
  }

  const sending = status === "sending";

  function clearError(field: Field) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (errors[field] && event.target.value.trim()) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const name = value("name");
    const email = value("email");
    const phone = value("phone");
    const message = value("message");

    const next: Errors = {};
    if (!name) next.name = copy.errors.nameRequired;
    if (!email) next.email = copy.errors.emailRequired;
    else if (!isValidEmail(email)) next.email = copy.errors.emailInvalid;
    if (phone && (!PHONE_PATTERN.test(phone) || phone.replace(/\D/g, "").length < 6)) {
      next.phone = copy.errors.phoneInvalid;
    }
    if (!message) next.message = copy.errors.messageRequired;

    setSubmitFailed(false);
    const firstInvalid = (isMobile ? FIELD_ORDER_MOBILE : FIELD_ORDER).find((f) => next[f]);
    if (firstInvalid) {
      focusNext.current = firstInvalid;
      // New object so the effect runs (and moves focus) even when the errors are unchanged.
      setErrors({ ...next });
      return;
    }
    setErrors({});

    setStatus("sending");
    try {
      await submitForm(
        "contact",
        { name, email, phone, clinic: value("clinic"), message },
        honeypotValue("contact", data),
      );
      focusNext.current = "success";
      setStatus("success");
    } catch {
      setSubmitFailed(true);
      setStatus("idle");
    }
  }

  /** The other ways to reach the clinic, for a provider that needs JavaScript (see above); rendered twice below. */
  const scriptOnlyLine = scriptOnly ? (
    <>
      {copy.noScript.text}{" "}
      <a href={copy.noScript.phone.href} className={scriptOnlyLinkClasses}>
        {copy.noScript.phone.label}
      </a>
      {copy.noScript.or}{" "}
      <a href={copy.noScript.email.href} className={scriptOnlyLinkClasses}>
        {copy.noScript.email.label}
      </a>
      {copy.noScript.end}
    </>
  ) : null;

  /** The field's hint (if it has one) and its error, in reading order. */
  const describedBy = (field: Field, hasHint = false) =>
    [hasHint ? id(`${field}-hint`) : null, errors[field] ? id(`${field}-error`) : null].filter(Boolean).join(" ") ||
    undefined;
  const invalid = (field: Field) => (errors[field] ? true : undefined);

  return (
    <FormCard titleId={titleId} title={copy.title} className={className}>
      <form
        name={post.name}
        method="post"
        action={post.action}
        // Until React runs: how the disabled button and the fallback line look (app/globals.css).
        data-script-only={scriptOnly && !hydrated ? "" : undefined}
        aria-labelledby={titleId}
        noValidate={hydrated}
        onSubmit={onSubmit}
        className="grid gap-3.5 md:grid-cols-2 md:gap-y-[18px]"
      >
        {/* The provider's control fields for the plain POST (no JavaScript); submitForm() sends its own. */}
        {post.hidden.map((field) => (
          <input key={field.name} type="hidden" name={field.name} value={field.value} />
        ))}
        <HoneypotField name={post.honeypot} offscreen={post.honeypotOffscreen} />

        {/*
          DOM (and tab) order is the desktop order: name, phone, e-mail (6ko puts phone next to
          name). The mobile design (mc) lists e-mail before phone, so below 768px CSS `order`
          moves e-mail up. Trade-off: on mobile, screen-reader and tab order read phone before
          e-mail although e-mail is shown first; keyboard use is rare there.
        */}
        <FieldRow id={id("name")} label={fields.name.label} error={errors.name} className="max-md:-order-2">
          <input
            id={id("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder={isMobile ? fields.name.placeholderShort : fields.name.placeholder}
            aria-invalid={invalid("name")}
            aria-describedby={describedBy("name")}
            onChange={clearError("name")}
            className={inputClasses}
          />
        </FieldRow>

        <FieldRow id={id("phone")} label={fields.phone.label} error={errors.phone}>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={fields.phone.placeholder}
            aria-invalid={invalid("phone")}
            aria-describedby={describedBy("phone")}
            onChange={clearError("phone")}
            className={inputClasses}
          />
        </FieldRow>

        <FieldRow id={id("email")} label={fields.email.label} error={errors.email} className="max-md:-order-1 md:col-span-2">
          <input
            id={id("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder={fields.email.placeholder}
            aria-invalid={invalid("email")}
            aria-describedby={describedBy("email")}
            onChange={clearError("email")}
            className={inputClasses}
          />
        </FieldRow>

        <FieldRow id={id("clinic")} label={fields.clinic.label} className="md:col-span-2">
          <div className="relative">
            <select
              ref={syncClinic}
              id={id("clinic")}
              name="clinic"
              defaultValue=""
              onChange={(e) => setClinic(e.target.value)}
              className={cn(
                inputClasses,
                "cursor-pointer appearance-none pe-12 [&>option]:text-ink",
                showOverlay
                  ? // Windows high contrast forces the text colour back on, so the native text shows
                    // there (and the overlay's copy of it is hidden below).
                    "text-transparent forced-colors:text-[color:CanvasText]"
                  : // Native text (no JS / before hydration): placeholder colour while the empty option is chosen.
                    "has-[option[value='']:checked]:text-placeholder",
              )}
            >
              <option value="">{fields.clinic.placeholder}</option>
              {clinics.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            {showOverlay ? (
              /* Visible value + caret: inline on mobile (mc), caret at the right edge on desktop (6ko). */
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 flex items-center px-[21px] text-[16px] max-md:text-[15px] md:justify-between xl:text-body",
                  clinic ? "text-ink" : "text-placeholder",
                )}
              >
                <span className="truncate forced-colors:invisible">{clinic || fields.clinic.placeholder}</span>
                <span className="ms-1.5 shrink-0 md:ms-3">▾</span>
              </span>
            ) : (
              /* Caret only (no JS / before hydration), in the overlay's box (inset-0): React reuses this
                 span for the overlay, so the same box means no layout shift when the page hydrates. */
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-end px-[21px] text-[16px] text-placeholder xl:text-body"
              >
                ▾
              </span>
            )}
          </div>
        </FieldRow>

        <FieldRow
          id={id("message")}
          label={fields.message.label}
          hint={fields.message.hint}
          error={errors.message}
          className="md:col-span-2"
        >
          <textarea
            id={id("message")}
            name="message"
            required
            rows={4}
            placeholder={fields.message.placeholder}
            aria-invalid={invalid("message")}
            aria-describedby={describedBy("message", !!fields.message.hint)}
            onChange={clearError("message")}
            className={cn(
              fieldBase,
              placeholderColor,
              "h-[120px] resize-none rounded-[18px] py-3.5 leading-normal md:rounded-[16px] md:py-4 xl:h-fluid-120/132",
            )}
          />
        </FieldRow>

        <p className="text-fine leading-[1.5] text-pretty text-muted md:col-span-2">
          {copy.privacy.text}{" "}
          <Link href={copy.privacy.link.href} className={privacyLinkClasses}>
            {copy.privacy.link.label}
          </Link>
          {copy.privacy.end}
        </p>

        {submitFailed ? (
          <p role="alert" className="text-small leading-[1.6] font-semibold text-accent md:col-span-2">
            {copy.errors.submit}
          </p>
        ) : null}

        <button
          type="submit"
          // Only for a provider without a plain POST (see above): no native submit before React runs.
          disabled={scriptOnly && !hydrated ? true : undefined}
          aria-disabled={sending || undefined}
          className={cn(
            buttonClasses({ variant: "primary", size: "md", mobileSize: "lg", fullWidth: true }),
            "mt-1.5 md:col-span-2",
            // 80%, not 70%: "Sender…" (the only progress feedback) stays ≥ 5:1 on every surface.
            sending && "cursor-progress opacity-80",
          )}
        >
          {sending ? copy.sending : copy.submit}
        </button>

        {scriptOnly ? (
          <>
            {/* Without JavaScript: at once, in every browser. */}
            <noscript className="md:col-span-2">
              <p className={scriptOnlyLineClasses}>{scriptOnlyLine}</p>
            </noscript>
            {/* With JavaScript but no React yet: hidden, shown by CSS after 8 seconds; gone once React runs. */}
            {hydrated ? null : (
              <p data-script-only-note="" className={scriptOnlyLineClasses}>
                {scriptOnlyLine}
              </p>
            )}
          </>
        ) : null}
      </form>
    </FormCard>
  );
}

function FormCard({
  titleId,
  title,
  className,
  children,
}: {
  titleId: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[24px] bg-sand px-5 py-7 md:bg-white md:p-10 xl:p-fluid-40/48",
        className,
      )}
    >
      {/* One short line at every width, so line-height normal (as in 6ko) stays: the
          leading-[1.1] py-[.2em] swap moves the glyphs by a sub-pixel at 768. */}
      <h2
        id={titleId}
        className="mb-3.5 font-heading text-[28px] leading-[1.15] tracking-display text-heading md:mb-6 md:text-h3-lg md:leading-normal xl:mb-fluid-24"
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

function FieldRow({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  /** Short help text between the label and the field (read before typing), id `${id}-hint`. */
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5 md:gap-2", className)}>
      <label htmlFor={id} className="text-ui-sm font-semibold text-ink">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="-mt-0.5 text-fine leading-[1.5] text-pretty text-muted">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? <ErrorText id={`${id}-error`}>{error}</ErrorText> : null}
    </div>
  );
}

function ErrorText({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <p id={id} className={cn("mt-0.5 text-fine leading-[1.5] font-semibold text-accent", className)}>
      {children}
    </p>
  );
}
