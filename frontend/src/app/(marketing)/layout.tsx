import { MobileActionBar } from "@/components/mobile-action-bar";
import { SiteNavbar } from "@/components/site-navbar";
import { WhatsAppFloat } from "@/components/whatsapp-float";

/**
 * Shared chrome for every marketing route.
 *
 * Keeps one navigation bar, one compact floating WhatsApp help launcher
 * (with a gentle first-visit help prompt), and the mobile Call/WhatsApp bar
 * mounted consistently across all marketing pages.
 */
export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteNavbar />
      {children}
      <WhatsAppFloat />
      <MobileActionBar />
    </>
  );
}
