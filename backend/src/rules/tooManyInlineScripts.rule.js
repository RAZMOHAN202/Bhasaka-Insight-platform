const { createIssue } = require('./utils');

const INLINE_SCRIPT_THRESHOLD = 5;

module.exports = ({ page, $ }) => {
  const inlineScripts = $('script:not([src])').filter((_, el) => {
    const content = $(el).html() || '';
    return content.trim().length > 0;
  });

  const count = inlineScripts.length;

  if (count <= INLINE_SCRIPT_THRESHOLD) {
    return [];
  }

  return [
    createIssue({
      id: 'performance.too-many-inline-scripts',
      category: 'Performance',
      severity: 'medium',
      message: `Page contains ${count} inline script blocks.`,
      impact: 'Excessive inline scripts bypass browser caching, increase HTML payload size, and can block rendering.',
      recommendation: 'Move inline JavaScript to external files so browsers can cache them. Limit inline scripts to critical initialization only.',
      url: page.url,
    }),
  ];
};
