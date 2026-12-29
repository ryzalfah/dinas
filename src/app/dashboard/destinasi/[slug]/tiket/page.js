import TicketBookingClientPage from "./booking-client";
import { requireAuthenticatedUser } from "../../../../../lib/supabase/require-user";
import { getActiveDestinationBySlug } from "../../../../../lib/supabase/destinations";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function TicketBookingPage({ params }) {
  const { slug } = await params;
  const user = await requireAuthenticatedUser(`/dashboard/destinasi/${slug}/tiket`);
  const destination = await getActiveDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  return <TicketBookingClientPage destination={destination} email={user.email ?? ""} />;
}
