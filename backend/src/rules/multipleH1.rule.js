const { createIssue } = require('./utils');

module.exports = ({ page, $ }) => {
  const h1Count = $('h1').length;

  if (h1Count <= 1) {
    return [];
  }

  return [
    createIssue({
      id: 'seo.multiple-h1',
      category: 'SEO',
      severity: 'high',
      message: `Page contains ${h1Count} H1 tags.`,
      impact: 'Multiple H1 tags confuse search engines about the primary topic of the page.',
      recommendation: 'Use exactly one H1 tag per page that clearly describes the page topic. Convert additional H1s to H2 or H3.',
      url: page.url,
    }),
  ];
};
