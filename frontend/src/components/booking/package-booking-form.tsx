"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { CalendarDays, MessageCircle, PenLine, Phone, UserRound } from "lucide-react";

import { clinic } from "@/lib/clinic";
import {
  CONSENT_TEXT,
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
 * The package booking form: one question at a time (client request,
 * 4 Dec 2026), then a review screen, then one of two endings (saved, or
 * handed to WhatsApp).
 *
 * UX rules this file keeps:
 *   - One question per screen, a large Fraunces question, one obvious
 *     primary button. Optional questions say so and offer "Skip".
 *   - Tapping an answer on a choice question moves on by itself after a
 *     short beat, so most of the flow is taps. Keyboard users choose with
 *     arrows and press Enter or Next: auto-advance only follows a pointer
 *     click (event.detail > 0), never an arrow key.
 *   - Enter submits the current question (it is one <form>), so typing a
 *     name and pressing Enter moves on.
 *   - Errors show only after Next is pressed on that question, and clear
 *     the moment the value becomes valid. Focus goes to the field.
 *   - Back is always there and never loses answers. The review screen reads
 *     the request back in four rows (who, contact, when, note); Change walks
 *     through only that group's screens, then Next returns to the review.
 *   - On each new question focus moves to its field (or its heading for
 *     choices), so screen readers announce the question.
 *   - Choices are real radio inputs drawn as cards.
 */

export type BookingPackage = { slug: string; name: string };

type Outcome = { kind: "saved"; reference: string | null } | { kind: "whatsapp" };

type StepId = "who" | "name" | "age" | "visited" | "phone" | "reach" | "day" | "time" | "extras" | "review";

const STEPS: readonly StepId[] = ["who", "name", "age", "visited", "phone", "reach", "day", "time", "extras", "review"];
const QUESTION_COUNT = STEPS.length - 1;

/** Fields each screen owns: what Next checks and what Skip clears. */
const STEP_FIELDS: Record<StepId, readonly BookingField[]> = {
  who: [],
  name: ["patientName", "contactName"],
  age: ["patientAge"],
  visited: ["visitedBefore"],
  phone: ["phone"],
  reach: [],
  day: ["preferredDate"],
  time: ["preferredTime"],
  extras: ["notes", "email"],
  review: ["consent"],
};

const SKIPPABLE: ReadonlySet<StepId> = new Set(["age", "visited", "extras"]);

const ADVANCE_DELAY_MS = 260;

const s = styles;

/** For display only: "tilin rao" reads "Tilin Rao". Words typed with any
 *  capital ("McKenzie", "D'Souza") are left exactly as typed. */
function displayName(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => (word === word.toLowerCase() ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");
}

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

function ArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------- bits */

/** A radio drawn as a large tappable card. */
function Option({
  name,
  value,
  checked,
  title,
  sub,
  onPick,
  autoFocus,
}: {
  name: string;
  value: string;
  checked: boolean;
  title: string;
  sub?: string;
  onPick: (event: MouseEvent<HTMLInputElement>) => void;
  autoFocus?: boolean;
}) {
  return (
    <label className={`${s.choiceCard} ${s.option}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => undefined}
        onClick={onPick}
        data-autofocus={autoFocus ? "" : undefined}
      />
      <span className={s.choiceTitle}>{title}</span>
      {sub ? <span className={s.choiceSub}>{sub}</span> : null}
    </label>
  );
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className={s.error}>
      {children}
    </p>
  ) : null;
}

/* ---------------------------------------------------------------- form */

export function PackageBookingForm({ pkg }: { pkg: BookingPackage }) {
  const [draft, setDraft] = useState<BookingDraft>(() => emptyDraft(pkg.slug));
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  // While changing an answer from the review: the last screen of that group,
  // after which Next returns to the review.
  const [returnAfter, setReturnAfter] = useState<number | null>(null);
  const [checked, setChecked] = useState<Partial<Record<BookingField, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<BookingErrors>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [idempotencyKey] = useState(newKey);
  // Days depend on "now" in IST, and this page is prerendered: compute them
  // in the browser only, so they are never a build day out of date.
  const [days, setDays] = useState<ClinicDay[] | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const endingRef = useRef<HTMLHeadingElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const draftRef = useRef(draft);
  const advanceTimer = useRef<number | null>(null);
  const hasMoved = useRef(false);

  useEffect(() => setDays(upcomingClinicDays(12)), []);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  useEffect(() => () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
  }, []);

  const step = STEPS[stepIndex];
  const errors = useMemo(() => ({ ...validateBooking(draft), ...serverErrors }), [draft, serverErrors]);
  const shown = (field: BookingField) => (checked[field] ? errors[field] : undefined);

  const forSelf = draft.bookingFor === "self";
  const you = forSelf ? "you" : "they";
  const your = forSelf ? "your" : "their";
  const age = Number(draft.patientAge);
  const isMinor = draft.patientAge.trim() !== "" && Number.isInteger(age) && age > 0 && age < 18;

  const set = <K extends BookingField>(field: K, value: BookingDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    if (serverErrors[field]) setServerErrors(({ [field]: _gone, ...rest }) => rest);
  };

  /* ------------------------------------------------------------ moving */

  // After each move: focus the new question and keep the card in view.
  useEffect(() => {
    if (!hasMoved.current || outcome) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = stepRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? headingRef.current;
    target?.focus({ preventScroll: true });
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 64 || top > window.innerHeight * 0.4) {
      formRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, [stepIndex, outcome]);

  useEffect(() => {
    if (!outcome) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endingRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    endingRef.current?.focus({ preventScroll: true });
  }, [outcome]);

  function goTo(index: number, dir: "forward" | "back") {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    hasMoved.current = true;
    setDirection(dir);
    setStepIndex(index);
  }

  /** First question (before review) whose answers still need attention. */
  function firstOpenStep(current: BookingDraft): number {
    const pending = validateBooking(current);
    for (let i = 0; i < STEPS.length - 1; i += 1) {
      if (STEP_FIELDS[STEPS[i]].some((field) => pending[field])) return i;
    }
    return STEPS.length - 1;
  }

  /** Next: check this question only; show its errors or move on. */
  function next() {
    const current = draftRef.current;
    const pending = { ...validateBooking(current), ...serverErrors };
    const fields = STEP_FIELDS[STEPS[stepIndex]];
    const invalid = fields.filter((field) => pending[field]);
    if (invalid.length) {
      setChecked((was) => ({ ...was, ...Object.fromEntries(invalid.map((field) => [field, true])) }));
      // After React has drawn the error (a timeout, not a frame: frames
      // pause in background tabs).
      window.setTimeout(() => {
        stepRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-autofocus]')?.focus();
      }, 0);
      return;
    }
    if (returnAfter !== null) {
      if (stepIndex < returnAfter) {
        goTo(stepIndex + 1, "forward");
        return;
      }
      const open = firstOpenStep(current);
      setReturnAfter(open === STEPS.length - 1 ? null : open);
      goTo(open, "forward");
      return;
    }
    goTo(Math.min(stepIndex + 1, STEPS.length - 1), "forward");
  }

  function back() {
    setReturnAfter(null);
    goTo(Math.max(stepIndex - 1, 0), "back");
  }

  function skip() {
    const current = STEPS[stepIndex];
    const cleared = { ...draftRef.current };
    if (current === "age") cleared.patientAge = "";
    if (current === "visited") cleared.visitedBefore = "";
    if (current === "extras") {
      cleared.notes = "";
      cleared.email = "";
    }
    draftRef.current = cleared;
    setDraft(cleared);
    next();
  }

  /** From the review: walk through one group of screens, then come back. */
  function edit(from: StepId, to: StepId = from) {
    setReturnAfter(STEPS.indexOf(to));
    goTo(STEPS.indexOf(from), "back");
  }

  /** A choice: record it, and move on by itself if it came from a tap. */
  function pick<K extends BookingField>(field: K, value: BookingDraft[K], event: MouseEvent<HTMLInputElement>) {
    set(field, value);
    draftRef.current = { ...draftRef.current, [field]: value };
    if (event.detail === 0) return; // keyboard: wait for Enter or Next
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(next, ADVANCE_DELAY_MS);
  }

  /* ------------------------------------------------------------ sending */

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== "review") {
      next();
      return;
    }
    if (sending) return;
    setFormError(null);

    const pending = validateBooking(draft);
    if (pending.consent) {
      setChecked((was) => ({ ...was, consent: true }));
      window.setTimeout(() => document.getElementById("bk-consent")?.focus(), 0);
      return;
    }
    const open = firstOpenStep(draft);
    if (open !== STEPS.length - 1) {
      setChecked((was) => ({ ...was, ...Object.fromEntries(STEP_FIELDS[STEPS[open]].map((f) => [f, true])) }));
      setReturnAfter(open);
      goTo(open, "back");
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
        // The server disagrees with a field: take the person straight to it.
        const fields = Object.keys(body.errors) as BookingField[];
        setServerErrors(body.errors);
        setChecked((was) => ({ ...was, ...Object.fromEntries(fields.map((f) => [f, true])) }));
        const target = STEPS.findIndex((id) => STEP_FIELDS[id].some((f) => fields.includes(f)));
        if (target >= 0 && target !== stepIndex) {
          setReturnAfter(target);
          goTo(target, "back");
        }
      } else if (response.status === 422 && body.formError) {
        setFormError(body.formError);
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
        onEdit={() => {
          setOutcome(null);
          hasMoved.current = true;
          setStepIndex(STEPS.length - 1);
        }}
      />
    );
  }

  /* ------------------------------------------------------------ screens */

  const time = TIME_WINDOWS.find((w) => w.value === draft.preferredTime);
  const isReview = step === "review";

  const screens: Record<StepId, { title: ReactNode; hint?: ReactNode; body: ReactNode; optional?: boolean }> = {
    who: {
      title: "Who is this visit for?",
      body: (
        <div className={s.options}>
          <Option
            name="bookingFor"
            value="self"
            checked={draft.bookingFor === "self"}
            title="Myself"
            sub="I am booking my own visit."
            onPick={(e) => pick("bookingFor", "self", e)}
            autoFocus={draft.bookingFor === "self"}
          />
          <Option
            name="bookingFor"
            value="someone_else"
            checked={draft.bookingFor === "someone_else"}
            title="Someone else"
            sub="A family member or friend."
            onPick={(e) => pick("bookingFor", "someone_else", e)}
            autoFocus={draft.bookingFor === "someone_else"}
          />
        </div>
      ),
    },
    name: {
      title: forSelf ? "What is your full name?" : "What is their full name?",
      hint: forSelf ? "As you would like the doctor to know you." : "The person who will come to the clinic.",
      body: (
        <>
          <input
            id="bk-patient-name"
            className={`${s.input} ${s.bigInput}`}
            type="text"
            autoComplete={forSelf ? "name" : "off"}
            autoCapitalize="words"
            spellCheck={false}
            maxLength={80}
            placeholder="Full name"
            value={draft.patientName}
            onChange={(e) => set("patientName", e.target.value)}
            aria-labelledby="bk-question"
            aria-invalid={shown("patientName") ? true : undefined}
            aria-describedby={shown("patientName") ? "bk-patient-name-error" : undefined}
            data-autofocus=""
          />
          <ErrorText id="bk-patient-name-error">{shown("patientName")}</ErrorText>
          {!forSelf ? (
            <div className={s.subField}>
              <label htmlFor="bk-contact-name" className={s.label}>
                And your name?
              </label>
              <p id="bk-contact-name-hint" className={s.hint}>
                So we know who to ask for when we call.
              </p>
              <input
                id="bk-contact-name"
                className={s.input}
                type="text"
                autoComplete="name"
                autoCapitalize="words"
                spellCheck={false}
                maxLength={80}
                value={draft.contactName}
                onChange={(e) => set("contactName", e.target.value)}
                aria-invalid={shown("contactName") ? true : undefined}
                aria-describedby={`bk-contact-name-hint${shown("contactName") ? " bk-contact-name-error" : ""}`}
              />
              <ErrorText id="bk-contact-name-error">{shown("contactName")}</ErrorText>
            </div>
          ) : null}
        </>
      ),
    },
    age: {
      title: forSelf ? "How old are you?" : "How old are they?",
      hint: "It helps the doctor prepare.",
      optional: true,
      body: (
        <>
          <div className={s.ageWrap}>
            <input
              id="bk-patient-age"
              className={`${s.input} ${s.bigInput} ${s.ageInput}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={draft.patientAge}
              onChange={(e) => set("patientAge", e.target.value.replace(/\D+/g, ""))}
              aria-labelledby="bk-question"
              aria-invalid={shown("patientAge") ? true : undefined}
              aria-describedby={`bk-age-unit${shown("patientAge") ? " bk-patient-age-error" : ""}`}
              data-autofocus=""
            />
            <span id="bk-age-unit" className={s.unit}>
              years
            </span>
          </div>
          <ErrorText id="bk-patient-age-error">{shown("patientAge")}</ErrorText>
          {isMinor ? (
            <p className={s.notice} role="status">
              As {forSelf ? "you are" : "they are"} under 18, a parent or guardian needs to come to the first visit. We
              will talk this through on the call.
            </p>
          ) : null}
        </>
      ),
    },
    visited: {
      title: forSelf ? "Have you been to MyStree before?" : "Have they been to MyStree before?",
      optional: true,
      body: (
        <div className={s.options}>
          <Option
            name="visitedBefore"
            value="no"
            checked={draft.visitedBefore === "no"}
            title="No, this is the first visit"
            onPick={(e) => pick("visitedBefore", "no", e)}
            autoFocus={draft.visitedBefore === "no"}
          />
          <Option
            name="visitedBefore"
            value="yes"
            checked={draft.visitedBefore === "yes"}
            title={forSelf ? "Yes, I have visited before" : "Yes, they have visited before"}
            onPick={(e) => pick("visitedBefore", "yes", e)}
            autoFocus={draft.visitedBefore === "yes"}
          />
        </div>
      ),
    },
    phone: {
      title: "What is your mobile number?",
      hint: "We use it only for this booking.",
      body: (
        <>
          <div className={s.phoneWrap}>
            <span className={`${s.prefix} ${s.bigPrefix}`} aria-hidden="true">
              +91
            </span>
            <input
              id="bk-phone"
              className={`${s.input} ${s.bigInput} ${s.phoneInput}`}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={draft.phone}
              onChange={(e) => set("phone", formatMobileInput(e.target.value))}
              aria-labelledby="bk-question"
              aria-invalid={shown("phone") ? true : undefined}
              aria-describedby={shown("phone") ? "bk-phone-error" : undefined}
              data-autofocus=""
            />
          </div>
          <ErrorText id="bk-phone-error">{shown("phone")}</ErrorText>
        </>
      ),
    },
    reach: {
      title: "How should we get in touch?",
      body: (
        <div className={s.options}>
          <Option
            name="contactMethod"
            value="whatsapp"
            checked={draft.contactMethod === "whatsapp"}
            title="WhatsApp"
            sub="A message first, so you can reply when it suits you."
            onPick={(e) => pick("contactMethod", "whatsapp", e)}
            autoFocus={draft.contactMethod === "whatsapp"}
          />
          <Option
            name="contactMethod"
            value="call"
            checked={draft.contactMethod === "call"}
            title="Phone call"
            sub="A quick call from the clinic number."
            onPick={(e) => pick("contactMethod", "call", e)}
            autoFocus={draft.contactMethod === "call"}
          />
        </div>
      ),
    },
    day: {
      title: "Which day suits you best?",
      hint: "A preference, not a fixed slot. The clinic is open Monday to Saturday.",
      body: (
        <>
          <div
            className={s.days}
            role="radiogroup"
            aria-labelledby="bk-question"
            aria-describedby={shown("preferredDate") ? "bk-day-error" : undefined}
            data-invalid={shown("preferredDate") ? "" : undefined}
          >
            {days
              ? days.map((day, index) => {
                  const showMonth = index === 0 || day.month !== days[index - 1].month;
                  const isFocus = draft.preferredDate === day.iso;
                  return (
                    <label key={day.iso} className={s.day} title={day.label}>
                      <input
                        type="radio"
                        name="preferredDate"
                        value={day.iso}
                        checked={draft.preferredDate === day.iso}
                        onChange={() => undefined}
                        onClick={(e) => pick("preferredDate", day.iso, e)}
                        aria-label={day.label}
                        aria-invalid={shown("preferredDate") ? true : undefined}
                        data-autofocus={isFocus ? "" : undefined}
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
                onChange={() => undefined}
                onClick={(e) => pick("preferredDate", "any", e)}
                data-autofocus={draft.preferredDate === "any" ? "" : undefined}
              />
              <span className={s.dayAnyText}>Any day works for me</span>
            </label>
          </div>
          <ErrorText id="bk-day-error">{shown("preferredDate")}</ErrorText>
        </>
      ),
    },
    time: {
      title: "What time of day works?",
      hint: "We confirm the exact time when we speak.",
      body: (
        <>
          <div
            className={s.times}
            role="radiogroup"
            aria-labelledby="bk-question"
            data-invalid={shown("preferredTime") ? "" : undefined}
          >
            {TIME_WINDOWS.map((slot) => (
              <Option
                key={slot.value}
                name="preferredTime"
                value={slot.value}
                checked={draft.preferredTime === slot.value}
                title={slot.label}
                sub={slot.hours}
                onPick={(e) => pick("preferredTime", slot.value, e)}
                autoFocus={draft.preferredTime === slot.value}
              />
            ))}
          </div>
          <ErrorText id="bk-time-error">{shown("preferredTime")}</ErrorText>
        </>
      ),
    },
    extras: {
      title: "Anything you would like us to know?",
      hint: "Keep medical history for your doctor; they will ask in private.",
      optional: true,
      body: (
        <>
          <div className={s.field}>
            <label htmlFor="bk-notes" className={s.label}>
              A note for the care team
            </label>
            <textarea
              id="bk-notes"
              className={`${s.input} ${s.textarea}`}
              rows={3}
              placeholder="For example, the best time to call, or a question about the package."
              value={draft.notes}
              onChange={(e) => set("notes", e.target.value)}
              aria-invalid={shown("notes") ? true : undefined}
              aria-describedby={`bk-notes-count${shown("notes") ? " bk-notes-error" : ""}`}
              data-autofocus=""
            />
            <p id="bk-notes-count" className={s.counter} data-over={draft.notes.length > NOTES_LIMIT ? "" : undefined}>
              {draft.notes.length} / {NOTES_LIMIT}
            </p>
            <ErrorText id="bk-notes-error">{shown("notes")}</ErrorText>
          </div>
          <div className={s.field}>
            <label htmlFor="bk-email" className={s.label}>
              Email, if you would like the details in writing
            </label>
            <input
              id="bk-email"
              className={s.input}
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="name@example.com"
              value={draft.email}
              onChange={(e) => set("email", e.target.value)}
              aria-invalid={shown("email") ? true : undefined}
              aria-describedby={shown("email") ? "bk-email-error" : undefined}
            />
            <ErrorText id="bk-email-error">{shown("email")}</ErrorText>
          </div>
        </>
      ),
    },
    review: {
      title: "Check your request",
      hint: "Nothing is booked until we speak. Change anything below.",
      body: (
        <>
          {formError ? (
            <p className={s.errorSummary} role="alert">
              {formError}
            </p>
          ) : null}
          <dl className={s.review}>
            <ReviewRow
              label="Who"
              icon={<UserRound size={18} strokeWidth={1.75} />}
              what="who the visit is for"
              onChange={() => edit("who", "visited")}
              detail={[
                draft.patientAge ? `${draft.patientAge} years` : "",
                forSelf ? "for myself" : `booked by ${displayName(draft.contactName)}`,
                draft.visitedBefore === "no" ? "first visit" : draft.visitedBefore === "yes" ? "visited before" : "",
              ]
                .filter(Boolean)
                .join(" · ")
                .replace(/^./, (c) => c.toUpperCase())}
            >
              {displayName(draft.patientName)}
            </ReviewRow>
            <ReviewRow
              label="Contact"
              icon={
                draft.contactMethod === "call" ? (
                  <Phone size={17} strokeWidth={1.75} />
                ) : (
                  <MessageCircle size={18} strokeWidth={1.75} />
                )
              }
              what="how we reach you"
              onChange={() => edit("phone", "reach")}
              detail={draft.contactMethod === "call" ? "We will call you" : "We will message you on WhatsApp"}
            >
              +91 {draft.phone}
            </ReviewRow>
            <ReviewRow
              label="When"
              icon={<CalendarDays size={18} strokeWidth={1.75} />}
              what="the day and time"
              onChange={() => edit("day", "time")}
              detail={time ? (time.value === "any" ? "Any time of day" : `${time.label}, ${time.hours}`) : ""}
            >
              {draft.preferredDate === "any" ? "Any day" : draft.preferredDate ? formatDayLong(draft.preferredDate) : ""}
            </ReviewRow>
            <ReviewRow
              label="Note"
              icon={<PenLine size={17} strokeWidth={1.75} />}
              what="the note and email"
              action={draft.notes.trim() || draft.email.trim() ? "Change" : "Add"}
              onChange={() => edit("extras")}
              detail={draft.email.trim() ? `Details also to ${draft.email.trim()}` : undefined}
            >
              {draft.notes.trim() ? (
                <span className={s.reviewNote}>{draft.notes.trim()}</span>
              ) : (
                <span className={s.reviewEmpty}>{draft.email.trim() ? "No note" : "Nothing added"}</span>
              )}
            </ReviewRow>
          </dl>

          <div className={s.consent} data-invalid={shown("consent") ? "" : undefined}>
            <input
              id="bk-consent"
              type="checkbox"
              checked={draft.consent}
              onChange={(e) => set("consent", e.target.checked)}
              aria-invalid={shown("consent") ? true : undefined}
              aria-describedby={shown("consent") ? "bk-consent-error" : undefined}
            />
            <label htmlFor="bk-consent">
              {CONSENT_TEXT} Only the clinic&apos;s care team sees them. See our{" "}
              <Link href="/privacy-policy">privacy policy</Link>.
            </label>
            <ErrorText id="bk-consent-error">{shown("consent")}</ErrorText>
          </div>
        </>
      ),
    },
  };

  const screen = screens[step];
  const progress = isReview ? 1 : stepIndex / QUESTION_COUNT;
  const primaryLabel = isReview
    ? sending
      ? "Sending your request…"
      : "Send booking request"
    : returnAfter !== null && stepIndex >= returnAfter
      ? "Save and review"
      : "Next";

  return (
    <form ref={formRef} className={s.form} onSubmit={onSubmit} noValidate aria-busy={sending || undefined}>
      <div className={s.wizTop}>
        {stepIndex > 0 ? (
          <button type="button" className={s.back} onClick={back}>
            <ArrowLeft />
            Back
          </button>
        ) : (
          <span className={s.backSpacer} aria-hidden="true" />
        )}
        <p className={s.count}>
          {isReview ? "Last step" : `${stepIndex + 1} of ${QUESTION_COUNT}`}
        </p>
      </div>
      <div
        className={s.bar}
        role="progressbar"
        aria-label="Booking progress"
        aria-valuemin={0}
        aria-valuemax={QUESTION_COUNT}
        aria-valuenow={isReview ? QUESTION_COUNT : stepIndex}
        aria-valuetext={isReview ? "All questions answered" : `Question ${stepIndex + 1} of ${QUESTION_COUNT}`}
      >
        <span className={s.barFill} style={{ transform: `scaleX(${Math.max(progress, 0.04)})` }} />
      </div>

      <div key={step} ref={stepRef} className={s.step} data-dir={direction}>
        <h2 id="bk-question" ref={headingRef} tabIndex={-1} className={s.question}>
          {screen.title}
          {screen.optional ? (
            <>
              {" "}
              <span className={s.optionalTag}>Optional</span>
            </>
          ) : null}
        </h2>
        {screen.hint ? <p className={s.questionHint}>{screen.hint}</p> : null}
        <div className={s.stepBody}>{screen.body}</div>
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div className={s.trap} aria-hidden="true">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={s.nav} data-review={isReview ? "" : undefined}>
        <button type="submit" className={`cta-book is-large ${s.submit}`} disabled={sending}>
          {primaryLabel}
        </button>
        {SKIPPABLE.has(step) ? (
          <button type="button" className={s.skip} onClick={skip}>
            Skip this question
          </button>
        ) : null}
        {isReview ? (
          <p className={s.submitNote}>
            <span className={s.noteBit}>No payment now</span> <span aria-hidden="true">·</span>{" "}
            <span className={s.noteBit}>We reply Mon to Sat, 9 am to 8 pm</span>
          </p>
        ) : null}
      </div>
    </form>
  );
}

function ReviewRow({
  label,
  icon,
  what,
  detail,
  action = "Change",
  onChange,
  children,
}: {
  label: string;
  icon: ReactNode;
  what: string;
  detail?: string;
  action?: string;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <div className={s.reviewRow}>
      <dt>
        <span className={s.reviewIcon} aria-hidden="true">
          {icon}
        </span>
        {label}
      </dt>
      <dd className={s.reviewValue}>
        <span className={s.reviewMain}>{children}</span>
        {detail ? <span className={s.reviewDetail}>{detail}</span> : null}
      </dd>
      <dd className={s.reviewAction}>
        <button type="button" className={s.changeBtn} onClick={onChange}>
          {action}
          <span className={s.srOnly}> {what}</span>
        </button>
      </dd>
    </div>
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
  const firstName = displayName(draft.patientName).split(" ")[0];
  const speaker = draft.bookingFor === "self" ? firstName : displayName(draft.contactName).split(" ")[0];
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
