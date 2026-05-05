const { chromium } = require('playwright');

// ─── Constants ───────────────────────────────────────────────────────────────

const MAX_PAGES = 5;
const MAX_DEPTH = 2;
const PAGE_TIMEOUT_MS = 20000;
const NETWORK_IDLE_TIMEOUT_MS = 3000;
const MAX_NAVIGATION_RETRIES = 2;
const IGNORED_FILE_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.svg',
  '.ico',
  '.bmp',
  '.avif',
  '.zip',
  '.mp4',
  '.mp3',
  '.mov',
  '.webm',
];

// ─── Error Types ─────────────────────────────────────────────────────────────

const ERROR_TYPES = {
  TIMEOUT: 'timeout',
  DNS: 'dns_failure',
  BLOCKED: 'blocked',
  NON_HTML: 'non_html',
  UNKNOWN: 'unknown',
};

// ─── Error Classification ─────────────────────────────────────────────────────

const classifyError = (error) => {
  if (error && error.errorType) {
    return error.errorType;
  }

  const message = (error && error.message) ? error.message.toLowerCase() : '';

  if (message.includes('timeout') || message.includes('timed out')) {
    return ERROR_TYPES.TIMEOUT;
  }

  if (
    message.includes('net::err_name_not_resolved') ||
    message.includes('dns') ||
    message.includes('getaddrinfo') ||
    message.includes('enotfound')
  ) {
    return ERROR_TYPES.DNS;
  }

  if (
    message.includes('403') ||
    message.includes('blocked') ||
    message.includes('captcha') ||
    message.includes('access denied') ||
    message.includes('robot')
  ) {
    return ERROR_TYPES.BLOCKED;
  }

  return ERROR_TYPES.UNKNOWN;
};

const isRecoverableError = (errorType) => [
  ERROR_TYPES.TIMEOUT,
  ERROR_TYPES.UNKNOWN,
].includes(errorType);

// ─── Fallback Page Factory ────────────────────────────────────────────────────

const createFallbackPage = (url, error) => {
  const errorType = error ? classifyError(error) : ERROR_TYPES.UNKNOWN;

  return {
    url,
    html: '',
    title: '',
    meta: '',
    headers: {},
    crawlError: error ? error.message : 'Unable to crawl page.',
    errorType,
  };
};

// ─── URL Helpers ──────────────────────────────────────────────────────────────

const normalizeUrl = (url) => {
  const parsedUrl = new URL(url);
  parsedUrl.hash = '';
  return parsedUrl.toString();
};

const shouldCrawlUrl = (url, origin) => {
  try {
    const parsedUrl = new URL(url);
    const pathname = parsedUrl.pathname.toLowerCase();

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return false;
    }

    if (parsedUrl.origin !== origin) {
      return false;
    }

    return !IGNORED_FILE_EXTENSIONS.some((extension) => pathname.endsWith(extension));
  } catch (_err) {
    return false;
  }
};

// ─── Auto Scroll Helper ───────────────────────────────────────────────────────

const autoScroll = async (page) => {
  await page
    .evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    .catch(() => {});
};

// ─── Page Data Extraction ─────────────────────────────────────────────────────

const extractPageData = async (page, response, url) => {
  // Wait for JS-rendered content to settle after navigation
  await page.waitForTimeout(3000);

  // Scroll to trigger lazy-loaded content
  await autoScroll(page);

  // Wait again after scroll to allow deferred renders to complete
  await page.waitForTimeout(2000);

  // Capture fully rendered HTML
  const html = await page.content();

  console.log('[CRAWLER_DOM_SIZE]', html.length);

  const title = (await page.title()).trim();
  const meta = await page
    .locator('meta[name="description"]')
    .first()
    .getAttribute('content')
    .catch(() => '');
  const headers = response ? response.headers() : {};

  // Reject non-HTML responses (e.g. JSON APIs, PDFs)
  const contentType = (headers['content-type'] || '').toLowerCase();
  if (contentType && !contentType.includes('html')) {
    const nonHtmlError = new Error(`Non-HTML content-type received: ${contentType}`);
    nonHtmlError.errorType = ERROR_TYPES.NON_HTML;
    throw nonHtmlError;
  }

  return {
    url,
    html,
    title,
    meta: meta || '',
    headers,
  };
};

// ─── Internal Link Extraction ─────────────────────────────────────────────────

const extractInternalLinks = async (page, origin) => {
  const hrefs = await page
    .$$eval('a[href]', (anchors) => anchors.map((anchor) => anchor.getAttribute('href') || ''))
    .catch(() => []);

  const uniqueLinks = new Set();

  hrefs.forEach((href) => {
    try {
      const rawHref = href.trim();

      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.toLowerCase().startsWith('mailto:') ||
        rawHref.toLowerCase().startsWith('tel:')
      ) {
        return;
      }

      const parsedUrl = new URL(rawHref, page.url());
      const normalizedLink = normalizeUrl(parsedUrl.toString());

      if (shouldCrawlUrl(normalizedLink, origin)) {
        uniqueLinks.add(normalizedLink);
      }
    } catch (_err) {
      // Ignore malformed hrefs found in the page.
    }
  });

  return Array.from(uniqueLinks);
};

// ─── Navigation With Retry ────────────────────────────────────────────────────

const navigateWithRetry = async (browserPage, url) => {
  let lastError;

  for (let attempt = 0; attempt <= MAX_NAVIGATION_RETRIES; attempt += 1) {
    try {
      const response = await browserPage.goto(url, {
        waitUntil: 'networkidle',
        timeout: PAGE_TIMEOUT_MS,
      });
      return response;
    } catch (error) {
      lastError = error;
      const errorType = classifyError(error);

      console.warn(
        `[CRAWLER_NAV_RETRY] ${url} — attempt ${attempt + 1}/${MAX_NAVIGATION_RETRIES + 1} failed (${errorType}): ${error.message}`,
      );

      // Don't retry unrecoverable errors
      if (!isRecoverableError(errorType)) {
        console.warn(`[CRAWLER_NAV_ABORT] ${url} — error type "${errorType}" is not recoverable, skipping retries.`);
        break;
      }
    }
  }

  throw lastError;
};

// ─── Single Page Crawl ────────────────────────────────────────────────────────

const crawlSinglePage = async (browserPage, url) => {
  try {
    const response = await navigateWithRetry(browserPage, url);

    await browserPage
      .waitForLoadState('networkidle', { timeout: NETWORK_IDLE_TIMEOUT_MS })
      .catch(() => {
        // Network idle is best-effort; proceed regardless.
      });

    return await extractPageData(browserPage, response, browserPage.url());
  } catch (error) {
    const errorType = classifyError(error);
    console.warn(`[CRAWLER_PAGE_SKIPPED] ${url} (${errorType}): ${error.message}`);
    return null;
  }
};

// ─── Main Crawl Orchestrator ──────────────────────────────────────────────────

const crawlSite = async (url) => {
  const startUrl = normalizeUrl(url);
  const origin = new URL(startUrl).origin;

  console.log(`[CRAWLER_START] Beginning crawl for: ${startUrl}`);

  let browser = null;
  let context = null;
  const pages = [];
  const visited = new Set();

  try {
    browser = await chromium.launch({ headless: true });
    context = await browser.newContext({
      userAgent: 'AEMInsightPlatformBot/1.0',
      ignoreHTTPSErrors: true,
    });

    const queue = [{ url: startUrl, depth: 0 }];
    visited.add(startUrl);

    while (queue.length && pages.length < MAX_PAGES) {
      const nextPage = queue.shift();
      const browserPage = await context.newPage();

      try {
        const pageData = await crawlSinglePage(browserPage, nextPage.url);

        if (!pageData) {
          if (nextPage.depth === 0) {
            console.warn(`[CRAWLER_HOMEPAGE_FAILED] Could not crawl homepage: ${startUrl}`);
          }
          continue;
        }

        pages.push(pageData);
        console.log(`[CRAWLER_PAGE_OK] Crawled depth ${nextPage.depth}: ${pageData.url}`);

        if (nextPage.depth >= MAX_DEPTH || pages.length >= MAX_PAGES) {
          continue;
        }

        const internalLinks = await extractInternalLinks(browserPage, origin);

        internalLinks.forEach((link) => {
          if (queue.length + pages.length >= MAX_PAGES) {
            return;
          }

          if (visited.has(link)) {
            return;
          }

          visited.add(link);
          queue.push({
            url: link,
            depth: nextPage.depth + 1,
          });
        });
      } catch (error) {
        console.warn(`[CRAWLER_PAGE_SKIPPED] ${nextPage.url}: ${error.message}`);
      } finally {
        await browserPage.close().catch(() => {});
      }

      if (nextPage.depth === 0 && pages.length === 0) {
        const fallbackPage = createFallbackPage(startUrl);
        pages.push(fallbackPage);

        if (queue.length === 0) {
          break;
        }
      }
    }

    console.log(`[CRAWLER_DONE] Finished crawl. Pages collected: ${pages.length}`);
    return pages.length ? pages : [createFallbackPage(startUrl)];

  } catch (error) {
    const errorType = classifyError(error);
    console.error(`[CRAWLER_FATAL] ${errorType}: ${error.message}`);
    return [createFallbackPage(startUrl, error)];

  } finally {
    // Always clean up browser resources to prevent memory leaks.
    if (context) {
      await context.close().catch(() => {});
    }
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
};

module.exports = { crawlSite, ERROR_TYPES };
