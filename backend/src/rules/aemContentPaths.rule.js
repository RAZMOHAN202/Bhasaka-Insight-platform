const { createIssue } = require('./utils');

// Detects exposed AEM /content/ repository paths in links or resource URLs.
const CONTENT_PATH_PATTERN = /\/content\/[\w\-./]+/i;

const SELECTORS_WITH_PATHS = [
  { selector: 'a[href]', attr: 'href' },
  { selector: 'img[src]', attr: 'src' },
  { selector: 'link[href]', attr: 'href' },
  { selector: 'script[src]', attr: 'src' },
];

module.exports = ({ page, $ }) => {
  const exposedPaths = [];

  SELECTORS_WITH_PATHS.forEach(({ selector, attr }) => {
    $(selector).each((_, el) => {
      const value = $(el).attr(attr) || '';
      if (CONTENT_PATH_PATTERN.test(value)) {
        exposedPaths.push(value);
      }
    });
  });

  if (exposedPaths.length === 0) {
    return [];
  }

  return [
    createIssue({
      id: 'aem.exposed-content-paths',
      category: 'AEM',
      severity: 'medium',
      message: `${exposedPaths.length} AEM /content/ repository path(s) exposed in page output.`,
      impact: 'Exposed /content/ paths reveal the AEM repository structure to end users and search engines, which is a security and SEO concern.',
      recommendation: 'Configure Sling URL mappings or the AEM Dispatcher to rewrite /content/ paths to clean, user-friendly URLs before serving responses.',
      url: page.url,
    }),
  ];
};
