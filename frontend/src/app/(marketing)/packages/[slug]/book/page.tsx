import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PackageBookingForm, type BookingPackage } from "@/components/booking/package-booking-form";
import styles from "@/components/booking/package-booking.module.css";
import { clinic, SITE_URL } from "@/lib/clinic";
import { getPackageBySlug, getPackages } from "@/lib/packages-repository";

/*
 * /packages/[slug]/book: the booking request page for one care package.
 *
 * A request, not a fixed slot: the person says who the care is for, how to
 * reach them and when suits them; the care team calls to confirm the first
 * visit. Submissions go to /api/package-bookings, which stores them through
 * the content API (backend/) or, when that is offline, hands the request to
 * WhatsApp so nothing is lost. Design notes: color.md, 4 Dec 2026 entry.
 *
 * noindex: a form page has no search value and must not compete with the
 * package page it books.
 */

export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getPackages()).map((pkg) => ({ slug: pkg.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pkg = await getPackageBySlug((await params).slug);
  if (!pkg) return {};
  return {
    title: `Book ${pkg.name}`,
    description: `Send a booking request for ${pkg.name} at MyStree, 13th Main Road, Indiranagar. Our care team calls you to confirm your first visit.`,
    alternates: { canonical: `${SITE_URL}/packages/${pkg.slug}/book` },
    robots:
      pkg.slug === MTP_SLUG ? { index: false, follow: false, noarchive: true } : { index: false, follow: true },
  };
}

/** Never listed or cross-linked (Google Ads India abortion policy); reachable only from its own page. */
const MTP_SLUG = "mtp-care";

/** "MyStree Care Journey: Basic" to "Care Journey: Basic" for the H1. */
function shortName(name: string) {
  return name.replace(/^MyStree\s+/i, "");
}

export default async function PackageBookingPage({ params }: Props) {
  const slug = (await params).slug;
  const [pkg, all] = await Promise.all([getPackageBySlug(slug), getPackages()]);
  if (!pkg) notFound();
  const s = styles;

  const others = all.filter((other) => other.slug !== pkg.slug && other.slug !== MTP_SLUG);
  const included = pkg.items.map((item) => item.name.replace(/^0\d\s+/, ""));
  const bookingPackage: BookingPackage = {
    slug: pkg.slug,
    name: pkg.name,
  };

  return (
    <main className={s.page} id="main-content">
      <header className={s.head}>
        <div className={s.headInner}>
          <nav aria-label="Breadcrumb">
            <ol className={s.crumbs}>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href={`/packages/${pkg.slug}`}>{shortName(pkg.name)}</Link>
              </li>
              <li aria-current="page">Book</li>
            </ol>
          </nav>
          <p className={s.eyebrow}>Booking request</p>
          <h1 className={s.title}>
            Book <em>{shortName(pkg.name)}</em>
          </h1>
          <p className={s.lead}>
            A few quick questions, one at a time, about a minute. We then call you to agree the day and time of your
            first visit, so nothing is fixed until you are happy with it.
          </p>
        </div>
      </header>

      <div className={s.layout}>
        <PackageBookingForm pkg={bookingPackage} />

        <aside className={s.aside} aria-label="Your package and what happens next">
          <section className={s.summary} aria-labelledby="summary-name">
            <p className={s.cardEyebrow}>Your package</p>
            <p id="summary-name" className={s.summaryName}>
              {pkg.name}
            </p>
            <p className={s.summaryFor}>{pkg.priceFor}</p>
            <ul className={s.included} aria-label="Included">
              {included.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className={s.summaryLinks}>
              <Link href={`/packages/${pkg.slug}`} className={s.quietLink}>
                Package details
              </Link>
              {others.length ? (
                <details className={s.switcher}>
                  <summary>Choose another package</summary>
                  <ul>
                    {others.map((other) => (
                      <li key={other.slug}>
                        <Link href={`/packages/${other.slug}/book`}>{other.name}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          </section>

          <section className={s.next} aria-labelledby="next-title">
            <h2 id="next-title" className={s.nextTitle}>
              What happens next
            </h2>
            <ol className={s.nextSteps}>
              <li>
                <strong>We call you</strong>
                <span>
                  Within clinic hours, usually the same or next working day, from {clinic.telephoneDisplay}.
                </span>
              </li>
              <li>
                <strong>We agree your first visit</strong>
                <span>A day and time that suits you and the doctor. You can ask anything about the package.</span>
              </li>
              <li>
                <strong>You visit the clinic</strong>
                <span>
                  {clinic.streetAddress}. Bring any earlier reports or scans.
                </span>
              </li>
            </ol>
            <p className={s.nextNote}>
              No payment now. Questions first?{" "}
              <a href={`tel:${clinic.telephone}`} className={s.quietLink}>
                Call {clinic.telephoneDisplay}
              </a>
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
