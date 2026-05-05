const { createIssue } = require('./utils');

const IMAGE_COUNT_THRESHOLD = 50;

module.exports = ({ page, $ }) => {
  const imageCount = $('img').length;

  if (imageCount <= IMAGE_COUNT_THRESHOLD) {
    return [];
  }

  return [
    createIssue({
      id: 'performance.too-many-images',
      category: 'Performance',
      severity: 'medium',
      message: `Page contains ${imageCount} image tags.`,
      impact: 'A high number of images increases page weight, multiplies HTTP requests, and slows initial load time.',
      recommendation: 'Use lazy loading (loading="lazy"), consolidate icons into sprites, and audit images for necessity. Consider a CDN with responsive image delivery.',
      url: page.url,
    }),
  ];
};
