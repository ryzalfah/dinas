import "server-only";
import { query } from "./mysql";

export async function listUsers() {
  return query(
    "SELECT id, email, role FROM `user` ORDER BY createdAt DESC"
  );
}
