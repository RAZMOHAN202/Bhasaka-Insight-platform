const { createIssue, hasHeader } = require('./utils');

module.exports = ({ page }) => {
  if (hasHeader(page.headers, 'x-content-type-options')) {
    return [];
  }

  return [
    createIssue({
      id: 'security.missing-x-content-type-options',
      category: 'Security',
      severity: 'low',
      message: 'Missing X-Content-Type-Options header.',
      impact: 'Browsers may attempt MIME sniffing on some responses.',
      recommendation: 'Add X-Content-Type-Options: nosniff to reduce MIME sniffing risk.',
      url: page.url,
    }),
  ];
};
