import { PACKAGES } from "@/lib/packages";

import { HomePackagesView, type PackageCard } from "./home-packages-view";

/*
 * HomePackages: Section 06.
 * Routes come from lib/packages.ts so cards stay synced with every package
 * detail page. Each card renders an inset rounded illustration, title,
 * scannable inclusion bullets, a "Best for" line, and a full-pill Burgundy CTA.
 * Prices are deliberately not shown on the home page (3 Dec 2026); they live
 * on each /packages/[slug] page.
 */
const FEATURED = [
  {
    slug: "care-journey-basic",
    title: "Care Journey: Basic",
    bestFor: "Starting to try for a baby",
    highlights: ["2 gynaecologist visits", "3 follicular scans", "Nutrition guidance"],
    image: "pkgCareJourney",
  },
  {
    slug: "care-journey-bloom",
    title: "Care Journey: Bloom",
    bestFor: "Fertility and whole body care",
    highlights: ["Follicular scans", "Gynaecology & nutrition", "Movement & skin care"],
    image: "pkgBloom",
  },
  {
    slug: "nutrition-care-3-months",
    title: "Nutrition Care Plan",
    bestFor: "Guided eating for 3 months",
    highlights: ["6 Indian diet plans", "6 clinical reviews", "WhatsApp support"],
    image: "pkgNutrition",
  },
  {
    slug: "hormonal-iud-care",
    title: "Hormonal IUD Care",
    bestFor: "IUD fitting with follow up care",
    highlights: ["Gynaecologist visits", "IUD device & fitting"],
    image: "pkgIud",
  },
] as const;

/**
 * `standalone` renders only the four programme cards as their own section
 * (used on /about); the default is the home page's two-stage section.
 */
export function HomePackages({ standalone = false }: { standalone?: boolean } = {}) {
  const cards: PackageCard[] = FEATURED.flatMap((item) => {
    const pkg = PACKAGES.find((p) => p.slug === item.slug);
    if (!pkg) return [];
    return [
      {
        href: `/packages/${pkg.slug}`,
        title: item.title,
        highlights: item.highlights,
        bestFor: item.bestFor,
        image: item.image,
      },
    ];
  });
  return <HomePackagesView cards={cards} standalone={standalone} />;
}
