import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

function getSafeReturnTo(value) {
  return value?.startsWith("/dashboard/") && !value.startsWith("//")
    ? value
    : "/dashboard";
}

export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const returnTo = getSafeReturnTo(requestUrl.searchParams.get("returnTo"));

  if (requestUrl.searchParams.has("error")) {
    const loginUrl = new URL("/auth", requestUrl.origin);
    loginUrl.searchParams.set("error", "google_auth_failed");
    loginUrl.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(loginUrl);
  }

  if (!code) {
    const loginUrl = new URL("/auth", requestUrl.origin);
    loginUrl.searchParams.set("error", "google_auth_failed");
    loginUrl.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.json(
      { error: "Gagal memverifikasi autentikasi Supabase.", details: error.message },
      { status: 400 }
    );
  }

  return NextResponse.redirect(
    new URL(returnTo, requestUrl.origin)
  );
}
