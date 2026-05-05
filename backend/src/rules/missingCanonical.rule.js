const { createIssue } = require('./utils');

module.exports = ({ page, $ }) => {
  const canonical = $('link[rel="canonical"]').attr('href');

  if (canonical && canonical.trim()) {
    return [];
  }

  return [
    createIssue({
      id: 'seo.missing-canonical',
      category: 'SEO',
      severity: 'medium',
      message: 'Page is missing a canonical link tag.',
      impact: 'Without a canonical tag, search engines may index duplicate or near-duplicate versions of the page, splitting ranking signals.',
      recommendation: 'Add <link rel="canonical" href="[preferred-url]"> in the <head> to declare the authoritative URL.',
      url: page.url,
    }),
  ];
};
