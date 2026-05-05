const { createIssue } = require('./utils');

module.exports = ({ page, $ }) => {
  const robotsMeta = $('meta[name="robots"]').attr('content') || '';
  const directives = robotsMeta.toLowerCase();

  if (!directives) {
    return [];
  }

  const isBlocked = directives.includes('noindex') || directives.includes('nofollow');

  if (!isBlocked) {
    return [];
  }

  return [
    createIssue({
      id: 'seo.robots-meta-blocking',
      category: 'SEO',
      severity: 'high',
      message: `Robots meta tag contains blocking directive: "${robotsMeta}".`,
      impact: 'Directives like noindex or nofollow prevent search engines from indexing the page or following links, which may be unintentional.',
      recommendation: 'Review the robots meta tag. Remove noindex/nofollow unless you intentionally want to block search engines from this page.',
      url: page.url,
    }),
  ];
};
