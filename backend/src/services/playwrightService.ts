import { chromium } from 'playwright';

export interface PlaywrightResult {
  screenshotBase64: string;
  domSnapshot: string;
}

export async function capturePageData(url: string, timeoutMs = 30000): Promise<PlaywrightResult> {
  // In environments where Chromium is not available, return empty data
  // The AI will still analyze the URL via code-only mode
  const isChromiumAvailable = await checkChromiumAvailable();
  if (!isChromiumAvailable) {
    console.warn('[Playwright] Chromium not available, falling back to fetch-based DOM extraction');
    return fetchDomFallback(url, timeoutMs);
  }

  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--single-process',
    ],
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

async function checkChromiumAvailable(): Promise<boolean> {
  try {
    const browser = await chromium.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      headless: true,
    });
    await browser.close();
    return true;
  } catch {
    return false;
  }
}

async function fetchDomFallback(url: string, timeoutMs: number): Promise<PlaywrightResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AccessibilityChecker/1.0)',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    return {
      screenshotBase64: '',
      domSnapshot: html,
    };
  } finally {
    clearTimeout(timer);
  }
}
