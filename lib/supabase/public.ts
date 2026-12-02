import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-free Supabase client for public, read-only content.
 *
 * The SSR client in `server.ts` uses `cookies()`, which opts a route out of
 * static generation. Public pages only read anon-visible rows, so they use
 * this stateless client instead and stay eligible for SSG. Admin reads keep
 * using the cookie-based server client.
 */
let publicClient: ReturnType<typeof createClient> | null = null;

export function createPublicClient(): ReturnType<typeof createClient> {
  if (!publicClient) {
    publicClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
  }
  return publicClient;
}
