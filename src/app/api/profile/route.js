import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "../../../lib/auth";
import { query } from "../../../lib/mysql";

export const runtime = "nodejs";

export async function PUT(request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Sesi login tidak ditemukan. Silakan masuk kembali." }, { status: 401 });
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Data profil tidak valid." }, { status: 400 });
  }

  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const phone = typeof input?.phone === "string" ? input.phone.trim() : "";
  const address = typeof input?.address === "string" ? input.address.trim() : "";
  const city = typeof input?.city === "string" ? input.city.trim() : "";
  const bio = typeof input?.bio === "string" ? input.bio.trim() : "";
  const image = typeof input?.image === "string" ? input.image.trim() : "";

  if (!name || name.length > 80 || phone.length > 20 || address.length > 500 || city.length > 100 || bio.length > 300) {
    return NextResponse.json({ error: "Data profil melebihi batas atau tidak valid." }, { status: 400 });
  }
  if (
    image.length > 1000
    || (image && !image.startsWith("/api/uploads/avatars/") && !/^https:\/\/[^/]+\/.+/.test(image))
  ) {
    return NextResponse.json({ error: "Foto profil tidak valid." }, { status: 400 });
  }

  await query(
    `UPDATE \`user\`
     SET name = ?, phone = ?, address = ?, city = ?, bio = ?, image = ?
     WHERE id = ?`,
    [name, phone || null, address || null, city || null, bio || null, image || null, session.user.id]
  );

  return NextResponse.json({
    profile: { name, phone, address, city, bio, image },
  });
}
