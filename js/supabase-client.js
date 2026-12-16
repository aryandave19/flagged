// Connects to Supabase. The publishable key is meant to be public:
// Row Level Security in the database decides what each user can see.
// Never put a "secret" or "service_role" key in this project's frontend.

const SUPABASE_URL = "https://gyuyybrbqtprtmtetagl.supabase.co";
const SUPABASE_KEY = "sb_publishable_-rjCOUgR6FzRFpuLMTn-0g_10fdMFaa";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Returns the logged-in user, or null for a visitor.
async function getUser() {
  const { data } = await db.auth.getSession();
  return data.session ? data.session.user : null;
}
