"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import styles from "./consent-notice.module.css";

const CONSENT_KEY = "mystree_consent_v1";
const CONSENT_EVENT = "mystree-consent-change";
const OPEN_CONSENT_EVENT = "mystree-open-consent";

export function ConsentNotice() {
  const [visible, setVisible] = useState(false);
  const [currentChoice, setCurrentChoice] = useState<"accepted" | "essential" | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (saved === "accepted" || saved === "essential") {
        setCurrentChoice(saved);
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }

    const handleOpen = () => {
      try {
        const saved = window.localStorage.getItem(CONSENT_KEY);
        if (saved === "accepted" || saved === "essential") {
          setCurrentChoice(saved);
        }
      } catch {
        // Ignore storage read errors in private browsing.
      }
      setVisible(true);
    };

    window.addEventListener(OPEN_CONSENT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, handleOpen);
  }, []);

  const choose = (choice: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
      window.dispatchEvent(new Event(CONSENT_EVENT));
    } catch {
      // Dismiss cleanly even if browser storage is restricted.
    }
    setCurrentChoice(choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      className={styles.banner}
      role="region"
      aria-label="Privacy and cookie notice"
    >
      <p className={styles.heading}>Privacy &amp; cookie notice</p>
      <p className={styles.text}>
        We use essential cookies to keep the site working and optional analytics to improve
        information. Ad personalisation is permanently switched off. You may change or withdraw
        consent anytime via Cookie preferences. Read our{" "}
        <Link href="/privacy-policy" className={styles.link}>
          privacy policy
        </Link>
        .
        {currentChoice ? (
          <>
            {" "}
            (Current setting: {currentChoice === "accepted" ? "Essential + analytics" : "Essential only"}.)
          </>
        ) : null}
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.accept}
          onClick={() => choose("accepted")}
        >
          Accept analytics
        </button>
        <button
          type="button"
          className={styles.essential}
          onClick={() => choose("essential")}
        >
          Essential only
        </button>
      </div>
    </aside>
  );
}
