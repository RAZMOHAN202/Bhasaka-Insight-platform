const { createIssue } = require('./utils');

module.exports = ({ page }) => {
  if (page.meta && page.meta.trim()) {
    return [];
  }

  return [
    createIssue({
      id: 'seo.missing-meta-description',
      category: 'SEO',
      severity: 'medium',
      message: 'Missing meta description.',
      impact: 'Search result snippets may be less relevant or compelling.',
      recommendation: 'Add a clear meta description that summarizes the page.',
      url: page.url,
    }),
  ];
};
