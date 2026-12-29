export const USER_ROLES = {
  user: "user",
  admin: "admin",
  superAdmin: "super_admin",
};

export function isAdminRole(role) {
  return role === USER_ROLES.admin || role === USER_ROLES.superAdmin;
}

export function isSuperAdminRole(role) {
  return role === USER_ROLES.superAdmin;
}
