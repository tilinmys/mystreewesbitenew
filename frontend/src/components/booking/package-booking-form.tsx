"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";

import { clinic } from "@/lib/clinic";
import {
  CONSENT_TEXT,
  FIELD_ORDER,
  NOTES_LIMIT,
  TIME_WINDOWS,
  emptyDraft,
  formatDayLong,
  formatMobileInput,
  maskMobile,
  upcomingClinicDays,
  validateBooking,
  whatsappHref,
  whatsappMessage,
  type BookingDraft,
  type BookingErrors,
  type BookingField,
  type ClinicDay,
} from "@/lib/package-booking";

import styles from "./package-booking.module.css";

/*
 * The package booking form and its two endings (saved / hand to WhatsApp).
 *
 * UX rules this file keeps:
 *   - One page, four numbered sections; no wizard, so nothing is hidden
 *     behind a Next button and the whole request can be checked at a glance.
 *   - Errors appear after a field is left (or on Send), never while typing a
 *     first attempt, and clear the moment the value becomes valid.
 *   - On Send with errors: a summary at the top lists each one as a link
 *     that focuses the field; focus moves to the summary.
 *   - Choices are real radio inputs (keyboard arrows, screen readers), drawn
 *     as cards and chips.
 *   - The ending replaces the form in place and takes focus, so screen
 *     readers announce it and nobody has to scroll to find it.
 */

export type BookingPackage = { slug: string; name: string };

type Outcome =
  | { kind: "saved"; reference: string | null }
  | { kind: "whatsapp" };

const s = styles;

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function WhatsAppGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.9l6.68-1.75a12.75 12.75 0 0 0 6.23 1.62h.01c7.06 0 12.8-5.73 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05a12.71 12.71 0 0 0-9.06-3.72Zm0 23.4h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.96 1.04 1.06-3.86-.25-.4a10.57 10.57 0 0 1-1.62-5.67c0-5.85 4.76-10.61 10.62-10.61 2.83 0 5.5 1.1 7.5 3.11a10.55 10.55 0 0 1 3.11 7.5c0 5.85-4.76 10.6-10.65 10.6Zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.44 5.45 4.82.76.33 1.36.53 1.82.67.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

/* ----------------------------------------------------------------- bits */

function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={s.field} data-invalid={error ? "" : undefined}>
      <label htmlFor={id} className={s.label}>
        {label}
        {optional ? <span className={s.optional}> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className={s.hint}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className={s.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint: boolean, error?: string) {
  return [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
}

function Section({ number, title, hint, children }: { number: string; title: string; hint?: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <section className={s.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={s.sectionTitle}>
        <span className={s.sectionNumber} aria-hidden="true">
          {number}
        </span>
        {title}
      </h2>
      {hint ? <p className={s.sectionHint}>{hint}</p> : null}
      {children}
    </section>
  );
}

/* ----------------------------------------------------------------- form */

export function PackageBookingForm({ pkg }: { pkg: BookingPackage }) {
  const [draft, setDraft] = useState<BookingDraft>(() => emptyDraft(pkg.slug));
  const [touched, setTouched] = useState<Partial<Record<BookingField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<BookingErrors>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [idempotencyKey] = useState(newKey);
  // Days depend on "now" in IST, and this page is prerendered: compute them
  // in the browser only, so they are never a build day out of date.
  const [days, setDays] = useState<ClinicDay[] | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const endingRef = useRef<HTMLHeadingElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => setDays(upcomingClinicDays(12)), []);

  const errors = useMemo(() => ({ ...validateBooking(draft), ...serverErrors }), [draft, serverErrors]);
  const shown = (field: BookingField) => (submitted || touched[field] ? errors[field] : undefined);
  const visibleErrors = FIELD_ORDER.filter((field) => errors[field]);

  const set = <K extends BookingField>(field: K, value: BookingDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    if (serverErrors[field]) setServerErrors(({ [field]: _gone, ...rest }) => rest);
  };
  const touch = (field: BookingField) => setTouched((current) => (current[field] ? current : { ...current, [field]: true }));

  useEffect(() => {
    if (!outcome) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endingRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    endingRef.current?.focus({ preventScroll: true });
  }, [outcome]);

  const forSelf = draft.bookingFor === "self";
  const age = Number(draft.patientAge);
  const isMinor = draft.patientAge.trim() !== "" && Number.isInteger(age) && age > 0 && age < 18;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSubmitted(true);
    setFormError(null);

    if (Object.keys(validateBooking(draft)).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/package-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft, idempotencyKey, website: honeypot.current?.value ?? "" }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        reference?: string | null;
        errors?: BookingErrors;
        formError?: string;
      };

      if (response.ok) {
        window.gtag?.("event", "package_booking_request", { package: pkg.slug });
        setOutcome({ kind: "saved", reference: body.reference ?? null });
      } else if (response.status === 422 && body.errors) {
        setServerErrors(body.errors);
        requestAnimationFrame(() => summaryRef.current?.focus());
      } else if (response.status === 422 && body.formError) {
        setFormError(body.formError);
        requestAnimationFrame(() => summaryRef.current?.focus());
      } else {
        setOutcome({ kind: "whatsapp" });
      }
    } catch {
      // Offline or the site is unreachable: the WhatsApp hand-off still works.
      setOutcome({ kind: "whatsapp" });
    } finally {
      setSending(false);
    }
  }

  if (outcome) {
    return (
      <BookingEnding
        outcome={outcome}
        draft={draft}
        pkg={pkg}
        headingRef={endingRef}
        onEdit={() => setOutcome(null)}
      />
    );
  }

  const ids = {
    patientName: "bk-patient-name",
    patientAge: "bk-patient-age",
    contactName: "bk-contact-name",
    phone: "bk-phone",
    email: "bk-email",
    preferredDate: "bk-day",
    preferredTime: "bk-time",
    notes: "bk-notes",
    consent: "bk-consent",
  } as const;

  const showSummary = submitted && (visibleErrors.length > 0 || formError);

  return (
    <form className={s.form} onSubmit={onSubmit} noValidate aria-busy={sending || undefined}>
      <div
        ref={summaryRef}
        tabIndex={-1}
        className={s.errorSummary}
        hidden={!showSummary}
        role="alert"
        aria-labelledby="bk-error-title"
      >
        {showSummary ? (
          <>
            <p id="bk-error-title" className={s.errorSummaryTitle}>
              {formError
                ? formError
                : visibleErrors.length === 1
                  ? "One detail needs a look before we can send this."
                  : `${visibleErrors.length} details need a look before we can send this.`}
            </p>
            {visibleErrors.length ? (
              <ul>
                {visibleErrors.map((field) => (
                  <li key={field}>
                    <a
                      href={`#${ids[field as keyof typeof ids]}`}
                      onClick={(event) => {
                        event.preventDefault();
                        const target = document.getElementById(ids[field as keyof typeof ids]);
                        target?.focus();
                        target?.scrollIntoView({ block: "center" });
                      }}
                    >
                      {errors[field]}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : null}
      </div>

      {/* 01 ------------------------------------------------------------ */}
      <Section number="01" title="Who is the care for?">
        <fieldset className={s.fieldset}>
          <legend className={s.srOnly}>Who is this booking for?</legend>
          <div className={s.segmented}>
            {(
              [
                ["self", "Myself"],
                ["someone_else", "Someone else"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className={s.segment}>
                <input
                  type="radio"
                  name="bookingFor"
                  value={value}
                  checked={draft.bookingFor === value}
                  onChange={() => set("bookingFor", value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.nameRow}>
          <Field
            id={ids.patientName}
            label={forSelf ? "Your full name" : "Their full name"}
            error={shown("patientName")}
          >
            <input
              id={ids.patientName}
              className={s.input}
              type="text"
              autoComplete={forSelf ? "name" : "off"}
              autoCapitalize="words"
              spellCheck={false}
              maxLength={80}
              value={draft.patientName}
              onChange={(e) => set("patientName", e.target.value)}
              onBlur={() => touch("patientName")}
              aria-invalid={shown("patientName") ? true : undefined}
              aria-describedby={describedBy(ids.patientName, false, shown("patientName"))}
            />
          </Field>
          <Field id={ids.patientAge} label="Age" optional error={shown("patientAge")}>
            <input
              id={ids.patientAge}
              className={s.input}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={draft.patientAge}
              onChange={(e) => set("patientAge", e.target.value.replace(/\D+/g, ""))}
              onBlur={() => touch("patientAge")}
              aria-invalid={shown("patientAge") ? true : undefined}
              aria-describedby={describedBy(ids.patientAge, false, shown("patientAge"))}
            />
          </Field>
        </div>

        {isMinor ? (
          <p className={s.notice} role="status">
            As {forSelf ? "you are" : "they are"} under 18, a parent or guardian needs to come to the first visit.
            We will talk this through on the call.
          </p>
        ) : null}

        {!forSelf ? (
          <Field
            id={ids.contactName}
            label="Your name"
            hint="So we know who to ask for when we call."
            error={shown("contactName")}
          >
            <input
              id={ids.contactName}
              className={s.input}
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              spellCheck={false}
              maxLength={80}
              value={draft.contactName}
              onChange={(e) => set("contactName", e.target.value)}
              onBlur={() => touch("contactName")}
              aria-invalid={shown("contactName") ? true : undefined}
              aria-describedby={describedBy(ids.contactName, true, shown("contactName"))}
            />
          </Field>
        ) : null}

        <fieldset className={`${s.fieldset} ${s.inlineChoice}`}>
          <legend className={s.label}>
            {forSelf ? "Have you been to MyStree before?" : "Have they been to MyStree before?"}
            <span className={s.optional}> (optional)</span>
          </legend>
          <div className={s.pills}>
            {(
              [
                ["no", "No, first time"],
                ["yes", "Yes"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className={s.pill}>
                <input
                  type="radio"
                  name="visitedBefore"
                  value={value}
                  checked={draft.visitedBefore === value}
                  onChange={() => set("visitedBefore", value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </Section>

      {/* 02 ------------------------------------------------------------ */}
      <Section number="02" title="How should we reach you?">
        <Field id={ids.phone} label="Mobile number" error={shown("phone")}>
          <div className={s.phoneWrap}>
            <span className={s.prefix} aria-hidden="true">
              +91
            </span>
            <input
              id={ids.phone}
              className={`${s.input} ${s.phoneInput}`}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={draft.phone}
              onChange={(e) => set("phone", formatMobileInput(e.target.value))}
              onBlur={() => touch("phone")}
              aria-invalid={shown("phone") ? true : undefined}
              aria-describedby={describedBy(ids.phone, false, shown("phone"))}
            />
          </div>
        </Field>

        <fieldset className={s.fieldset}>
          <legend className={s.label}>Best way to reach you</legend>
          <div className={s.cards2}>
            {(
              [
                ["whatsapp", "WhatsApp", "A message first, so you can reply when it suits you."],
                ["call", "Phone call", "A quick call from the clinic number."],
              ] as const
            ).map(([value, label, sub]) => (
              <label key={value} className={s.choiceCard}>
                <input
                  type="radio"
                  name="contactMethod"
                  value={value}
                  checked={draft.contactMethod === value}
                  onChange={() => set("contactMethod", value)}
                />
                <span className={s.choiceTitle}>{label}</span>
                <span className={s.choiceSub}>{sub}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field
          id={ids.email}
          label="Email"
          optional
          hint="Only if you would like the details in writing too."
          error={shown("email")}
        >
          <input
            id={ids.email}
            className={s.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            value={draft.email}
            onChange={(e) => set("email", e.target.value)}
            onBlur={() => touch("email")}
            aria-invalid={shown("email") ? true : undefined}
            aria-describedby={describedBy(ids.email, true, shown("email"))}
          />
        </Field>
      </Section>

      {/* 03 ------------------------------------------------------------ */}
      <Section
        number="03"
        title="When suits you?"
        hint="A preference, not a fixed slot. We confirm the exact time when we speak."
      >
        <fieldset
          className={s.fieldset}
          aria-describedby={shown("preferredDate") ? `${ids.preferredDate}-error` : undefined}
        >
          <legend className={s.label}>Preferred day for the first visit</legend>
          <p className={s.hint}>The clinic is open Monday to Saturday.</p>
          <div className={s.days} data-invalid={shown("preferredDate") ? "" : undefined}>
            {days
              ? days.map((day, index) => {
                  const showMonth = index === 0 || day.month !== days[index - 1].month;
                  return (
                    <label key={day.iso} className={s.day} title={day.label}>
                      <input
                        id={index === 0 ? ids.preferredDate : undefined}
                        type="radio"
                        name="preferredDate"
                        value={day.iso}
                        checked={draft.preferredDate === day.iso}
                        onChange={() => set("preferredDate", day.iso)}
                        aria-label={day.label}
                      />
                      <span className={s.dayWeek}>{day.weekday}</span>
                      <span className={s.dayNum}>{day.day}</span>
                      <span className={s.dayMonth} data-quiet={showMonth ? undefined : ""}>
                        {day.month}
                      </span>
                    </label>
                  );
                })
              : Array.from({ length: 12 }, (_, index) => <span key={index} className={s.dayPlaceholder} />)}
            <label className={`${s.day} ${s.dayAny}`}>
              <input
                type="radio"
                name="preferredDate"
                value="any"
                checked={draft.preferredDate === "any"}
                onChange={() => set("preferredDate", "any")}
              />
              <span className={s.dayAnyText}>Any day</span>
            </label>
          </div>
          {shown("preferredDate") ? (
            <p id={`${ids.preferredDate}-error`} className={s.error}>
              {shown("preferredDate")}
            </p>
          ) : null}
        </fieldset>

        <fieldset className={s.fieldset} aria-describedby={shown("preferredTime") ? `${ids.preferredTime}-error` : undefined}>
          <legend className={s.label}>Time of day</legend>
          <div className={s.times} data-invalid={shown("preferredTime") ? "" : undefined}>
            {TIME_WINDOWS.map((slot, index) => (
              <label key={slot.value} className={s.choiceCard}>
                <input
                  id={index === 0 ? ids.preferredTime : undefined}
                  type="radio"
                  name="preferredTime"
                  value={slot.value}
                  checked={draft.preferredTime === slot.value}
                  onChange={() => set("preferredTime", slot.value)}
                />
                <span className={s.choiceTitle}>{slot.label}</span>
                <span className={s.choiceSub}>{slot.hours}</span>
              </label>
            ))}
          </div>
          {shown("preferredTime") ? (
            <p id={`${ids.preferredTime}-error`} className={s.error}>
              {shown("preferredTime")}
            </p>
          ) : null}
        </fieldset>
      </Section>

      {/* 04 ------------------------------------------------------------ */}
      <Section number="04" title="Anything we should know?">
        <Field
          id={ids.notes}
          label="A note for the care team"
          optional
          hint="For example, the best time to call or a question about the package. Keep medical history for your doctor; they will ask in private."
          error={shown("notes")}
        >
          <textarea
            id={ids.notes}
            className={`${s.input} ${s.textarea}`}
            rows={3}
            value={draft.notes}
            onChange={(e) => set("notes", e.target.value)}
            onBlur={() => touch("notes")}
            aria-invalid={shown("notes") ? true : undefined}
            aria-describedby={`${describedBy(ids.notes, true, shown("notes")) ?? ""} bk-notes-count`.trim()}
          />
          <p id="bk-notes-count" className={s.counter} data-over={draft.notes.length > NOTES_LIMIT ? "" : undefined}>
            {draft.notes.length} / {NOTES_LIMIT}
          </p>
        </Field>

        <div className={s.consent} data-invalid={shown("consent") ? "" : undefined}>
          <input
            id={ids.consent}
            type="checkbox"
            checked={draft.consent}
            onChange={(e) => set("consent", e.target.checked)}
            aria-invalid={shown("consent") ? true : undefined}
            aria-describedby={shown("consent") ? `${ids.consent}-error` : undefined}
          />
          <label htmlFor={ids.consent}>
            {CONSENT_TEXT} Only the clinic&apos;s care team sees them. See our{" "}
            <Link href="/privacy-policy">privacy policy</Link>.
          </label>
          {shown("consent") ? (
            <p id={`${ids.consent}-error`} className={s.error}>
              {shown("consent")}
            </p>
          ) : null}
        </div>
      </Section>

      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div className={s.trap} aria-hidden="true">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={s.submitRow}>
        <button type="submit" className={`cta-book is-large ${s.submit}`} disabled={sending}>
          {sending ? "Sending your request…" : "Send booking request"}
        </button>
        <p className={s.submitNote}>
          No payment now. We reply within clinic hours, Mon–Sat, 9 am to 8 pm.
        </p>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------- ending */

function BookingEnding({
  outcome,
  draft,
  pkg,
  headingRef,
  onEdit,
}: {
  outcome: Outcome;
  draft: BookingDraft;
  pkg: BookingPackage;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onEdit: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const firstName = draft.patientName.trim().split(/\s+/)[0];
  const speaker = draft.bookingFor === "self" ? firstName : draft.contactName.trim().split(/\s+/)[0];
  const time = TIME_WINDOWS.find((w) => w.value === draft.preferredTime);
  const when = `${draft.preferredDate && draft.preferredDate !== "any" ? formatDayLong(draft.preferredDate) : "Any day"}, ${
    time && time.value !== "any" ? `${time.label.toLowerCase()} (${time.hours})` : "any time"
  }`;
  const viaWhatsApp = draft.contactMethod === "whatsapp";

  if (outcome.kind === "whatsapp") {
    const href = whatsappHref(whatsappMessage(draft, pkg.name));
    return (
      <div className={s.ending} aria-live="polite">
        <p className={s.endingEyebrow}>One more step</p>
        <h2 ref={headingRef} tabIndex={-1} className={s.endingTitle}>
          Send your request on WhatsApp
        </h2>
        <p className={s.endingLead}>
          Our online booking could not take it just now. Your details are ready in a message: open WhatsApp, press
          send, and the care team takes it from there.
        </p>
        <div className={s.endingActions}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-book is-large"
            onClick={() => window.gtag?.("event", "package_booking_whatsapp", { package: pkg.slug })}
          >
            <WhatsAppGlyph />
            Open WhatsApp with my request
          </a>
          <a href={`tel:${clinic.telephone}`} className={s.secondaryBtn}>
            Or call {clinic.telephoneDisplay}
          </a>
        </div>
        <button type="button" className={s.textBtn} onClick={onEdit}>
          Change my details
        </button>
      </div>
    );
  }

  const reference = outcome.reference;
  const followUp = whatsappHref(
    `Hi MyStree, this is about my booking request${reference ? ` ${reference}` : ""} for the ${pkg.name}.`,
  );

  return (
    <div className={s.ending} aria-live="polite">
      <p className={s.endingEyebrow}>Request received</p>
      <h2 ref={headingRef} tabIndex={-1} className={s.endingTitle}>
        Thank you, {speaker}.<br />
        <span>Your request is with our care team.</span>
      </h2>
      <p className={s.endingLead}>
        {viaWhatsApp ? "We will message you on WhatsApp" : "We will call you"} on {maskMobile(draft.phone)} within
        clinic hours to agree the day and time of {draft.bookingFor === "self" ? "your" : `${firstName}'s`} first
        visit.
      </p>

      <div className={s.ticket}>
        {reference ? (
          <div className={s.ticketRef}>
            <span className={s.ticketLabel}>Reference</span>
            <span className={s.ticketCode}>{reference}</span>
            <button
              type="button"
              className={s.copyBtn}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(reference);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 2200);
                } catch {
                  /* clipboard blocked: the code is on screen to read */
                }
              }}
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <span className={s.srOnly} role="status">
              {copied ? "Reference copied" : ""}
            </span>
          </div>
        ) : null}
        <dl className={s.ticketList}>
          <div>
            <dt>Package</dt>
            <dd>{pkg.name}</dd>
          </div>
          <div>
            <dt>For</dt>
            <dd>{draft.bookingFor === "self" ? draft.patientName.trim() : `${draft.patientName.trim()}, booked by ${draft.contactName.trim()}`}</dd>
          </div>
          <div>
            <dt>You asked for</dt>
            <dd>{when}</dd>
          </div>
          <div>
            <dt>We reach you by</dt>
            <dd>{viaWhatsApp ? "WhatsApp" : "Phone call"}</dd>
          </div>
        </dl>
      </div>

      <p className={s.saveNumber}>
        Save <a href={`tel:${clinic.telephone}`}>{clinic.telephoneDisplay}</a> so you recognise us when we
        get in touch.
      </p>

      <div className={s.endingActions}>
        <a href={followUp} target="_blank" rel="noopener noreferrer" className={s.secondaryBtn}>
          <WhatsAppGlyph />
          Message us about it
        </a>
        <Link href={`/packages/${pkg.slug}`} className={s.textLink}>
          Back to the package
        </Link>
      </div>
    </div>
  );
}
