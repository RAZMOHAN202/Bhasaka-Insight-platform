const { createIssue } = require('./utils');

module.exports = ({ page }) => {
  let parsedUrl;

  try {
    parsedUrl = new URL(page.url);
  } catch (error) {
    return [];
  }

  if (parsedUrl.protocol === 'https:') {
    return [];
  }

  return [
    createIssue({
      id: 'security.not-https',
      category: 'Security',
      severity: 'high',
      message: 'Page is not served over HTTPS.',
      impact: 'Visitors may be exposed to insecure transport and browser trust warnings.',
      recommendation: 'Serve the page over HTTPS and redirect HTTP traffic to HTTPS.',
      url: page.url,
    }),
  ];
};
