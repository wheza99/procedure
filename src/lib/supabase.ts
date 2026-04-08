import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

if (!supabaseUrl) {
  console.warn("⚠️  SUPABASE_URL not set — using mock mode");
}

// Admin client (full access)
export const supabase = createClient(
  supabaseUrl || "http://localhost:54321",
  supabaseServiceKey || supabaseAnonKey || "mock-key"
);

// Public client (anon access)
export const supabasePublic = createClient(
  supabaseUrl || "http://localhost:54321",
  supabaseAnonKey || "mock-key"
);

export default supabase;
