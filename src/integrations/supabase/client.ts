import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://iecczpuwbxwhysgwwngd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImllY2N6cHV3Ynh3aHlzZ3d3bmdkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM4OTAyMTEsImV4cCI6MjA1OTQ2NjIxMX0.WHUHOXz6avIUYJ82cN-pXuItslX9wcoQrZsipaLBq6k";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: window.localStorage,
    storageKey: 'saee-auth-session',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});
