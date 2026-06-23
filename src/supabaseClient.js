import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ymeivrzhwcpgphrsmxcq.supabase.co' 
const supabaseAnonKey = 'sb_publishable_IkGHFAxEUZ8rQGX-2r_j5w_x1Skktc_' 

export const supabase = createClient(supabaseUrl, supabaseAnonKey)