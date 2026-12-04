"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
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
 * A card EXPANDS IN PLACE (no dialog, no new page) as a stable accordion
 * (revised 4 Dec 2026 for scroll smoothness): the chosen card grows DOWNWARD
 * to show a serif headline, one short paragraph, its conditions in a tray,
 * and the clinician for that group with a "Book appointment" link. The other
 * cards stay where they are, dimmed, and one tap switches to them. The "+"
 * turns into a close "x" that stays pinned in view while a long card
 * scrolls; a "Close" button at the card's foot and Escape close it too.
 *
 * Motion rules (why it no longer shakes):
 *   - Nothing above the tapped card ever animates, so the card does not
 *     slide under the finger, and the page never scrolls on its own while
 *     heights are changing (the old smooth scrollIntoView did, and also
 *     fired on first render, jumping the page to this section on load).
 *   - Switching cards, or closing from the foot of a long card, closes the
 *     old card INSTANTLY and corrects the scroll in the same frame
 *     (useLayoutEffect, before paint), so what you are looking at stays put.
 *   - Browser scroll anchoring is paused for that frame so it cannot apply
 *     a second, competing correction.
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

/** Bottom edge of the sticky site header (0 when it is scrolled away). */
function headerBottom(): number {
  const header = document.querySelector("body header");
  return header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
}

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
  // open: the expanded card. snap: a card that must close without animating
  // (see "Motion rules" above). One state object, so one render per tap.
  const [state, setState] = useState<{ open: string | null; snap: string | null }>({ open: null, snap: null });
  const openId = state.open;
  const cardRefs = useRef(new Map<string, HTMLLIElement>());
  // The card whose on-screen position must hold across the next layout.
  const anchor = useRef<{ id: string; top: number } | null>(null);

  const change = useCallback((next: string | null, anchorId: string) => {
    const el = cardRefs.current.get(anchorId);
    if (el) {
      anchor.current = { id: anchorId, top: el.getBoundingClientRect().top };
      document.documentElement.style.overflowAnchor = "none";
    }
    setState((current) => {
      if (current.open === next) return current;
      const closing = current.open;
      // Snap shut when the closing card is above the one we hold (switching)
      // or its top is already off screen (closing from the foot).
      const closingEl = closing ? cardRefs.current.get(closing) : null;
      const offScreen = closingEl ? closingEl.getBoundingClientRect().top < headerBottom() : false;
      const snap = closing && (closing !== anchorId || offScreen) ? closing : null;
      return { open: next, snap };
    });
  }, []);

  const toggle = useCallback(
    (id: string) => change(openId === id ? null : id, id),
    [change, openId],
  );

  // Hold the anchored card in place, before paint. O(1): one measurement.
  useLayoutEffect(() => {
    const held = anchor.current;
    anchor.current = null;
    if (!held) return;
    const el = cardRefs.current.get(held.id);
    if (el) {
      const top = el.getBoundingClientRect().top;
      const floor = headerBottom() + 12;
      // Keep it where it was; never leave its top hidden under the header.
      const target = Math.max(held.top, floor);
      const delta = top - target;
      if (Math.abs(delta) > 1) window.scrollBy({ top: delta, left: 0, behavior: "instant" });
    }
    const id = window.requestAnimationFrame(() => {
      document.documentElement.style.overflowAnchor = "";
    });
    return () => window.cancelAnimationFrame(id);
  }, [state]);

  // Escape closes the open card.
  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") change(null, openId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, change]);

  return (
    <section className={styles.section} data-svc-band="conditions" aria-labelledby={headingId}>
      <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id={headingId} className={styles.heading}>
            {data.heading[0]} <em>{data.heading[1]}</em>
          </h2>
          <p className={styles.question}>{data.question}</p>
        </header>

        <ul className={styles.cards} data-has-open={openId ? "true" : undefined}>
          {data.groups.map((group) => {
            const isOpen = openId === group.id;
            const isSnap = state.snap === group.id;
            const detailId = `${headingId}-${group.id}`;
            const doctor = doctors[group.id];
            return (
              <li
                key={group.id}
                ref={(el) => {
                  if (el) cardRefs.current.set(group.id, el);
                  else cardRefs.current.delete(group.id);
                }}
                className={`${styles.card} ${isOpen ? styles.open : ""} ${isSnap ? styles.snap : ""}`}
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
                            onClick={() => change(null, group.id)}
                          >
                            <ChevronUp size={18} strokeWidth={2} aria-hidden="true" />
                            Close
                            <span className={styles.srOnly}> {group.title}</span>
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
