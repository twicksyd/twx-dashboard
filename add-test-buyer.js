// Run this in the browser console to add a test buyer
async function addTestBuyer() {
  try {
    console.log('Adding test buyer...');
    
    const { data, error } = await window.supabase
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
    
    // Refresh the page to see the new buyer
    window.location.reload();
  } catch (error) {
    console.error('Error:', error);
  }
}

addTestBuyer();
