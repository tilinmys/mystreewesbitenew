import Link from "next/link";

import { getBatchNextSlots, getBookingDoctors, type BookingDoctor } from "@/lib/booking";
import { getDoctors } from "@/lib/doctors-repository";
import { ServiceSpecialistsGrid } from "./service-specialists-grid";
import styles from "./service-specialists.module.css";

/*
 * ServiceSpecialists — Server wrapper that resolves SSR clinician roster and
 * initial live timings, then hands off to ServiceSpecialistsGrid which stays
 * synced with GET /api/availability for fresh, original slot timings.
 */

export type SpecialistEntry = {
  /** Clinician id in the booking system. */
  bookingId: number;
  /** The card's specialty label, e.g. "Gynaecology". */
  tag: string;
  /** Two short areas relevant to this page. */
  focus: readonly string[];
  /** Fallback profile path; the card finds the profile by name first. */
  profileHref?: string;
};

export type ServiceSpecialistsProps = {
  heading: string;
  lead: string;
  specialists: readonly SpecialistEntry[];
  consultationLabel: string;
  headingId?: string;
};

/** "Dr. Raksha M" and "Raksha M." both become "raksham": no title, letters only. */
function nameKey(name: string) {
  return name.replace(/^(dr|ms|mrs|mr|miss)\.?\s+/i, "").toLowerCase().replace(/[^a-z]/g, "");
}

export async function ServiceSpecialists({
  heading,
  lead,
  specialists,
  headingId = "service-specialists-heading",
}: ServiceSpecialistsProps) {
  const [roster, profiles] = await Promise.all([getBookingDoctors(), getDoctors()]);

  // Every card links to its clinician's profile (4 Dec 2026, client: "make
  // sure the profile is clickable"). Matched by name, the same way the
  // profile page finds its booking record, so a page never has to remember
  // the link and a stale hand-written one cannot point at the wrong doctor.
  // One map, one lookup per card: O(profiles + cards).
  const profileByName = new Map(profiles.map((doctor) => [nameKey(doctor.name), `/doctors/${doctor.slug}`]));
  const byId = new Map(roster.map((doctor) => [doctor.id, doctor]));

  const matched: { entry: SpecialistEntry; doctor: BookingDoctor }[] = [];
  for (const entry of specialists) {
    const doctor = byId.get(entry.bookingId);
    if (!doctor) continue;
    const profileHref = profileByName.get(nameKey(doctor.name)) ?? entry.profileHref;
    matched.push({ entry: { ...entry, profileHref }, doctor });
  }

  // The booking system is unreachable or lists none of these clinicians.
  if (matched.length === 0) return null;

  // Guard SSR with a 5000ms ISR budget: pre-rendered & cached pages serve users
  // in ~10ms TTFB with real live dates/times already baked into the HTML, while
  // client useLiveAvailabilityById keeps slots fresh from GET /api/availability.
  const emptySlots: Record<number, null> = {};
  const slotMap = await Promise.race([
    getBatchNextSlots(matched.map((row) => row.doctor.id)),
    new Promise<Record<number, null>>((resolve) =>
      setTimeout(() => resolve(emptySlots), 2200),
    ),
  ]);
  const rows = matched.map((row) => ({
    ...row,
    initialSlot: slotMap[row.doctor.id] ?? null,
  }));

  return (
    <section className={styles.section} data-svc-band="specialists" aria-labelledby={headingId}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id={headingId} className={styles.heading}>
            {heading}
          </h2>
          <p className={styles.lead}>{lead}</p>
        </header>
        <ServiceSpecialistsGrid rows={rows} />
        <p className={styles.rosterHint}>
          Not sure which specialist fits your symptoms?{" "}
          <Link href="/doctors" className={styles.rosterLink}>
            Compare all clinicians &amp; filter by concern
          </Link>
        </p>
      </div>
    </section>
  );
}
