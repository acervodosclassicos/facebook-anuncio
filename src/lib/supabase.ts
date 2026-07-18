import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// We export a function so it fails gracefully if env vars are missing, rather than crashing on module load.
export function getSupabase() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase URL or Anon Key is missing. Using dummy client for UI preview.');
    // Return a dummy client that doesn't crash but won't work
    return createClient('https://dummy.supabase.co', 'dummy-key');
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}

export const supabase = getSupabase();
