// Cliente Supabase com timeout HTTP de 10 segundos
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
  },
  global: {
    fetch: (url, options = {}) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
      
      return fetch(url, {
        ...options,
        signal: controller.signal
      }).finally(() => clearTimeout(timeoutId));
    }
  }
});
