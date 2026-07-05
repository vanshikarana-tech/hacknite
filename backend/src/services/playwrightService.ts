import { chromium } from 'playwright';

export interface PlaywrightResult {
  screenshotBase64: string;
  domSnapshot: string;
}

export async function capturePageData(url: string, timeoutMs = 30000): Promise<PlaywrightResult> {
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    headless: true,
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      userAgent: 'Mozilla/5.0 (compatible; AccessibilityChecker/1.0)',
    });

    const page = await context.newPage();

    await Promise.race([
      page.goto(url, { waitUntil: 'networkidle', timeout: timeoutMs }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Page load timeout after 30 seconds')), timeoutMs)
      ),
    ]);

    // Scroll to trigger lazy loading
    await page.evaluate(() => {
      return new Promise<void>((resolve) => {
        let totalHeight = 0;
        const distance = 300;
        const timer = setInterval(() => {
          window.scrollBy(0, distance);
          totalHeight += distance;
          if (totalHeight >= document.body.scrollHeight) {
            clearInterval(timer);
            window.scrollTo(0, 0);
            resolve();
          }
        }, 100);
      });
    });

    const screenshotBuffer = await page.screenshot({ fullPage: true, type: 'png' });
    const screenshotBase64 = screenshotBuffer.toString('base64');

    const domSnapshot = await page.evaluate(() => document.documentElement.outerHTML);

    await context.close();
    return { screenshotBase64, domSnapshot };
  } finally {
    await browser.close();
  }
}
