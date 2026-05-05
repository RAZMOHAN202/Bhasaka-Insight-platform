const { createIssue, hasHeader } = require('./utils');

module.exports = ({ page }) => {
  if (hasHeader(page.headers, 'strict-transport-security')) {
    return [];
  }

  return [
    createIssue({
      id: 'security.missing-hsts',
      category: 'Security',
      severity: 'medium',
      message: 'Missing Strict-Transport-Security header.',
      impact: 'Browsers may not enforce HTTPS for future visits.',
      recommendation: 'Add a Strict-Transport-Security header with an appropriate max-age.',
      url: page.url,
    }),
  ];
};
