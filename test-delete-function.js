import { supabase } from './src/supabase.js';

async function testDeleteBuyer() {
  try {
    console.log('=== Testing delete buyer function ===');
    
    // Get all buyers
    const { data: buyers, error: fetchError } = await supabase
      .from('buyers')
      .select('*');
    
    if (fetchError) {
      throw new Error('Failed to fetch buyers: ' + fetchError.message);
    }
    
    console.log('Current buyers:', buyers.length);
    
    if (buyers.length === 0) {
      console.log('No buyers to delete');
      return;
    }
    
    // Delete the first buyer
    const buyerToDelete = buyers[0];
    console.log(`Deleting buyer: ${buyerToDelete.name} (${buyerToDelete.id})`);
    
    const { error: deleteError } = await supabase
      .from('buyers')
      .delete()
      .eq('id', buyerToDelete.id);
    
    if (deleteError) {
      throw new Error('Failed to delete buyer: ' + deleteError.message);
    }
    
    console.log('Buyer deleted successfully');
    
    // Verify deletion
    const { data: remainingBuyers } = await supabase
      .from('buyers')
      .select('*');
    
    console.log('Remaining buyers:', remainingBuyers.length);
    
    if (remainingBuyers.length === buyers.length - 1) {
      console.log('✓ Delete buyer functionality works!');
    } else {
      console.log('✗ Deletion failed - buyer count did not decrease');
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

testDeleteBuyer();
