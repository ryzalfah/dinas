import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "../../../lib/auth";
import { isAdminRole } from "../../../lib/user-roles";

export const runtime = "nodejs";

const IMAGE_FORMATS = new Set(["jpeg", "png", "webp"]);

function getUploadRoot() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
}

function parseUploadUrl(value) {
  if (typeof value !== "string") return null;
  const match = value.match(/^\/api\/uploads\/(avatars|destinations)\/([A-Za-z0-9_-]+)\/([0-9a-f-]+\.webp)$/i);
  return match ? match.slice(1) : null;
}

async function getCurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk untuk mengunggah foto." }, { status: 401 });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Image upload request parsing failed:", error instanceof Error ? error.message : "Unknown request error.");
    return NextResponse.json(
      { error: "Data unggahan tidak dapat dibaca. Periksa format dan batas ukuran unggahan server." },
      { status: 400 }
    );
  }
  const kind = formData.get("kind");
  const file = formData.get("file");
  if (!["avatar", "destination"].includes(kind) || !(file instanceof File)) {
    return NextResponse.json({ error: "Data unggahan tidak valid." }, { status: 400 });
  }
  if (kind === "destination" && !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Hanya admin yang dapat mengunggah foto destinasi." }, { status: 403 });
  }

  const maxBytes = kind === "avatar" ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size < 1 || file.size > maxBytes) {
    return NextResponse.json(
      { error: `Ukuran foto maksimal ${kind === "avatar" ? "2" : "5"} MB.` },
      { status: 413 }
    );
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return NextResponse.json({ error: "Format foto harus JPEG, PNG, atau WebP." }, { status: 415 });
  }

  let optimized;
  try {
    const source = Buffer.from(await file.arrayBuffer());
    const image = sharp(source, { failOn: "error" });
    const metadata = await image.metadata();
    if (!IMAGE_FORMATS.has(metadata.format)) {
      return NextResponse.json({ error: "Isi file bukan gambar JPEG, PNG, atau WebP yang valid." }, { status: 415 });
    }
    optimized = await image.rotate().webp({ quality: 85 }).toBuffer();
  } catch (error) {
    console.error("Image upload decoding failed:", error instanceof Error ? error.message : "Unknown image error.");
    return NextResponse.json({ error: "Foto tidak dapat dibaca sebagai gambar yang valid." }, { status: 415 });
  }

  const directoryName = kind === "avatar" ? "avatars" : "destinations";
  const fileName = `${randomUUID()}.webp`;
  const root = getUploadRoot();
  const directory = path.join(/*turbopackIgnore: true*/ root, directoryName, user.id);
  const destinationPath = path.join(directory, fileName);

  try {
    await mkdir(directory, { recursive: true });
    await writeFile(destinationPath, optimized, { flag: "wx" });
  } catch (error) {
    console.error("Image upload could not be saved:", error instanceof Error ? error.message : "Unknown filesystem error.");
    return NextResponse.json({ error: "Foto gagal disimpan pada penyimpanan server." }, { status: 500 });
  }

  return NextResponse.json({
    url: `/api/uploads/${directoryName}/${user.id}/${fileName}`,
  });
}

export async function DELETE(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk untuk menghapus foto." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan penghapusan tidak valid." }, { status: 400 });
  }

  const fileParts = parseUploadUrl(body?.url);
  if (!fileParts) {
    return NextResponse.json({ error: "Alamat foto tidak valid." }, { status: 400 });
  }
  const [kind, ownerId, fileName] = fileParts;
  if (ownerId !== user.id && (kind !== "destinations" || !isAdminRole(user.role))) {
    return NextResponse.json({ error: "Tidak memiliki akses untuk menghapus foto ini." }, { status: 403 });
  }

  const filePath = path.resolve(getUploadRoot(), kind, ownerId, fileName);
  const expectedDirectory = path.resolve(getUploadRoot(), kind, ownerId);
  if (path.dirname(filePath) !== expectedDirectory) {
    return NextResponse.json({ error: "Alamat foto tidak valid." }, { status: 400 });
  }

  try {
    await unlink(filePath);
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.error("Uploaded image could not be removed:", error instanceof Error ? error.message : "Unknown filesystem error.");
      return NextResponse.json({ error: "Foto gagal dihapus dari penyimpanan." }, { status: 500 });
    }
  }

  return new Response(null, { status: 204 });
}
