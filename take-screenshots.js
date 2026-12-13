const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function takeScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  // Go to the game
  await page.goto('http://localhost:5555', { waitUntil: 'networkidle' });

  // Wait for the game to load and render
  await page.waitForSelector('#game', { timeout: 10000 });
  await page.waitForTimeout(3000); // Let the game render a few frames

  // Ensure screenshots directory exists
  if (!fs.existsSync('screenshots')) {
    fs.mkdirSync('screenshots', { recursive: true });
  }

  // Take cover screenshot (title/start screen)
  await page.screenshot({ path: 'screenshots/01-cover.png', fullPage: false });
  console.log('Cover screenshot taken');

  // Simulate game start - press Space
  await page.keyboard.press('Space');
  await page.waitForTimeout(3000);

  // Take gameplay screenshot - wait for a fish to bite
  await page.screenshot({ path: 'screenshots/02-gameplay.png', fullPage: false });
  console.log('Gameplay screenshot taken');

  // Wait a bit more for some action
  await page.waitForTimeout(5000);

  // Take another gameplay screenshot (different moment)
  await page.screenshot({ path: 'screenshots/03-action.png', fullPage: false });
  console.log('Action screenshot taken');

  // Take end screen screenshot (with a catch)
  await page.keyboard.press('Space'); // Try to catch something
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'screenshots/04-end.png', fullPage: false });
  console.log('End screenshot taken');

  await browser.close();
  console.log('All screenshots taken!');
}

takeScreenshots().catch(console.error);