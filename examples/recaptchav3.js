import { chromium } from 'playwright';
import { recaptchav3 } from 'recaptcha-playwright';

async function main() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    // It is best to initialize the solver before navigating to the page
    const solver = new recaptchav3.Solver(page);

    try {
      console.log('Navigating and capturing reCAPTCHA v3 token...');
      await page.goto('https://recaptcha-demo.appspot.com/recaptcha-v3-request-scores.php');

      const token = await solver.solveRecaptcha();
      console.log('Captured reCAPTCHA v3 Token:', token);

      const scoreLocator = page.getByText(/"score":\s*(\d(?:\.\d+)?)/);
      try {
        await scoreLocator.waitFor({ state: 'visible', timeout: 5000 });
        const score = /"score":\s*(\d(?:\.\d+)?)/.exec(await scoreLocator.innerText())?.[1];
        if (score !== undefined) console.log('Detected score:', score);
      } catch (error) {
        if (error.name !== 'TimeoutError') throw error;
      }
    } finally {
      solver.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch(console.error);
