"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, Stethoscope } from "lucide-react";

import type { BookingDoctor, NextSlot } from "@/lib/booking";
import { useLiveAvailabilityById } from "@/lib/use-live-availability";
import type { SpecialistEntry } from "./service-specialists";
import styles from "./service-specialists.module.css";

type SpecialistRow = {
  entry: SpecialistEntry;
  doctor: BookingDoctor;
  initialSlot: NextSlot | null;
};

function initialsOf(name: string) {
  const words = name
    .replace(/^(dr|ms|mrs|mr)\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "MS";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function ServiceSpecialistsGrid({
  rows,
}: {
  rows: readonly SpecialistRow[];
}) {
  const doctorIds = useMemo(() => rows.map((row) => row.doctor.id), [rows]);
  const initialSlots = useMemo(() => {
    const map: Record<number, NextSlot | null> = {};
    for (const row of rows) map[row.doctor.id] = row.initialSlot;
    return map;
  }, [rows]);

  const { slots, isSyncing } = useLiveAvailabilityById(doctorIds, initialSlots);

  const count = Math.min(rows.length, 4);

  return (
    <>
      <ul className={styles.cards} data-count={count}>
        {rows.map(({ entry, doctor }) => {
          const slot = slots[doctor.id] ?? null;
          const isVideo = slot?.mode === "online";
          const modeLabel = isVideo ? "Video" : "In clinic";
          const slotText = slot
            ? `${slot.dayLabel}, ${slot.time}`
            : isSyncing
              ? "Checking times"
              : "See all timings";
          const portrait = doctor.imageUrl ? (
            <Image
              src={doctor.imageUrl}
              alt={`Portrait of ${doctor.name}`}
              fill
              sizes="(max-width: 639px) 112px, 160px"
              loading="lazy"
              decoding="async"
              className={styles.portraitImage}
            />
          ) : (
            <span className={styles.monogram} aria-hidden="true">
              {initialsOf(doctor.name)}
            </span>
          );

          return (
            <li key={doctor.id} className={styles.card}>
              {/* Zone 1, white: portrait and who she is. */}
              <div className={styles.top} data-linked={entry.profileHref ? "" : undefined}>
                {entry.profileHref ? (
                  <Link
                    href={entry.profileHref}
                    className={styles.portrait}
                    aria-label={`View profile of ${doctor.name}`}
                  >
                    {portrait}
                    <span className={styles.portraitBar} aria-hidden="true">
                      View profile
                    </span>
                  </Link>
                ) : (
                  <div className={styles.portrait}>{portrait}</div>
                )}

                <div className={styles.info}>
                  <span className={styles.badge}>
                    <Stethoscope
                      size={14}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    {entry.tag}
                  </span>
                  <h3 className={styles.name}>
                    {entry.profileHref ? (
                      <Link
                        href={entry.profileHref}
                        className={styles.nameLink}
                        aria-label={`${doctor.name}, view profile`}
                      >
                        {doctor.name}
                        <ChevronRight
                          className={styles.nameChevron}
                          size={18}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </Link>
                    ) : (
                      doctor.name
                    )}
                  </h3>
                  {/* Experience and visit length: two lines on wider cards,
                      one compact line on phones ("23 years · 15 mins consult"). */}
                  <p className={styles.facts}>
                    {doctor.experienceYears ? (
                      <span className={styles.experience}>
                        {doctor.experienceYears}
                        <span className={styles.wideOnly}> of experience</span>
                      </span>
                    ) : null}
                    <span className={styles.fee}>
                      <span className={`${styles.label} ${styles.wideOnly}`}>Consultation </span>
                      {/* No fees on the site (user instruction, 4 Dec 2026): the
                        booking page shows the fee before a patient confirms. */}
                      <strong className={styles.feeValue}>
                        {doctor.durationMinutes} mins
                      </strong>
                      <span className={styles.phoneOnly}> consult</span>
                    </span>
                  </p>
                  {entry.focus.length ? (
                    <div className={`${styles.row} ${styles.expertise}`}>
                      <span className={styles.label}>Expertise:</span>
                      <ul className={styles.chips}>
                        {entry.focus.map((area) => (
                          <li key={area} className={styles.chip}>
                            {area}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {doctor.languages.length ? (
                    <p className={`${styles.row} ${styles.speaks}`}>
                      <span className={styles.label}>Speaks:</span>
                      <span className={styles.languages}>
                        {doctor.languages.join(", ")}
                      </span>
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Zone 2, tinted: how and when to see her, and the booking action. */}
              <div className={styles.bottom}>
                <span className={styles.mode}>{modeLabel}</span>
                <div className={styles.bookRow}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Available in:</span>
                    <span className={styles.metaValue}>
                      Indiranagar, Bengaluru
                    </span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>
                      Next {isVideo ? "video" : "in-clinic"} slot:
                    </span>
                    <span className={styles.slot}>
                      <CalendarDays
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      {slotText}
                    </span>
                  </div>
                  <a href={doctor.bookingUrl} className={styles.book}>
                    Book
                    <span className={styles.srOnly}>
                      {" "}
                      an appointment with {doctor.name}
                    </span>
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {rows.length > 1 ? (
        <p className={styles.swipeHint} aria-hidden="true">
          Swipe to see all {rows.length} specialists
          <ArrowRight size={14} strokeWidth={2} />
        </p>
      ) : null}
    </>
  );
}
