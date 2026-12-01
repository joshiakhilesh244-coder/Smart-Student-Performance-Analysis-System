import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isPlaceholderUrl =
  !supabaseUrl ||
  supabaseUrl.includes('your-project-ref') ||
  !supabaseUrl.startsWith('http');

const isPlaceholderKey =
  !supabaseAnonKey ||
  supabaseAnonKey.includes('your-supabase-anon-public-key') ||
  supabaseAnonKey.includes('PASTE_MY_PUBLISHABLE_KEY_HERE') ||
  supabaseAnonKey.startsWith('PASTE_');

export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

export const supabaseConfigError = !isSupabaseConfigured
  ? 'Supabase publishable key is missing or still set to a placeholder. Open .env in the project root and replace PASTE_MY_PUBLISHABLE_KEY_HERE with your Supabase publishable/anon key (never use the secret or service_role key).'
  : null;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
