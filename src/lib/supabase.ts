import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

// Server-only, service-role client. Every table has RLS enabled with no
// policies (default-deny) — this client bypasses RLS entirely, so it must
// never be imported into client components or exposed to the browser. There
// is no Supabase Auth in this app (see src/lib/session.ts for the manager's
// password-gate session), so there's no anon-key client at all.
export function createServiceClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) throw new Error("SUPABASE_URL env var is not set");
  if (!serviceRoleKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY env var is not set");

  return createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
