import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://zytevzgbycghxtmauiat.supabase.co', 
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5dGV2emdieWNnaHh0bWF1aWF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0Mzk4MDgsImV4cCI6MjA4NzAxNTgwOH0.rXYOO4kuRb9fBzNa9noSNup_vHB6w8g4Z8hUol4bsDk'
);

async function checkBuyers() {
  try {
    const { data, error } = await supabase.from('buyers').select('*');
    
    if (error) {
      throw error;
    }
    
    console.log('Buyers in database:', data);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkBuyers();
