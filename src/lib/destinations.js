import "server-only";

import { query } from "./mysql";
import { getVehiclePrices } from "./destination-pricing";
import { predictVisitorsNextWeek } from "./visitor-forecast";

const DESTINATION_COLUMNS =
  "id, slug, name, category, description, address, image_url, image_urls, ticket_price_adult, ticket_price_child, vehicle_prices, contact_phone, contact_email, facebook_url, instagram_url, tiktok_url, opening_hours, facilities, is_active";

export function mapDestinationRecord(record) {
  const imageUrls = parseJson(record.image_urls, []);
  const vehiclePrices = parseJson(record.vehicle_prices, []);
  const facilities = parseJson(record.facilities, []);
  const category = record.category || "Wisata";
  const images = Array.isArray(imageUrls) && imageUrls.length > 0
    ? imageUrls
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
    vehiclePrices: getVehiclePrices(vehiclePrices),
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

function parseJson(value, fallback) {
  if (typeof value !== "string") return value ?? fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function getActiveDestinations() {
  const records = await query(
    `SELECT ${DESTINATION_COLUMNS}
     FROM destinations
     WHERE is_active = TRUE
     ORDER BY name ASC`
  );
  return records.map(mapDestinationRecord);
}

export async function getActiveDestinationBySlug(slug) {
  const records = await query(
    `SELECT ${DESTINATION_COLUMNS}
     FROM destinations
     WHERE slug = ? AND is_active = TRUE
     LIMIT 1`,
    [slug]
  );
  return records[0] ? mapDestinationRecord(records[0]) : null;
}

export async function getVisitorForecast(destinationId) {
  const records = await query(
    `SELECT DATE_FORMAT(visit_date, '%Y-%m-%d') AS visit_date, visitor_count
     FROM visitor_counts
     WHERE destination_id = ?
     ORDER BY visit_date ASC`,
    [destinationId]
  );

  return predictVisitorsNextWeek(
    records.map((record) => ({
      date: record.visit_date,
      visitor_count: record.visitor_count,
    }))
  );
}
