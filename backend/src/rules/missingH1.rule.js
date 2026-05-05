const { createIssue } = require('./utils');

module.exports = ({ page, $ }) => {
  if ($('h1').length > 0) {
    return [];
  }

  return [
    createIssue({
      id: 'seo.missing-h1',
      category: 'SEO',
      severity: 'medium',
      message: 'Missing H1 heading.',
      impact: 'The page hierarchy is less clear for users and search engines.',
      recommendation: 'Add one descriptive H1 that matches the page purpose.',
      url: page.url,
    }),
  ];
};
