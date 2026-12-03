import { bookingUrlFor, getBookingDoctors } from "@/lib/booking";
import type { ServiceConcerns as ServiceConcernsData } from "@/lib/service-concerns";

import { ServiceConcernsView, type ResolvedDoctor } from "./service-concerns-view";

/*
 * ServiceConcerns (server): resolves the clinician behind each concern group
 * from the live booking system (GET my-stree.com/api/doctors, cached five
 * minutes by lib/booking), then renders the interactive view.
 *
 * Each group's "Book appointment" goes straight to that clinician's page in
 * the booking system (my-stree.com/booking/appointment/{id}). If the booking
 * system is unreachable, the link is the same (it is built from the id) and
 * the name and role come from lib/service-concerns, without a photo.
 */
export async function ServiceConcerns({
  data,
  headingId,
}: {
  data: ServiceConcernsData;
  headingId?: string;
}) {
  const roster = await getBookingDoctors();

  const doctors: Record<string, ResolvedDoctor> = {};
  for (const group of data.groups) {
    const live = roster.find((doctor) => doctor.id === group.doctor.bookingId);
    doctors[group.id] = {
      name: live?.name ?? group.doctor.name,
      role: group.doctor.role,
      imageUrl: live?.imageUrl ?? null,
      bookingUrl: live?.bookingUrl ?? bookingUrlFor(group.doctor.bookingId),
    };
  }

  return <ServiceConcernsView data={data} doctors={doctors} headingId={headingId} />;
}
