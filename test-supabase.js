import { supabase } from './src/supabase.js';

async function testSupabase() {
  console.log('Testing Supabase connection...');
  
  try {
    // Test connection
    const { data: buyers, error: fetchError } = await supabase
      .from('buyers')
      .select('*');
    
    if (fetchError) {
      console.error('Error fetching buyers:', fetchError);
      return;
    }
    
    console.log('Buyers:', buyers);
    
    if (buyers.length > 0) {
      console.log('\nAttempting to delete buyer with id:', buyers[0].id);
      
      const { error: deleteError } = await supabase
        .from('buyers')
        .delete()
        .eq('id', buyers[0].id);
        
      if (deleteError) {
        console.error('Error deleting buyer:', deleteError);
      } else {
        console.log('Buyer deleted successfully!');
        
        // Verify deletion
        const { data: remainingBuyers } = await supabase
          .from('buyers')
          .select('*');
          
        console.log('Remaining buyers count:', remainingBuyers.length);
      }
    } else {
      console.log('\nNo buyers to delete');
    }
    
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

testSupabase();
