import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { readSession } from "@/lib/session";

// Secure check — verifies the session close to the data/render it protects.
// Cached per render pass so calling it from a layout and a page in the same
// request doesn't re-verify twice.
export const verifySession = cache(async () => {
  const session = await readSession();
  if (!session) {
    redirect("/login");
  }
  return session;
});
