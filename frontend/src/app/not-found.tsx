import type { Metadata } from "next";
import Link from "next/link";

import { SiteNavbar } from "@/components/site-navbar";
import { clinic } from "@/lib/clinic";
import styles from "./not-found.module.css";

/*
 * Site-wide 404 (4 Dec 2026). Without it, unmatched URLs fell back to Next's
 * built-in page in the system font. Same type and palette as every other
 * page: Fraunces 400 heading, Plus Jakarta Sans copy, JetBrains Mono eyebrow.
 */

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteNavbar />
      <main className={styles.page} id="main-content">
        <p className={styles.eyebrow}>Error 404</p>
        <h1 className={styles.title}>
          This page has <em>moved</em> or no longer exists.
        </h1>
        <p className={styles.lead}>
          The link may be old or mistyped. You can start again from the home page, meet our doctors, or call the
          clinic on {clinic.telephoneDisplay}.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>
            Go to the home page
          </Link>
          <Link href="/doctors" className={styles.secondary}>
            Meet our doctors
          </Link>
        </div>
      </main>
    </>
  );
}
