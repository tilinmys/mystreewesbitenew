/**
 * Package booking requests: the shared contract.
 *
 * Pure functions only (no React, no process.env), so the booking form (client)
 * and /api/package-bookings (server) run the SAME validation. The content API
 * (backend/app/schemas.py, PackageBookingCreate) enforces the same rules again;
 * change all three together.
 *
 * Every function here is a single pass over its input: O(n) in the number of
 * fields or characters, never a nested scan.
 */

import { clinic } from "./clinic";

export type BookingFor = "self" | "someone_else";
export type ContactMethod = "call" | "whatsapp";
export type PreferredTime = "morning" | "afternoon" | "evening" | "any";

/** What the form collects. Strings as typed; the server normalises. */
export type BookingDraft = {
  packageSlug: string;
  bookingFor: BookingFor;
  patientName: string;
  patientAge: string;
  contactName: string;
  phone: string;
  email: string;
  contactMethod: ContactMethod;
  /** yyyy-mm-dd, "any" for "any day works", or "" when not chosen yet. */
  preferredDate: string;
  preferredTime: PreferredTime | "";
  visitedBefore: "yes" | "no" | "";
  notes: string;
  consent: boolean;
};

export type BookingField = keyof BookingDraft;
export type BookingErrors = Partial<Record<BookingField, string>>;

/** The exact words beside the consent box; stored with each request (DPDP). */
export const CONSENT_TEXT =
  "I agree to MyStree using these details to arrange this booking and to contact me about it by phone or WhatsApp.";

export const NOTES_LIMIT = 500;

export const TIME_WINDOWS: readonly { value: PreferredTime; label: string; hours: string }[] = [
  { value: "morning", label: "Morning", hours: "9 am to 12 pm" },
  { value: "afternoon", label: "Afternoon", hours: "12 to 4 pm" },
  { value: "evening", label: "Evening", hours: "4 to 8 pm" },
  { value: "any", label: "Any time", hours: "Flexible" },
];

/** Field order = the order errors are listed and focused in. */
export const FIELD_ORDER: readonly BookingField[] = [
  "patientName",
  "patientAge",
  "contactName",
  "phone",
  "email",
  "preferredDate",
  "preferredTime",
  "notes",
  "consent",
];

export function emptyDraft(packageSlug: string): BookingDraft {
  return {
    packageSlug,
    bookingFor: "self",
    patientName: "",
    patientAge: "",
    contactName: "",
    phone: "",
    email: "",
    contactMethod: "whatsapp",
    preferredDate: "",
    preferredTime: "",
    visitedBefore: "",
    notes: "",
    consent: false,
  };
}

/* ------------------------------------------------------------- phone */

/**
 * "98765 43210", "+91 98765-43210", "098765 43210" all to "9876543210".
 * Returns null unless it is a 10-digit Indian mobile number.
 */
export function normaliseMobile(raw: string): string | null {
  let digits = raw.replace(/\D+/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Group as the number is typed: "9876543210" to "98765 43210". */
export function formatMobileInput(raw: string): string {
  const digits = raw.replace(/\D+/g, "").slice(0, 10);
  return digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
}

/** "+91 98765 •••10": enough to recognise, not enough to copy. */
export function maskMobile(raw: string): string {
  const digits = normaliseMobile(raw) ?? raw.replace(/\D+/g, "");
  return `+91 ${digits.slice(0, 5)} •••${digits.slice(-2)}`;
}

/* -------------------------------------------------------------- days */

const IST = "Asia/Kolkata";

/** yyyy-mm-dd for a Date, in the clinic's time zone. */
function istDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: IST, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export type ClinicDay = { iso: string; weekday: string; day: string; month: string; label: string };

/**
 * The next `count` clinic days (Mon to Sat), starting tomorrow in IST: a
 * same-day request cannot be confirmed in time. O(count).
 */
export function upcomingClinicDays(count: number, now: Date = new Date()): ClinicDay[] {
  const days: ClinicDay[] = [];
  const [y, m, d] = istDate(now).split("-").map(Number);
  // Noon UTC on the IST calendar date: safe from DST-free IST edge cases.
  const cursor = new Date(Date.UTC(y, m - 1, d, 12));
  while (days.length < count) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    if (cursor.getUTCDay() === 0) continue; // closed on Sundays
    const parts = (opts: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...opts }).format(cursor);
    days.push({
      iso: cursor.toISOString().slice(0, 10),
      weekday: parts({ weekday: "short" }),
      day: parts({ day: "numeric" }),
      month: parts({ month: "short" }),
      label: parts({ weekday: "long", day: "numeric", month: "long" }),
    });
  }
  return days;
}

/** "2026-12-09" to "Wednesday 9 December". */
export function formatDayLong(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(
    new Date(Date.UTC(y, m - 1, d, 12)),
  );
}

/* --------------------------------------------------------- validation */

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * Plain-language messages, written to say what to do rather than what went
 * wrong. One check per field: O(fields).
 */
export function validateBooking(draft: BookingDraft): BookingErrors {
  const errors: BookingErrors = {};
  const forSelf = draft.bookingFor === "self";

  const name = draft.patientName.trim();
  if (name.length < 2) errors.patientName = forSelf ? "Enter your full name." : "Enter their full name.";
  else if (name.length > 80) errors.patientName = "Keep the name under 80 characters.";

  if (draft.patientAge.trim()) {
    const age = Number(draft.patientAge);
    if (!Number.isInteger(age) || age < 1 || age > 110) errors.patientAge = "Enter an age in years, like 32.";
  }

  if (!forSelf) {
    const contact = draft.contactName.trim();
    if (contact.length < 2) errors.contactName = "Enter your name, so we know who to ask for.";
  }

  if (!normaliseMobile(draft.phone)) errors.phone = "Enter a 10-digit mobile number, like 98765 43210.";

  const email = draft.email.trim();
  if (email && !EMAIL.test(email)) errors.email = "Check the email address, or leave it blank.";

  if (!draft.preferredDate) errors.preferredDate = "Choose a day, or Any day.";
  else if (draft.preferredDate !== "any" && !/^\d{4}-\d{2}-\d{2}$/.test(draft.preferredDate)) {
    errors.preferredDate = "Choose a day, or Any day.";
  }

  if (!draft.preferredTime) errors.preferredTime = "Choose a time of day, or Any time.";

  if (draft.notes.length > NOTES_LIMIT) errors.notes = `Keep this under ${NOTES_LIMIT} characters.`;

  if (!draft.consent) errors.consent = "Tick the box so we can contact you about this booking.";

  return errors;
}

/* -------------------------------------------------------------- wire */

/** The body /api/package-bookings forwards to the content API. */
export function toApiBody(draft: BookingDraft, idempotencyKey: string) {
  const forSelf = draft.bookingFor === "self";
  return {
    idempotencyKey,
    packageSlug: draft.packageSlug,
    bookingFor: draft.bookingFor,
    patientName: draft.patientName.trim(),
    patientAge: draft.patientAge.trim() ? Number(draft.patientAge) : null,
    contactName: forSelf ? null : draft.contactName.trim(),
    phone: `+91${normaliseMobile(draft.phone) ?? ""}`,
    email: draft.email.trim() || null,
    contactMethod: draft.contactMethod,
    preferredDate: draft.preferredDate && draft.preferredDate !== "any" ? draft.preferredDate : null,
    preferredTime: draft.preferredTime || "any",
    visitedBefore: draft.visitedBefore === "" ? null : draft.visitedBefore === "yes",
    notes: draft.notes.trim() || null,
    consent: draft.consent,
    consentText: CONSENT_TEXT,
  };
}

/* ---------------------------------------------------- WhatsApp fallback */

export const CLINIC_WHATSAPP = clinic.telephone.replace(/\D+/g, "");

/** The request as a readable WhatsApp message, for when the API is offline. */
export function whatsappMessage(draft: BookingDraft, packageName: string, reference?: string | null): string {
  const time = TIME_WINDOWS.find((w) => w.value === draft.preferredTime);
  const lines = [
    `Hi MyStree, I would like to book the ${packageName}.`,
    reference ? `Reference: ${reference}` : null,
    `Name: ${draft.patientName.trim()}${draft.patientAge.trim() ? `, ${draft.patientAge.trim()} years` : ""}`,
    draft.bookingFor === "someone_else" ? `Booked by: ${draft.contactName.trim()}` : null,
    `Mobile: +91 ${formatMobileInput(draft.phone)}`,
    `Preferred day: ${draft.preferredDate && draft.preferredDate !== "any" ? formatDayLong(draft.preferredDate) : "Any day"}`,
    `Time of day: ${time ? `${time.label} (${time.hours})` : "Any time"}`,
    `Best way to reach me: ${draft.contactMethod === "call" ? "Phone call" : "WhatsApp"}`,
    draft.notes.trim() ? `Note: ${draft.notes.trim()}` : null,
  ];
  return lines.filter(Boolean).join("\n");
}

export function whatsappHref(text: string): string {
  return `https://wa.me/${CLINIC_WHATSAPP}?text=${encodeURIComponent(text)}`;
}
