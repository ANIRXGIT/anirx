import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder_key';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // Always persist the session so the user stays logged in between app opens
    persistSession: true,
    // Automatically refresh the access token before it expires (never log out silently)
    autoRefreshToken: true,
    // Detect session in URL (needed for OAuth and email magic link callbacks)
    detectSessionInUrl: true,
    // Stable storage key so the token survives app updates
    storageKey: 'svaro-auth-token',
  }
});
