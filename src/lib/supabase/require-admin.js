import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "./require-user";
import { isAdminRole } from "../user-roles";

export async function requireAdminUser(returnTo = "/dashboard/admin") {
  const user = await requireAuthenticatedUser(returnTo);

  if (!isAdminRole(user.app_metadata?.role)) {
    redirect("/dashboard");
  }

  return user;
}
