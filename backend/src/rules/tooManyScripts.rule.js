const { createIssue } = require('./utils');

const SCRIPT_COUNT_THRESHOLD = 25;

module.exports = ({ page, $ }) => {
  const scriptCount = $('script').length;

  if (scriptCount <= SCRIPT_COUNT_THRESHOLD) {
    return [];
  }

  return [
    createIssue({
      id: 'performance.too-many-scripts',
      category: 'Performance',
      severity: 'medium',
      message: `Page loads ${scriptCount} script tags.`,
      impact: 'Too many scripts can increase parsing time and block rendering.',
      recommendation: 'Consolidate scripts, remove unused client libraries, and defer non-critical JavaScript.',
      url: page.url,
    }),
  ];
};
