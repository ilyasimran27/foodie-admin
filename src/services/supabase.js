// src/services/supabase.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("Admin Supabase Config:", {
  url: supabaseUrl ? "Set" : "Missing",
  key: supabaseKey ? "Set" : "Missing",
});

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase environment variables in admin portal");
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
  },
});
 