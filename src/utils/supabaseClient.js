import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabaseInstance = null;

if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('YOUR_SUPABASE') && !supabaseAnonKey.includes('YOUR_SUPABASE')) {
  try {
    // Memastikan URL valid sebelum inisialisasi untuk mencegah crash total
    new URL(supabaseUrl);
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.error('Gagal menginisialisasi Supabase client (URL tidak valid):', err);
  }
} else {
  console.warn(
    'Kredensial Supabase kosong atau masih placeholder. Menggunakan mode demo/lokal.'
  );
}

export const supabase = supabaseInstance;
