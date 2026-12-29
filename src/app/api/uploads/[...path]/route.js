import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  const { path: segments } = await params;
  if (
    !Array.isArray(segments)
    || segments.length !== 3
    || !["avatars", "destinations"].includes(segments[0])
    || !/^[A-Za-z0-9_-]{1,64}$/.test(segments[1])
    || !/^[0-9a-f-]{36}\.webp$/i.test(segments[2])
  ) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
  }

  const root = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
  const imagePath = path.resolve(/*turbopackIgnore: true*/ root, ...segments);
  if (!imagePath.startsWith(`${root}${path.sep}`)) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
  }

  try {
    const image = await readFile(imagePath);
    return new Response(image, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error?.code === "ENOENT") {
      return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
    }
    console.error("Uploaded image could not be read:", error instanceof Error ? error.message : "Unknown filesystem error.");
    return NextResponse.json({ error: "Foto gagal dimuat." }, { status: 500 });
  }
}
