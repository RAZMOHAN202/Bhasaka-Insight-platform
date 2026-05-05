const CATEGORY_TYPES = {
  SEO: 'seo',
  Security: 'security',
  Performance: 'performance',
};

const createIssue = ({
  id,
  category,
  severity,
  message,
  impact,
  recommendation,
  url,
}) => ({
  id,
  category,
  type: CATEGORY_TYPES[category] || category.toLowerCase(),
  severity,
  message,
  impact,
  recommendation,
  url,
});

const hasHeader = (headers = {}, headerName) => Boolean(headers[headerName.toLowerCase()]);

module.exports = { createIssue, hasHeader };
