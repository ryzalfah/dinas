import "server-only";

import { createClient } from "./server";
import { getVehiclePrices } from "../destination-pricing";
import { predictVisitorsNextWeek } from "../visitor-forecast";

const DESTINATION_COLUMNS =
  "id, slug, name, category, description, address, image_url, image_urls, ticket_price_adult, ticket_price_child, vehicle_prices, contact_phone, contact_email, facebook_url, instagram_url, tiktok_url, opening_hours, facilities, is_active";

export function mapDestinationRecord(record) {
  const category = record.category || "Wisata";
  const facilities = Array.isArray(record.facilities) ? record.facilities : [];
  const images = Array.isArray(record.image_urls) && record.image_urls.length > 0
    ? record.image_urls
    : record.image_url
      ? [record.image_url]
      : [];

  return {
    id: record.id,
    slug: record.slug,
    title: record.name,
    badge: category.toUpperCase(),
    category,
    image: images[0] ?? null,
    images,
    location: record.address,
    description: record.description || "Informasi destinasi ini akan segera diperbarui.",
    price: `Rp ${Number(record.ticket_price_adult).toLocaleString("id-ID")}`,
    ticketPrices: {
      dewasa: record.ticket_price_adult,
      anak: record.ticket_price_child,
      balita: 0,
    },
    vehiclePrices: getVehiclePrices(record.vehicle_prices),
    facilities,
    facilitiesLengkap: [],
    contact: {
      phone: record.contact_phone || "Belum tersedia",
      email: record.contact_email || "Belum tersedia",
      hours: record.opening_hours || "Hubungi pengelola untuk informasi jam operasional.",
    },
    socialLinks: [
      { platform: "facebook", url: record.facebook_url },
      { platform: "instagram", url: record.instagram_url },
      { platform: "tiktok", url: record.tiktok_url },
    ].filter(({ url }) => url),
    rating: null,
    reviews: null,
    weather: [],
  };
}

export async function getActiveDestinations() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("destinations")
    .select(DESTINATION_COLUMNS)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Data destinasi gagal dimuat: ${error.message}`);
  }

  return (data ?? []).map(mapDestinationRecord);
}

export async function getActiveDestinationBySlug(slug) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("destinations")
    .select(DESTINATION_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Data destinasi gagal dimuat: ${error.message}`);
  }

  return data ? mapDestinationRecord(data) : null;
}

export async function getVisitorForecast(destinationId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("visitor_counts")
    .select("visit_date, visitor_count")
    .eq("destination_id", destinationId)
    .order("visit_date", { ascending: true });

  if (error) {
    throw new Error(`Data historis pengunjung gagal dimuat: ${error.message}`);
  }

  return predictVisitorsNextWeek(
    (data ?? []).map((record) => ({
      date: record.visit_date,
      visitor_count: record.visitor_count,
    }))
  );
}
