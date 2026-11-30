import { PACKAGES } from "@/lib/packages";

import { HomePackagesView, type PackageCard } from "./home-packages-view";

/*
 * HomePackages: Section 06.
 * Pulls live prices and routes from lib/packages.ts so cards stay synced with
 * every package detail page. Each card renders an inset rounded illustration,
 * title, scannable inclusion bullets, baseline-aligned price + scope, and a
 * full-pill Burgundy CTA button.
 */
const FEATURED = [
  {
    slug: "care-journey-basic",
    title: "Care Journey: Basic",
    interval: "complete package",
    highlights: ["2 gynaecologist visits", "3 follicular scans", "Nutrition guidance"],
    image: "pkgCareJourney",
  },
  {
    slug: "care-journey-bloom",
    title: "Care Journey: Bloom",
    interval: "5-care package",
    highlights: ["Follicular scans", "Gynaecology & nutrition", "Movement & skin care"],
    image: "pkgBloom",
  },
  {
    slug: "nutrition-care-3-months",
    title: "Nutrition Care Plan",
    interval: "for 3 months",
    highlights: ["6 Indian diet plans", "6 clinical reviews", "WhatsApp support"],
    image: "pkgNutrition",
  },
  {
    slug: "hormonal-iud-care",
    title: "Hormonal IUD Care",
    interval: "all-inclusive",
    highlights: ["Gynaecologist visits", "IUD device & fitting"],
    image: "pkgIud",
  },
] as const;

export function HomePackages() {
  const cards: PackageCard[] = FEATURED.flatMap((item) => {
    const pkg = PACKAGES.find((p) => p.slug === item.slug);
    if (!pkg) return [];
    return [
      {
        href: `/packages/${pkg.slug}`,
        title: item.title,
        highlights: item.highlights,
        price: pkg.priceDisplay,
        interval: item.interval,
        image: item.image,
      },
    ];
  });
  return <HomePackagesView cards={cards} />;
}
