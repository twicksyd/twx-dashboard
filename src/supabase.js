import { createClient } from '@supabase/supabase-js';

// Replace these values with your Supabase project credentials
// You can find these in your Supabase dashboard under Settings > API
const supabaseUrl = 'https://zytevzgbycghxtmauiat.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5dGV2emdieWNnaHh0bWF1aWF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0Mzk4MDgsImV4cCI6MjA4NzAxNTgwOH0.rXYOO4kuRb9fBzNa9noSNup_vHB6w8g4Z8hUol4bsDk';

export const supabase = createClient(supabaseUrl, supabaseKey);
