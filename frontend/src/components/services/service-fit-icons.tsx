/*
 * Icons for ServiceFit, v3 (3 Dec 2026): the duotone set.
 *
 * v2's hairline abstractions (1.1 stroke on a 64 grid, drawn small in the
 * middle) were too faint to read and too cryptic to mean anything at a
 * glance. v3 is one consistent family:
 *   - 48-unit grid, drawn inside a 4-unit margin, so every icon has the
 *     same optical size;
 *   - one 1.6 stroke, round caps and joins, in currentColor (burgundy);
 *   - a soft rose accent shape (`--fit-accent`) under the line work, which
 *     gives each icon presence without a second ink colour;
 *   - literal, recognisable subjects: a cycle arrow round a drop, a uterus,
 *     a seedling, a calendar with a heart, a head with a heart, and so on.
 * Names are unchanged, so no page needs editing. Line elements keep
 * pathLength={1} for the section's LINE DRAW animation.
 */

import type { ReactNode } from "react";

export type ServiceFitIconName =
  | "cycle"
  | "uterus"
  | "seedling"
  | "branch"
  | "calendar"
  | "embryo-lens"
  | "ovary"
  | "frozen-egg"
  | "conversation"
  | "mind"
  | "monitor"
  | "pregnancy";

const LINE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  pathLength: 1,
} as const;

/* Soft rose shape under the line work. */
const ACCENT = { fill: "var(--fit-accent, #F3D5DD)", stroke: "none" } as const;

/* Periods and the monthly cycle: a cycle arrow round a drop. */
function Cycle() {
  return (
    <>
      <circle cx="24" cy="24" r="12.5" {...ACCENT} />
      <path d="M38 24A14 14 0 1 1 33.9 14.1" {...LINE} />
      <path d="M29.6 13.1L33.9 14.1L33 9.8" {...LINE} />
      <path d="M24 16.5c3.2 4.2 5 6.9 5 9.4a5 5 0 0 1-10 0c0-2.5 1.8-5.2 5-9.4z" {...LINE} />
    </>
  );
}

/* Gynaecology: a uterus with tubes and ovaries. */
function Uterus() {
  return (
    // Scaled up slightly: its thin tubes make it read smaller than the set.
    <g transform="translate(24 24) scale(1.12) translate(-24 -24)">
      <path d="M17 17c0-2 1.6-3.2 3.6-3.2h6.8c2 0 3.6 1.2 3.6 3.2v5.5c0 4.4-2.4 7.4-5 8.9V36h-4v-4.6c-2.6-1.5-5-4.5-5-8.9z" {...ACCENT} />
      <path d="M17 17c0-2 1.6-3.2 3.6-3.2h6.8c2 0 3.6 1.2 3.6 3.2v5.5c0 4.4-2.4 7.4-5 8.9V36h-4v-4.6c-2.6-1.5-5-4.5-5-8.9z" {...LINE} />
      <path d="M17 18c-3.2-1.6-6.6-.8-8.6 2.4" {...LINE} />
      <path d="M31 18c3.2-1.6 6.6-.8 8.6 2.4" {...LINE} />
      <circle cx="8.6" cy="24" r="2.6" {...LINE} />
      <circle cx="39.4" cy="24" r="2.6" {...LINE} />
      <path d="M21 20.5c1 1.6 2 2.4 3 2.4s2-.8 3-2.4" {...LINE} />
    </g>
  );
}

/* Plans for pregnancy, steady growth: a seedling. */
function Seedling() {
  return (
    <>
      <ellipse cx="24" cy="38" rx="12" ry="3.2" {...ACCENT} />
      <path d="M24 27.5c-6.2 0-9.3-3.2-9.8-8.4 5.3 0 9.3 2.7 9.8 8.4z" {...ACCENT} />
      <path d="M24 22.5c.6-5.8 4.2-9 9.8-9-.4 5.7-4.2 9-9.8 9z" {...ACCENT} />
      <path d="M24 38V20" {...LINE} />
      <path d="M24 27.5c-6.2 0-9.3-3.2-9.8-8.4 5.3 0 9.3 2.7 9.8 8.4z" {...LINE} />
      <path d="M24 22.5c.6-5.8 4.2-9 9.8-9-.4 5.7-4.2 9-9.8 9z" {...LINE} />
      <path d="M11 38h26" {...LINE} />
    </>
  );
}

/* Change over the years: a leafy branch letting a leaf fall. */
function Branch() {
  return (
    <>
      <path d="M17.5 32.5c-1.2-4.2.6-7.6 4.8-8.9 1.2 4.2-.6 7.6-4.8 8.9z" {...ACCENT} />
      <path d="M24.5 25.5c3-3.2 6.8-3.8 9.6-2.1-2.6 3.2-6.4 3.8-9.6 2.1z" {...ACCENT} />
      <path d="M33.2 37.6c.5-3.1 2.9-4.8 5.8-4.7-.6 3-2.9 4.6-5.8 4.7z" {...ACCENT} />
      <path d="M11 38c8-5.5 15-13 22-25" {...LINE} />
      <path d="M17.5 32.5c-1.2-4.2.6-7.6 4.8-8.9 1.2 4.2-.6 7.6-4.8 8.9z" {...LINE} />
      <path d="M24.5 25.5c3-3.2 6.8-3.8 9.6-2.1-2.6 3.2-6.4 3.8-9.6 2.1z" {...LINE} />
      <path d="M28.6 19c-1.3-4 .3-7.4 4.4-9 1.3 4.1-.3 7.4-4.4 9z" {...LINE} />
      <path d="M33.2 37.6c.5-3.1 2.9-4.8 5.8-4.7-.6 3-2.9 4.6-5.8 4.7z" {...LINE} />
    </>
  );
}

/* Planning and timing: a calendar with a heart. */
function Calendar() {
  return (
    <>
      <rect x="10" y="12" width="28" height="26" rx="4" {...ACCENT} />
      <rect x="10" y="12" width="28" height="26" rx="4" {...LINE} />
      <path d="M10 19.5h28" {...LINE} />
      <path d="M17 9v6M31 9v6" {...LINE} />
      <path d="M24 33s-5.5-3.2-5.5-6.8a3 3 0 0 1 5.5-1.6 3 3 0 0 1 5.5 1.6C29.5 29.8 24 33 24 33z" {...LINE} />
    </>
  );
}

/* Embryology and scans: a lens over a cell. */
function EmbryoLens() {
  return (
    <>
      <circle cx="21" cy="21" r="11" {...ACCENT} />
      <circle cx="21" cy="21" r="11" {...LINE} />
      <path d="M29 29l9 9" {...LINE} />
      <circle cx="18.5" cy="19.5" r="3" {...LINE} />
      <circle cx="24" cy="23.5" r="2.4" {...LINE} />
      <circle cx="18.8" cy="25.4" r="1.4" {...LINE} />
    </>
  );
}

/* Hormones and PCOS: an ovary with follicles and its tube. */
function Ovary() {
  return (
    <>
      <ellipse cx="24" cy="27" rx="13" ry="9.5" {...ACCENT} />
      <ellipse cx="24" cy="27" rx="13" ry="9.5" {...LINE} />
      <circle cx="18" cy="26" r="2.6" {...LINE} />
      <circle cx="25" cy="30.5" r="2.2" {...LINE} />
      <circle cx="29.5" cy="24.5" r="2.8" {...LINE} />
      <circle cx="22.5" cy="22" r="1.4" {...LINE} />
      <path d="M13 21c2-6.5 7-10 13-10 4.6 0 8.2 1.9 10.6 4.8" {...LINE} />
      <path d="M36.6 15.8l2.4-1.6M36.8 15.9l2.8.6" {...LINE} />
    </>
  );
}

/* Egg freezing: an egg with a snowflake. */
function FrozenEgg() {
  return (
    <>
      <path d="M24 9.5c6.5 0 12 9.4 12 17a12 12 0 0 1-24 0c0-7.6 5.5-17 12-17z" {...ACCENT} />
      <path d="M24 9.5c6.5 0 12 9.4 12 17a12 12 0 0 1-24 0c0-7.6 5.5-17 12-17z" {...LINE} />
      <path d="M24 20.5v12M18.8 23.5l10.4 6M18.8 29.5l10.4-6" {...LINE} />
      <path d="M22.4 21.6l1.6 1.4 1.6-1.4M22.4 31.4l1.6-1.4 1.6 1.4" {...LINE} />
    </>
  );
}

/* Time to talk: two speech bubbles. */
function Conversation() {
  return (
    <>
      <path d="M22 10h14a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-1v4.5L30 26h-8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" {...ACCENT} />
      <path d="M22 10h14a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-1v4.5L30 26h-8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" {...LINE} />
      <path d="M14 20h-2a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h1v4.5l5-4.5h8a4 4 0 0 0 4-4v-2" {...LINE} />
      <path d="M24.5 18h.01M29 18h.01M33.5 18h.01" {...LINE} strokeWidth={2.4} />
    </>
  );
}

/* Mind and mood: a head in profile holding a heart. */
function Mind() {
  return (
    <>
      <path d="M24 28s-5.2-3.1-5.2-6.6a2.8 2.8 0 0 1 5.2-1.5 2.8 2.8 0 0 1 5.2 1.5C29.2 24.9 24 28 24 28z" {...ACCENT} />
      <path d="M17 39v-6.6c-2.9-2.3-4.6-5.6-4.6-9.4 0-6.9 5.6-12.2 12.6-12.2 6.7 0 12 4.7 12 11.3 0 1.5.8 2.6 2 4 .5.6.2 1.4-.5 1.6l-1.5.5v3.7c0 1.6-1.3 2.9-2.9 2.9H31V39" {...LINE} />
      <path d="M24 28s-5.2-3.1-5.2-6.6a2.8 2.8 0 0 1 5.2-1.5 2.8 2.8 0 0 1 5.2 1.5C29.2 24.9 24 28 24 28z" {...LINE} />
    </>
  );
}

/* Ongoing checks: a heart with a pulse line. */
function Monitor() {
  return (
    <>
      <path d="M24 38S9.5 29.6 9.5 19.6A7 7 0 0 1 24 15.4a7 7 0 0 1 14.5 4.2C38.5 29.6 24 38 24 38z" {...ACCENT} />
      <path d="M24 38S9.5 29.6 9.5 19.6A7 7 0 0 1 24 15.4a7 7 0 0 1 14.5 4.2C38.5 29.6 24 38 24 38z" {...LINE} />
      <path d="M12 25h6.5l2.5-4.5 4 9 2.8-4.5H36" {...LINE} />
    </>
  );
}

/* Pregnancy: a woman in profile, the bump in rose. */
function Pregnancy() {
  return (
    <>
      <circle cx="27.5" cy="28.5" r="7" {...ACCENT} />
      <circle cx="21" cy="10.5" r="3.8" {...LINE} />
      <path d="M19 16c-2 2.3-2.7 5.5-2 8.7l1.6 6.4-.9 8.9" {...LINE} />
      <path d="M22.8 16c1.1 1.3 1.8 2.8 2 4.5 5.6.7 9 4.5 9 8.8 0 4-2.8 6.6-6.8 7.2l.4 3.5" {...LINE} />
      <path d="M17.6 24.5c2.6.2 4.8 1.6 6.4 4" {...LINE} />
    </>
  );
}

const ICONS: Record<ServiceFitIconName, () => ReactNode> = {
  cycle: Cycle,
  uterus: Uterus,
  seedling: Seedling,
  branch: Branch,
  calendar: Calendar,
  "embryo-lens": EmbryoLens,
  ovary: Ovary,
  "frozen-egg": FrozenEgg,
  conversation: Conversation,
  mind: Mind,
  monitor: Monitor,
  pregnancy: Pregnancy,
};

export function ServiceFitIcon({ name, className }: { name: ServiceFitIconName; className?: string }) {
  const Drawing = ICONS[name];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <Drawing />
    </svg>
  );
}
