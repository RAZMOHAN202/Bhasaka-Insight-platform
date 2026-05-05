const { createIssue } = require('./utils');

const DOM_SIZE_THRESHOLD = 1500;
const DOM_SIZE_CRITICAL = 3000;

module.exports = ({ page, $ }) => {
  const nodeCount = $('*').length;

  if (nodeCount <= DOM_SIZE_THRESHOLD) {
    return [];
  }

  const severity = nodeCount >= DOM_SIZE_CRITICAL ? 'high' : 'medium';

  return [
    createIssue({
      id: 'performance.large-dom',
      category: 'Performance',
      severity,
      message: `Page DOM contains ${nodeCount} nodes.`,
      impact: 'A large DOM increases memory usage, causes slower style recalculations, and degrades layout/paint performance.',
      recommendation: 'Aim for fewer than 1,500 DOM nodes. Use lazy rendering, pagination, or virtual lists to reduce DOM size.',
      url: page.url,
    }),
  ];
};
