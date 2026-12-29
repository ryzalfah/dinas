import DestinationCatalog from "./catalog-client";
import { getActiveDestinations } from "../../lib/supabase/destinations";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let destinations = [];
  let loadError = null;

  try {
    destinations = await getActiveDestinations();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Data destinasi gagal dimuat.";
  }

  return <DestinationCatalog destinations={destinations} loadError={loadError} />;
}
