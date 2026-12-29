import { notFound } from "next/navigation";
import DestinationDetailPage from "./detail-client";
import {
  getActiveDestinationBySlug,
  getVisitorForecast,
} from "../../../../lib/supabase/destinations";

export const dynamic = "force-dynamic";

export default async function DestinationPage({ params }) {
  const { slug } = await params;
  const destination = await getActiveDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  let forecastResult;
  try {
    forecastResult = await getVisitorForecast(destination.id);
  } catch (error) {
    forecastResult = {
      predictions: [],
      message: error instanceof Error ? error.message : "Prediksi pengunjung gagal dihitung.",
    };
  }

  return <DestinationDetailPage destination={destination} forecastResult={forecastResult} />;
}
