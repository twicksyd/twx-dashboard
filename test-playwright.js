
import { chromium } from 'playwright';

(async () => {
  try {
    const browser = await chromium.launch({ 
      headless: false, 
      args: ['--window-size=1200,800'] 
    });
    const page = await browser.newPage();
    
    await page.goto('http://localhost:5173');
    
    console.log('=== Testing Delete Buyer Functionality ===');
    
    // Wait for intro animation to finish
    console.log('Waiting for page to load...');
    await page.waitForTimeout(4000);
    
    // Wait for dashboard to be visible
    await page.waitForSelector('h1:has-text("DASHBOARD")', { timeout: 10000 });
    console.log('Dashboard loaded');
    
    // Get initial number of buyers
    const initialBuyers = await page.$$eval('.font-bold', elements => 
      elements.map(el => el.textContent.trim()).filter(text => text && text !== 'TWX')
    );
    console.log('Initial buyers:', initialBuyers);
    
    if (initialBuyers.length > 0) {
      // Try to click on a buyer first
      const buyerElements = await page.$$('.font-bold');
      if (buyerElements.length > 1) {
        await buyerElements[1].click();
        await page.waitForTimeout(2000);
      }
      
      // Find and click delete button
      console.log('Looking for delete button...');
      const deleteButtons = await page.$$('button');
      console.log('Found', deleteButtons.length, 'buttons');
      
      // Try to find delete button by text or class
      for (let i = 0; i < deleteButtons.length; i++) {
        const text = await deleteButtons[i].textContent();
        const className = await deleteButtons[i].getAttribute('class');
        console.log(`Button ${i}: text="${text}", class="${className}"`);
        
        if (text.toLowerCase().includes('delete') || className?.includes('red')) {
          console.log('Found possible delete button');
          await deleteButtons[i].click();
          await page.waitForTimeout(2000);
          break;
        }
      }
      
      // Check if number of buyers decreased
      const finalBuyers = await page.$$eval('.font-bold', elements => 
        elements.map(el => el.textContent.trim()).filter(text => text && text !== 'TWX')
      );
      console.log('Final buyers:', finalBuyers);
      
      if (finalBuyers.length < initialBuyers.length) {
        console.log('✓ Delete buyer functionality works!');
      } else {
        console.log('⚠️ Buyer count did not decrease');
      }
    } else {
      console.log('⚠️ No buyers to test deletion on');
    }
    
    console.log('=== Testing Complete ===');
    
    await page.waitForTimeout(3000);
    await browser.close();
    
  } catch (error) {
    console.error('Error during test:', error);
    if (typeof browser !== 'undefined') {
      await browser.close();
    }
    process.exit(1);
  }
})();
