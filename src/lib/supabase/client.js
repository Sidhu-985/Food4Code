import { createBrowserClient } from "@supabase/ssr";

let client;

// One shared browser client so auth state and realtime channels are reused.
export function createClient() {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }
  return client;
}

// Logins happen in server actions, so the in-memory client may still hold an old
// (or no) token. Realtime filters rows through RLS using that token, so hand it the
// current session from the auth cookie before subscribing.
export async function syncRealtimeAuth(supabase) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  await supabase.realtime.setAuth(session?.access_token ?? null);
}
