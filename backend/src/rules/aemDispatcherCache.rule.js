const { createIssue } = require('./utils');

// Checks for AEM Dispatcher cache-related signals:
// 1. Missing or incorrect Dispatcher cache headers (Dispatcher: no-cache, or absent Cache-Control)
// 2. Presence of ?wcmmode= query params in links (authoring mode leaked to production)
// 3. Presence of .nocache. segments in resource URLs (clientlib no-cache pattern)

const WCMMODE_PATTERN = /[?&]wcmmode=/i;
const NOCACHE_CLIENTLIB_PATTERN = /\.nocache\./i;

module.exports = ({ page, $ }) => {
  const issues = [];
  const headers = page.headers || {};

  // Check 1: Dispatcher/Cache-Control header missing or explicitly disabling cache.
  const cacheControl = (headers['cache-control'] || '').toLowerCase();
  const dispatcher = (headers['dispatcher'] || '').toLowerCase();

  const cachingDisabled =
    cacheControl.includes('no-store') ||
    cacheControl.includes('no-cache') ||
    dispatcher.includes('no-cache');

  const cachingAbsent = !cacheControl && !dispatcher;

  if (cachingDisabled) {
    issues.push(
      createIssue({
        id: 'aem.dispatcher-cache-disabled',
        category: 'AEM',
        severity: 'high',
        message: 'Dispatcher or Cache-Control header explicitly disables caching.',
        impact: 'Every request hits the AEM publisher directly, eliminating Dispatcher performance benefits and risking publisher overload under traffic.',
        recommendation: 'Review Dispatcher farm /rules configuration. Remove no-cache/no-store from production pages unless absolutely required. Ensure anonymous pages are cacheable.',
        url: page.url,
      })
    );
  } else if (cachingAbsent) {
    issues.push(
      createIssue({
        id: 'aem.dispatcher-cache-headers-missing',
        category: 'AEM',
        severity: 'medium',
        message: 'No Cache-Control or Dispatcher cache headers found on the response.',
        impact: 'Without explicit cache directives, CDN and proxy behaviour is undefined and pages may not be cached at the Dispatcher layer.',
        recommendation: 'Configure AEM\'s Dispatcher farm to emit Cache-Control headers (e.g. max-age=86400) for cacheable pages.',
        url: page.url,
      })
    );
  }

  // Check 2: wcmmode= query param in any links — authoring URLs leaking into production output.
  const wcmmodeLinks = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    if (WCMMODE_PATTERN.test(href)) {
      wcmmodeLinks.push(href);
    }
  });

  if (wcmmodeLinks.length > 0) {
    issues.push(
      createIssue({
        id: 'aem.wcmmode-param-in-links',
        category: 'AEM',
        severity: 'high',
        message: `${wcmmodeLinks.length} link(s) contain a wcmmode= query parameter.`,
        impact: 'wcmmode= is an AEM authoring parameter. Its presence in production HTML indicates templates are emitting author-mode URLs, which bypass Dispatcher caching and expose internal authoring context.',
        recommendation: 'Audit HTL/JSP templates for hardcoded wcmmode parameters. These should never appear in production-rendered markup.',
        url: page.url,
      })
    );
  }

  // Check 3: .nocache. clientlib pattern — forces browser to re-download on every deploy.
  const nocacheRefs = [];
  $('script[src], link[href]').each((_, el) => {
    const val = $(el).attr('src') || $(el).attr('href') || '';
    if (NOCACHE_CLIENTLIB_PATTERN.test(val)) {
      nocacheRefs.push(val);
    }
  });

  if (nocacheRefs.length > 0) {
    issues.push(
      createIssue({
        id: 'aem.clientlib-nocache-pattern',
        category: 'AEM',
        severity: 'low',
        message: `${nocacheRefs.length} clientlib resource(s) use the .nocache. pattern.`,
        impact: 'The .nocache. clientlib variant disables long-term browser caching for those assets, forcing re-downloads on every page load.',
        recommendation: 'Use versioned clientlib paths (the default AEM fingerprinting) instead of .nocache. references in production. Reserve .nocache. only for development.',
        url: page.url,
      })
    );
  }

  return issues;
};
