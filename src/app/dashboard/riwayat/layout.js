import { requireAuthenticatedUser } from "../../../lib/supabase/require-user";

export const dynamic = "force-dynamic";

export default async function TicketHistoryLayout({ children }) {
  await requireAuthenticatedUser("/dashboard/riwayat");
  return children;
}
