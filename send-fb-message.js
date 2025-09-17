const { chromium } = require('playwright');

  const humanDelay = async (page, min = 300, max = 1200) => {
    await page.waitForTimeout(Math.floor(Math.random() * (max - min + 1)) + min);
  };


  // Helper for random page scrolls
  const randomScroll = async (page) => {
    const scrollY = Math.floor(Math.random() * 400) + 100; // scroll 100-500px
    await page.evaluate(y => window.scrollBy(0, y), scrollY);
    await humanDelay(page, 200, 800);
  };


  // Helper for random mouse movements
  const randomMouseMove = async (page) => {
    const x = Math.floor(Math.random() * 1280);
    const y = Math.floor(Math.random() * 800);
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 10) + 5 });
    await humanDelay(page, 100, 400);
  };

(async () => {
  const browser = await chromium.launch({ headless: false });
  // Try to load storage state for Facebook login
  const fs = require('fs');
  let context;
  const storagePath = 'fb-auth.json';
  if (fs.existsSync(storagePath)) {
    context = await browser.newContext({ storageState: storagePath });
    console.log('Loaded Facebook auth state from file.');
  } else {
    context = await browser.newContext();
  }
  const page = await context.newPage();


  // Facebook credentials
  const fbEmail = '07892707520';
  const fbPassword = '!#Ue[JrudQR5Xf.';


  // List of Facebook page URLs
  const fbPages = [
    'https://www.facebook.com/Harlandshairandbeauty/?locale=en_GB',
    'https://www.facebook.com/p/Elegance-100063965173651/?locale=en_GB',
  ];


  // Only login if storage state does not exist
  if (!fs.existsSync(storagePath)) {
    await page.goto('https://www.facebook.com/login');

    // Decline optional cookies if prompted
    const declineBtn = await page.$('text="Decline optional cookies"');
    if (declineBtn) {
      await declineBtn.click();
      await page.waitForTimeout(1000);
    }

    await page.fill('input[name="email"]', fbEmail);
    await page.fill('input[name="pass"]', fbPassword);
    await page.click('#loginbutton');
    await page.waitForNavigation({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(120000);

    // Save storage state after login
    await context.storageState({ path: storagePath });
    console.log('Facebook login complete. Auth state saved.');
  } else {
    // Already logged in, go to Facebook home
    await page.goto('https://www.facebook.com/');
    await humanDelay(page);
    await randomMouseMove(page);
    await randomScroll(page);
    await page.waitForTimeout(2000);

      // Visit each page and send a message
    for (const url of fbPages) {
        await page.goto(url);
        await humanDelay(page);
        await randomMouseMove(page);
        await randomScroll(page);
        const messageSpan = await page.$('span:text("Message")');
        if (messageSpan) {
            await messageSpan.click();
            await page.waitForTimeout(2000);
        } else {
            console.log(`Message span not found on: ${url}`);
        }
        await humanDelay(page);
        await randomMouseMove(page);
        await randomScroll(page);
        const input = await page.$('.xzsf02u.x1a2a7pz.x1n2onr6.x14wi4xw.x1iyjqo2.x19gmnou.xisnujt.xeuugli.x1odjw0f');
        if (input) {
            await input.type('hello');
            // await input.press('Enter');
            await page.waitForTimeout(1000);
        } else {
            console.log(`Input with class 'xzsf02u' not found on: ${url}`);
        }
        await page.waitForTimeout(2000);
    }
  }



//     //Click "Message" button if available
//     const messageBtn = await page.$('text="Message"');
//     if (messageBtn) {
//       await messageBtn.click();
//       await page.waitForTimeout(2000);


//       // Type and send message
//       await page.fill('div[aria-label="Message"]', 'Hello from Playwright!');
//       await page.keyboard.press('Enter');
//       await page.waitForTimeout(1500);
//     } else {
//       console.log(`Message button not found on: ${url}`);
//     }
//   }


//  await browser.close();
})();
