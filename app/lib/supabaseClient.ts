import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;"https://qbcmanpuxbyzcljnttvf.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFiY21hbnB1eGJ5emNsam50dHZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI3NzE4MTYsImV4cCI6MjA3ODM0NzgxNn0.-GI_ewx8rTWooGMUK3Z-TQ-dwTFM4zf6BwIr7Z2khd8"

export const supabase = createClient(supabaseUrl, supabaseAnonKey);