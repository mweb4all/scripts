const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

var extractFacebookPage = function(str) {
    var match = str.match(/facebook\.com\/(.+)/);
    if (!match) return null;
    var page = match[1];
    if (page.indexOf('p/') === 0) {
        page = page.slice(2);
    }
    if (page.indexOf('people/') === 0) {
        page = page.slice(7);
    }
    var nextSlash = page.indexOf('/');
    if (nextSlash !== -1) {
        page = page.slice(0, nextSlash);
    }
    return page;
};

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1500, height: 800 },
    locale: 'en-US',
    timezoneId: 'Europe/London'
  });
  const page = await context.newPage();


  // Helper for human-like random delays
  const humanDelay = async (min = 300, max = 1200) => {
    await page.waitForTimeout(Math.floor(Math.random() * (max - min + 1)) + min);
  };


  // Helper for random page scrolls
  const randomScroll = async () => {
    const scrollY = Math.floor(Math.random() * 400) + 100; // scroll 100-500px
    await page.evaluate(y => window.scrollBy(0, y), scrollY);
    await humanDelay(200, 800);
  };


  // Helper for random mouse movements
  const randomMouseMove = async () => {
    const x = Math.floor(Math.random() * 1280);
    const y = Math.floor(Math.random() * 800);
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 10) + 5 });
    await humanDelay(100, 400);
  };

  const northWestLondon = "https://www.google.com/search?q=north+east+london+hairdressers&sca_esv=2b30a2d6adf9d914&biw=1536&bih=730&tbm=lcl&sxsrf=AE3TifPenL31vqhQ0PwmDxPQEOzLzljvaQ%3A1757934721282&ei=gfTHaJ_-EL3UhbIP_IrXyQw&ved=0ahUKEwjfwuaU0dqPAxU9akEAHXzFNckQ4dUDCAo&uact=5&oq=north+east+london+hairdressers&gs_lp=Eg1nd3Mtd2l6LWxvY2FsIh5ub3J0aCBlYXN0IGxvbmRvbiBoYWlyZHJlc3NlcnMyBBAjGCcyBhAAGBYYHjIIEAAYgAQYogQyCBAAGIAEGKIEMgUQABjvBUi4BFAAWABwAHgAkAEAmAFnoAFnqgEDMC4xuAEDyAEAmAIBoAJsmAMAiAYBkgcDMC4xoAenBLIHAzAuMbgHbMIHAzItMcgHBA&sclient=gws-wiz-local#rlfi=hd:;si:;mv:[[51.593638299999995,0.06122349999999999],[51.5111224,-0.0890536]];tbs:lrf:!1m4!1u3!2m2!3m1!1e1!1m4!1u2!2m2!2m1!1e1!2m1!1e2!2m1!1e3!3sIAE,lf:1,lf_ui:14";
  const hull = "https://www.google.com/search?sca_esv=2b30a2d6adf9d914&tbm=lcl&sxsrf=AE3TifNXD464wQPlRqoZb_947nrdxil64g:1756711726903&q=hull+hairdressers&rflfq=1&num=10&sa=X&ved=2ahUKEwjaxtGThbePAxXnTUEAHRnIAhEQjGp6BAgoEAE&biw=1262&bih=945&dpr=1";

  // Go to Google
  await page.goto(northWestLondon);
  await humanDelay();


  // Accept cookies if prompted (EU region)
  const acceptButton = await page.$('button:has-text("Accept all")');
  if (acceptButton) {
    await acceptButton.click();
    await humanDelay();
  }
  await page.waitForLoadState('domcontentloaded');
  await humanDelay();


  let shouldContinue = true;
  let pageNumber = 1;
  while (shouldContinue) {
    // Randomly scroll the page a few times per loop
    const scrollTimes = Math.floor(Math.random() * 3) + 1; // 1-3 scrolls
    for (let i = 0; i < scrollTimes; i++) {
      await randomScroll();
      await randomMouseMove();
    }


    // Random mouse moves between actions
    const mouseMoves = Math.floor(Math.random() * 3) + 1; // 1-3 moves
    for (let i = 0; i < mouseMoves; i++) {
      await randomMouseMove();
    }


    const parentDivs = await page.$$('div[jscontroller="EfJGEe"]');
    let items = [];
    for (const div of parentDivs) {
      const children = await div.$$('> *');
      items.push(...children);
    }
    for (const item of items) {
      const websiteButton = await item.$('.BSaJxc');
      if (!websiteButton) {
        const altButton = await item.$('.dbg0pd');
        if (altButton) {
          await altButton.click();
          await humanDelay(2000, 3500);
          const elements = await page.$$('.GFNUx');
          for (const el of elements) {
            const href = await el.getAttribute('href');
            if (href && href.toLowerCase().includes('facebook')) {
              console.log(href);
              const filePath = path.resolve(__dirname, 'facebookPages.json');

              // Read existing entries or initialize empty array
              let facebookPages = [];
              if (fs.existsSync(filePath)) {
                try {
                  facebookPages = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                } catch (e) {
                  facebookPages = [];
                }
              }

              // Check if name already exists
              if (!facebookPages.some(page => extractFacebookPage(page.name) === extractFacebookPage(href))) {
                console.log("Adding new page:", href);
                facebookPages.push({ name: href, sent: false });
                fs.writeFileSync(filePath, JSON.stringify(facebookPages, null, 2), 'utf8');
              }
              break;
            }
          }
        }
      }
      await humanDelay();
      await randomMouseMove();
    }


    const pageLinks = await page.$$('a');
    let found = false;
    pageNumber++;
    for (const link of pageLinks) {
      const linkText = await link.textContent();
      if (linkText && linkText.trim() === pageNumber.toString()) {
      await link.click();
      await humanDelay(1500, 2500);
      await randomMouseMove();
     
      found = true;
      break;
      }
    }
    if (!found) {
      shouldContinue = false;
    }
    await humanDelay();
    await randomMouseMove();
  }
 
  // Optional: wait to observe result
  await page.waitForTimeout(5 * 60 * 1000); // Wait for 5 minutes


  await browser.close();
})();