"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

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
 * its conditions as a numbered editorial list and "Book appointment". The
 * "+" turns into a close "x" that folds it back. Escape also closes.
 *
 * Every condition is always in the server HTML (folded content is `inert`,
 * not removed), so search and answer engines read all of them.
 */

export function ServiceConcerns({
  data,
  bookHref = "/book",
  headingId = "service-concerns-heading",
}: {
  data: ServiceConcernsData;
  bookHref?: string;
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
                          <p className={styles.headline}>
                            {group.headline[0]} <em>{group.headline[1]}</em>
                          </p>
                          <p className={styles.text}>{group.body}</p>
                          <ol className={styles.list} aria-label={`${group.title}: conditions we care for`}>
                            {group.items.map((item, n) => (
                              <li key={item} className={styles.item}>
                                <span className={styles.num} aria-hidden="true">
                                  {String(n + 1).padStart(2, "0")}
                                </span>
                                <span className={styles.itemText}>{item}</span>
                              </li>
                            ))}
                          </ol>
                          <Link href={bookHref} className={styles.book}>
                            Book appointment
                          </Link>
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
