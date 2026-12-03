/**
 * Auth utilities for server-side authentication checks.
 *
 * Use requireAuth() at the start of any admin server action
 * to verify the caller is authenticated independently of proxy/middleware.
 */

import { createClient } from "./server";

export class AuthError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * Verify the current user is authenticated *and* on the admin allowlist.
 * Throws AuthError if either check fails.
 *
 * Usage in server actions:
 * ```ts
 * const user = await requireAuth();
 * // proceed with mutation
 * ```
 */
export async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AuthError();
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || isAdmin !== true) {
    throw new AuthError("This account is not an admin.");
  }

  return user;
}
