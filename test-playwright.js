
import { chromium } from 'playwright';

(async () => {
  try {
    const browser = await chromium.launch({ 
      headless: false, 
      args: ['--window-size=1200,800'] 
    });
    const page = await browser.newPage();
    
    await page.goto('http://localhost:5175');
    await page.waitForTimeout(3000);
    
    // Find and click on first buyer
    const buyers = await page.$$('.font-bold');
    if (buyers.length > 1) {
      await buyers[1].click();
    } else {
      await page.fill('input[placeholder="NEW BUYER"]', 'Test Buyer');
      const buttons = await page.$$('button');
      for (let btn of buttons) {
        const text = await btn.textContent();
        if (text && text.toLowerCase().includes('add buyer')) {
          await btn.click();
          break;
        }
      }
      await page.waitForTimeout(2000);
      const newBuyers = await page.$$('.font-bold');
      if (newBuyers.length > 1) {
        await newBuyers[1].click();
      }
    }
    
    await page.waitForTimeout(2000);
    
    await page.click('#price-input');
    await page.waitForTimeout(500);
    await page.type('#price-input', '100');
    
    await page.waitForTimeout(1000);
    
    const priceValue = await page.inputValue('#price-input');
    console.log('Price value:', priceValue);
    
    const isAddCardEnabled = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const addCardButton = buttons.find(btn => 
        btn.textContent.toLowerCase().includes('add card')
      );
      return addCardButton && !addCardButton.disabled;
    });
    
    console.log('Add Card button enabled:', isAddCardEnabled);
    
    await page.waitForTimeout(5000);
    await browser.close();
    
  } catch (error) {
    console.error(error);
    if (typeof browser !== 'undefined') {
      await browser.close();
    }
    process.exit(1);
  }
})();
