const { createIssue } = require('./utils');

module.exports = ({ page, $ }) => {
  const images = $('img');
  const missing = [];

  images.each((_, el) => {
    const alt = $(el).attr('alt');
    if (alt === undefined || alt === null) {
      const src = $(el).attr('src') || '[unknown src]';
      missing.push(src);
    }
  });

  if (missing.length === 0) {
    return [];
  }

  return [
    createIssue({
      id: 'seo.missing-image-alt',
      category: 'SEO',
      severity: 'high',
      message: `${missing.length} image(s) are missing alt attributes.`,
      impact: 'Images without alt text are inaccessible to screen readers and are skipped by search engine image indexing.',
      recommendation: 'Add descriptive alt attributes to all meaningful images. Use alt="" for decorative images.',
      url: page.url,
    }),
  ];
};
