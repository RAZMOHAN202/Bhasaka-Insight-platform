const { crawlSite, ERROR_TYPES } = require('../services/crawler');
const { detectAEM } = require('../services/aemDetector');
const { analyzePages } = require('../services/analyzer');
const { calculateScores } = require('../services/scoring');
const { generateOpportunities } = require('../services/opportunityEngine');
const { buildReport } = require('../services/reportBuilder');
const { saveReport } = require('../services/report.service');
const { buildReportWorkbook } = require('../services/excelExporter');

// ─── URL Validation ───────────────────────────────────────────────────────────

const isValidHttpUrl = (value) => {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch (_err) {
    return false;
  }
};

const normalizeInputUrl = (value) => {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const trimmedUrl = value.trim();
  return isValidHttpUrl(trimmedUrl) ? trimmedUrl : null;
};

const ensureValidPages = (pages, requestedUrl) => {
  if (!Array.isArray(pages) || pages.length === 0) {
    console.warn('[PIPELINE] Crawler returned no pages; using requested URL fallback page.');
    return [{ url: requestedUrl, html: '', headers: {} }];
  }

  const validPages = pages
    .filter((page) => page && typeof page.url === 'string')
    .map((page) => ({
      ...page,
      html: typeof page.html === 'string' ? page.html : '',
      headers: page.headers || {},
    }));

  if (validPages.length === 0) {
    console.warn('[PIPELINE] Crawler returned pages without URLs; using requested URL fallback page.');
    return [{ url: requestedUrl, html: '', headers: {} }];
  }

  return validPages;
};

// ─── Empty / Fallback Payloads ────────────────────────────────────────────────

const EMPTY_REPORT_DATA = {
  summary: {
    overallScore: 100,
    seoScore: 100,
    performanceScore: 100,
    securityScore: 100,
  },
  topIssues: [],
  detailedIssues: {
    SEO: [],
    Performance: [],
    Security: [],
  },
  seoScore: 100,
  performanceScore: 100,
  securityScore: 100,
  overallScore: 100,
  aemScore: 0,
  breakdown: {
    SEO: { score: 100, issuesCount: 0 },
    Security: { score: 100, issuesCount: 0 },
    Performance: { score: 100, issuesCount: 0 },
  },
  issues: [],
  opportunities: [],
};

// ─── Response Helpers ─────────────────────────────────────────────────────────

const successResponse = (data) => ({
  success: true,
  data,
});

const errorResponse = (message, type = 'unknown') => ({
  success: false,
  error: { message, type },
  // Include empty report structure so clients never get an unexpected shape.
  data: EMPTY_REPORT_DATA,
});

// ─── Error Type → Human-Readable Message ─────────────────────────────────────

const errorMessageForType = (errorType) => {
  switch (errorType) {
    case ERROR_TYPES.TIMEOUT:
      return 'The site took too long to respond. Please try again or check the URL.';
    case ERROR_TYPES.DNS:
      return 'The URL could not be resolved. Please check the domain name and try again.';
    case ERROR_TYPES.BLOCKED:
      return 'Access to this site was blocked. The site may be restricting automated access.';
    case ERROR_TYPES.NON_HTML:
      return 'The URL does not point to an HTML page and cannot be analyzed.';
    default:
      return 'Analysis completed with limited data due to an unexpected error.';
  }
};

// ─── Determine Error Type from Crawl Results ──────────────────────────────────

/**
 * If all crawled pages have crawl errors (fallback pages), extract the
 * error type from the first page so we can return a meaningful error response.
 */
const detectCrawlFailure = (pages) => {
  if (!pages || pages.length === 0) {
    return { failed: true, errorType: ERROR_TYPES.UNKNOWN };
  }

  const allFailed = pages.every((page) => page.crawlError);

  if (allFailed) {
    const firstErrorType = pages[0].errorType || ERROR_TYPES.UNKNOWN;
    return { failed: true, errorType: firstErrorType };
  }

  return { failed: false, errorType: null };
};

// ─── Controllers ──────────────────────────────────────────────────────────────

const analyzeUrl = async (req, res) => {
  const requestedUrl = normalizeInputUrl(req.body && req.body.url);

  if (!requestedUrl) {
    return res.status(400).json(
      errorResponse(
        'A valid http or https URL is required.',
        'invalid_url',
      ),
    );
  }

  try {
    // ── Step 1: Crawl ──
    const pages = ensureValidPages(await crawlSite(requestedUrl), requestedUrl);

    console.log('[PIPELINE] Pages received:', pages.length);
    console.log('[PIPELINE] First page HTML length:', pages[0]?.html?.length);

    // ── Step 2: Analyze Pages ──
    const analysis = analyzePages(pages);

    // ── Step 3: Detect total crawl failure ──
    const crawlStatus = detectCrawlFailure(pages);
    if (crawlStatus.failed) {
      const message = errorMessageForType(crawlStatus.errorType);
      console.warn(`[ANALYZE_CRAWL_FAILED] ${crawlStatus.errorType} — ${requestedUrl}`);
      return res.status(200).json(errorResponse(message, crawlStatus.errorType));
    }

    // ── Step 4: AEM Detection ──
    const homepage = pages[0] || { html: '', headers: {} };
    const aemDetection = detectAEM(homepage.html || '', homepage.headers || {});

    // ── Step 5: Score ──
    const scores = calculateScores(analysis.issues, aemDetection.confidence);

    // ── Step 6: Opportunities ──
    const opportunities = generateOpportunities(analysis.issues);

    // ── Step 7: Build Report ──
    const report = buildReport({
      scores,
      issues: analysis.issues,
      opportunities,
    });

    const reportPayload = {
      url: requestedUrl,
      ...report,
      ...scores,
      issues: analysis.issues,
      opportunities,
      crawl: {
        pagesAnalyzed: pages.length,
        crawlConfidence: crawlStatus.failed ? 'low' : 'high',
      },
    };

    saveReport(reportPayload).catch((saveError) => {
      console.error(`[REPORT_SAVE_ERROR] ${saveError.message}`);
    });

    // ── Step 8: Respond ──
    return res.status(200).json(
      successResponse(reportPayload),
    );

  } catch (error) {
    console.error(`[ANALYZE_ERROR] ${error.message}`);
    return res.status(200).json(
      errorResponse(
        'Analysis completed with limited data due to an unexpected error.',
        'unknown',
      ),
    );
  }
};

const exportReport = async (req, res) => {
  try {
    const report = req.body && req.body.report ? req.body.report : req.body;
    const workbookBuffer = await buildReportWorkbook(report || {});

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="aem-insight-report.xlsx"',
    );

    return res.status(200).send(Buffer.from(workbookBuffer));
  } catch (error) {
    console.error(`[EXPORT_ERROR] ${error.message}`);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Unable to export report. Please try again.',
        type: 'unknown',
      },
    });
  }
};

module.exports = { analyzeUrl, exportReport };
