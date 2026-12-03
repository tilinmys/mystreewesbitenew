import type { MetadataRoute } from "next";

/*
 * Web app manifest (added 4 Dec 2026): names the clinic and its icons for
 * "Add to home screen" and for crawlers that read it. Colours are the
 * corporate Oxblood and the site's warm paper (color.md).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MyStree Women's Health Clinic, Indiranagar",
    short_name: "MyStree",
    description:
      "Women's health clinic on 13th Main Road, Indiranagar, Bengaluru: gynaecology, pregnancy, PCOS, menopause, nutrition and pelvic floor care.",
    start_url: "/",
    display: "standalone",
    background_color: "#FDFAF5",
    theme_color: "#5C0017",
    lang: "en-IN",
    icons: [
      { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
