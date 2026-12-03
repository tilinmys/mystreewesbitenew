"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowRight, ChevronUp, Plus } from "lucide-react";

import type { ServiceConcerns as ServiceConcernsData } from "@/lib/service-concerns";

import styles from "./service-concerns.module.css";

/*
 * ServiceConcerns (3 Dec 2026, revised): replaces ServiceConditions on
 * service pages.
 *
 * Left: a serif heading with one italic word and a short question. Right:
 * three dark burgundy cards (title, one line, a white "+" circle); hover
 * warms a card to a brighter burgundy.
 *
 * A card EXPANDS IN PLACE (no dialog, no new page): the other two cards fold
 * away, the chosen one grows to show a serif headline, one short paragraph,
 * its conditions in a tray, and the clinician for that group with a
 * "Book appointment" link to their page in the booking system. The
 * "+" turns into a close "x" that folds it back; on an open card the "x"
 * stays pinned in view while it scrolls, and a "Show all concerns" button
 * at the card's foot closes it too. Escape also closes.
 *
 * Every condition is always in the server HTML (folded content is `inert`,
 * not removed), so search and answer engines read all of them.
 */

/** The clinician for one group, resolved on the server (service-concerns.tsx). */
export type ResolvedDoctor = {
  name: string;
  role: string;
  imageUrl: string | null;
  /** That clinician's page in the booking system. */
  bookingUrl: string;
};

const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

export function ServiceConcernsView({
  data,
  doctors,
  headingId = "service-concerns-heading",
}: {
  data: ServiceConcernsData;
  doctors: Record<string, ResolvedDoctor>;
  headingId?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const toggle = useCallback((id: string) => {
    setOpenId((current) => (current === id ? null : id));
  }, []);

  // Escape folds the open card back.
  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  // Keep the cards in view as they reflow.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const id = window.setTimeout(() => {
      const top = list.getBoundingClientRect().top;
      if (top < 80 || top > window.innerHeight * 0.6) {
        list.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    }, 120);
    return () => window.clearTimeout(id);
  }, [openId]);

  return (
    <section className={styles.section} data-svc-band="conditions" aria-labelledby={headingId}>
      <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id={headingId} className={styles.heading}>
            {data.heading[0]} <em>{data.heading[1]}</em>
          </h2>
          <p className={styles.question}>{data.question}</p>
        </header>

        <ul ref={listRef} className={styles.cards} data-has-open={openId ? "true" : undefined}>
          {data.groups.map((group) => {
            const isOpen = openId === group.id;
            const isFolded = openId !== null && !isOpen;
            const detailId = `${headingId}-${group.id}`;
            const doctor = doctors[group.id];
            return (
              <li
                key={group.id}
                className={`${styles.card} ${isOpen ? styles.open : ""} ${isFolded ? styles.folded : ""}`}
                inert={isFolded}
              >
                <div className={styles.clip}>
                  <div className={styles.body}>
                    <div className={styles.head}>
                      <h3 className={styles.cardTitle}>{group.title}</h3>
                      <p className={styles.cardSummary}>{group.summary}</p>
                    </div>

                    <button
                      type="button"
                      className={styles.toggle}
                      aria-expanded={isOpen}
                      aria-controls={detailId}
                      onClick={() => toggle(group.id)}
                    >
                      <span className={styles.icon} aria-hidden="true">
                        <Plus size={22} strokeWidth={1.75} />
                      </span>
                      <span className={styles.srOnly}>
                        {isOpen ? `Close ${group.title}` : `Open ${group.title}`}
                      </span>
                    </button>

                    <div id={detailId} className={styles.detail} inert={!isOpen}>
                      <div className={styles.detailClip}>
                        <div className={styles.detailInner}>
                          {/* Layer 2: the headline */}
                          <p className={`${styles.layer} ${styles.headline}`} style={{ "--i": 0 } as CSSProperties}>
                            <span className={styles.headlineLead}>{group.headline[0]}</span>{" "}
                            <em>{group.headline[1]}</em>
                          </p>

                          {/* Layer 3: the story */}
                          <p className={`${styles.layer} ${styles.text}`} style={{ "--i": 1 } as CSSProperties}>
                            {group.body}
                          </p>

                          {/* Layer 4: a recessed panel holding the conditions */}
                          <div className={`${styles.layer} ${styles.panel}`} style={{ "--i": 2 } as CSSProperties}>
                            <p className={styles.eyebrow} id={`${detailId}-list`}>
                              What we care for
                            </p>
                            <ol className={styles.list} aria-labelledby={`${detailId}-list`}>
                              {group.items.map((item, n) => (
                                <li
                                  key={item}
                                  className={styles.item}
                                  style={{ "--i": 3 + n * 0.5 } as CSSProperties}
                                >
                                  <span className={styles.mark} aria-hidden="true" />
                                  <span className={styles.itemText}>{item}</span>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* Layer 5: the clinician for these concerns, and the booking */}
                          <div
                            className={`${styles.layer} ${styles.actions}`}
                            style={{ "--i": 3 + group.items.length * 0.5 } as CSSProperties}
                          >
                            <div className={styles.doctor}>
                              <span className={styles.avatar} aria-hidden="true">
                                {doctor.imageUrl ? (
                                  <Image
                                    src={doctor.imageUrl}
                                    alt=""
                                    width={112}
                                    height={112}
                                    sizes="56px"
                                    className={styles.avatarImage}
                                  />
                                ) : (
                                  <span className={styles.avatarInitials}>{initials(doctor.name)}</span>
                                )}
                              </span>
                              <span className={styles.doctorText}>
                                <span className={styles.doctorLabel}>Your specialist</span>
                                <span className={styles.doctorName}>{doctor.name}</span>
                                <span className={styles.doctorRole}>{doctor.role}</span>
                              </span>
                            </div>
                            <a href={doctor.bookingUrl} className={styles.book}>
                              Book appointment
                              <span className={styles.srOnly}> with {doctor.name}</span>
                              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                            </a>
                          </div>

                          {/* A second way out at the foot of a long card, so a
                              phone never has to scroll back up to close it. */}
                          <button
                            type="button"
                            className={`${styles.layer} ${styles.closeFoot}`}
                            style={{ "--i": 4 + group.items.length * 0.5 } as CSSProperties}
                            aria-controls={detailId}
                            onClick={() => setOpenId(null)}
                          >
                            <ChevronUp size={18} strokeWidth={2} aria-hidden="true" />
                            Show all concerns
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
