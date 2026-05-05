const { createIssue } = require('./utils');

const HTML_SIZE_THRESHOLD_BYTES = 500 * 1024;

module.exports = ({ page }) => {
  const htmlSizeBytes = Buffer.byteLength(page.html || '', 'utf8');

  if (htmlSizeBytes <= HTML_SIZE_THRESHOLD_BYTES) {
    return [];
  }

  return [
    createIssue({
      id: 'performance.large-html',
      category: 'Performance',
      severity: 'medium',
      message: 'HTML document size is larger than 500KB.',
      impact: 'Large HTML documents can delay initial rendering.',
      recommendation: 'Reduce markup size, remove unused server-rendered content, and defer non-critical fragments.',
      url: page.url,
    }),
  ];
};
