import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

const USERS_PER_PAGE = 1000;

export function isSupabaseAdminConfigured() {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error(
      "Pengelolaan role memerlukan SUPABASE_SERVICE_ROLE_KEY di .env.local. Gunakan service_role key dari Supabase dan jangan gunakan awalan NEXT_PUBLIC_."
    );
  }

  const { url } = getSupabaseConfig();
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function listSupabaseUsers() {
  const supabase = createSupabaseAdminClient();
  const users = [];
  let page = 1;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: USERS_PER_PAGE,
    });

    if (error) {
      throw new Error(`Daftar akun gagal dimuat: ${error.message}`);
    }

    users.push(...data.users);
    if (data.users.length < USERS_PER_PAGE) break;
    page += 1;
  }

  return users;
}
