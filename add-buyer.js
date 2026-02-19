import { supabase } from './src/supabase.js';

async function addTestBuyer() {
  try {
    console.log('Adding test buyer...');
    
    const { data, error } = await supabase
      .from('buyers')
      .insert([
        {
          name: 'Test Buyer ' + new Date().toLocaleTimeString(),
          cards: []
        }
      ])
      .select();
    
    if (error) {
      console.error('Error adding buyer:', error);
      return;
    }
    
    console.log('Buyer added successfully:', data);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

addTestBuyer().then(() => {
  console.log('Done');
  process.exit();
});
