import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "./require-user";
import { isSuperAdminRole } from "./user-roles";

export async function requireSuperAdminUser(returnTo = "/dashboard/admin") {
  const user = await requireAuthenticatedUser(returnTo);

  if (!isSuperAdminRole(user.role)) {
    redirect("/dashboard");
  }

  return user;
}
