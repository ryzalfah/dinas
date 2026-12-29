import { redirect } from "next/navigation";
import { createClient } from "./server";

export async function requireAuthenticatedUser(returnTo) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(`Tidak dapat memverifikasi sesi Supabase: ${error.message}`);
  }

  if (!user) {
    const loginUrl = new URLSearchParams({ returnTo });
    redirect(`/auth?${loginUrl.toString()}`);
  }

  return user;
}
