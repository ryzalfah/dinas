import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "./auth";

export async function requireAuthenticatedUser(returnTo) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    const loginUrl = new URLSearchParams({ returnTo });
    redirect(`/auth?${loginUrl.toString()}`);
  }

  return session.user;
}
