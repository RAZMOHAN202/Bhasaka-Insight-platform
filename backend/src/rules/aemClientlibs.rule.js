const { createIssue } = require('./utils');

// Detects AEM clientlibs paths (/etc.clientlibs/ or /etc/designs/) in scripts and styles.
const CLIENTLIBS_PATTERN = /\/(etc\.clientlibs|etc\/designs)\//i;

const SELECTORS_WITH_PATHS = [
  { selector: 'script[src]', attr: 'src' },
  { selector: 'link[rel="stylesheet"][href]', attr: 'href' },
];

module.exports = ({ page, $ }) => {
  const clientlibRefs = [];

  SELECTORS_WITH_PATHS.forEach(({ selector, attr }) => {
    $(selector).each((_, el) => {
      const value = $(el).attr(attr) || '';
      if (CLIENTLIBS_PATTERN.test(value)) {
        clientlibRefs.push(value);
      }
    });
  });

  if (clientlibRefs.length === 0) {
    return [];
  }

  return [
    createIssue({
      id: 'aem.clientlibs-detected',
      category: 'AEM',
      severity: 'low',
      message: `${clientlibRefs.length} AEM clientlib reference(s) detected on the page.`,
      impact: 'Unoptimized clientlibs can result in render-blocking scripts, uncached assets, and poor performance scores.',
      recommendation: 'Ensure clientlibs are served through the AEM Dispatcher with proper caching headers. Consolidate categories and use allowProxy to serve from /etc.clientlibs/.',
      url: page.url,
    }),
  ];
};
