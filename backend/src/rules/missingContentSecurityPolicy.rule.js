const { createIssue, hasHeader } = require('./utils');

module.exports = ({ page }) => {
  if (hasHeader(page.headers, 'content-security-policy')) {
    return [];
  }

  return [
    createIssue({
      id: 'security.missing-csp',
      category: 'Security',
      severity: 'high',
      message: 'Missing Content-Security-Policy header.',
      impact: 'Without a CSP, the page is vulnerable to cross-site scripting (XSS) and data injection attacks.',
      recommendation: 'Define a Content-Security-Policy header that restricts allowed script, style, and resource origins. Start with a report-only policy to audit violations before enforcing.',
      url: page.url,
    }),
  ];
};
