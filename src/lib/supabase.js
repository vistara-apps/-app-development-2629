import { createClient } from '@supabase/supabase-js'

// For demo purposes, using mock config
const supabaseUrl = 'https://your-project.supabase.co'
const supabaseKey = 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseKey)