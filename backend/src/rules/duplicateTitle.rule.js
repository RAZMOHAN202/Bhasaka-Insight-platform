const { createIssue } = require('./utils');

// Basic duplicate title detection using a shared in-memory store.
// In a multi-page crawl context, pass a shared `seenTitles` Set via context.
// Falls back gracefully to a module-level store for single-run use.
const seenTitles = new Set();

module.exports = ({ page, $ }) => {
  const titleEl = $('title');
  const title = titleEl.length ? titleEl.first().text().trim().toLowerCase() : '';

  if (!title) {
    return [];
  }

  if (!seenTitles.has(title)) {
    seenTitles.add(title);
    return [];
  }

  return [
    createIssue({
      id: 'seo.duplicate-title',
      category: 'SEO',
      severity: 'medium',
      message: `Duplicate page title detected: "${titleEl.first().text().trim()}".`,
      impact: 'Duplicate titles make it harder for search engines to distinguish pages, reducing individual page rankings.',
      recommendation: 'Ensure each page has a unique, descriptive title that reflects its content.',
      url: page.url,
    }),
  ];
};
