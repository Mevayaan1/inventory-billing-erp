import { createClient } from '@supabase/supabase-js';

// const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabaseUrl = "https://fzmwhqzwicikxpgxdakn.supabase.co"
const supabaseKey = "sb_publishable_d3FbQAIg2KtroAIk4r_JYw_8KOc4vnL"

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase environment variables are missing');
}

export const supabase = createClient(supabaseUrl, supabaseKey);
