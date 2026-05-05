const { createIssue } = require('./utils');

module.exports = (context) => {
  const { page, $ } = context;

  console.log("RULE EXECUTED");
  console.log("DOM size:", $('*').length);

  if (page.title && page.title.trim()) {
    return [];
  }
  return [
    createIssue({
      id: 'seo.missing-title',
      category: 'SEO',
      severity: 'high',
      message: 'Missing page title.',
      impact: 'Search engines and users may not understand the page topic.',
      recommendation: 'Add a concise, unique title tag for the page.',
      url: page.url,
    }),
  ];
};
