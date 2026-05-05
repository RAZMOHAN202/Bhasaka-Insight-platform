const { createIssue } = require('./utils');

const HTTP_PATTERN = /^http:\/\//i;

const MIXED_CONTENT_SELECTORS = [
  { selector: 'script[src]', attr: 'src' },
  { selector: 'link[href]', attr: 'href' },
  { selector: 'img[src]', attr: 'src' },
  { selector: 'iframe[src]', attr: 'src' },
  { selector: 'video[src]', attr: 'src' },
  { selector: 'audio[src]', attr: 'src' },
  { selector: 'source[src]', attr: 'src' },
];

module.exports = ({ page, $ }) => {
  // Only relevant on HTTPS pages.
  if (!page.url || !page.url.startsWith('https://')) {
    return [];
  }

  const mixedResources = [];

  MIXED_CONTENT_SELECTORS.forEach(({ selector, attr }) => {
    $(selector).each((_, el) => {
      const value = $(el).attr(attr) || '';
      if (HTTP_PATTERN.test(value)) {
        mixedResources.push(value);
      }
    });
  });

  if (mixedResources.length === 0) {
    return [];
  }

  return [
    createIssue({
      id: 'security.mixed-content',
      category: 'Security',
      severity: 'high',
      message: `${mixedResources.length} resource(s) loaded over HTTP on an HTTPS page.`,
      impact: 'Mixed content allows man-in-the-middle attacks on the insecure resources and triggers browser security warnings.',
      recommendation: 'Update all resource URLs to use HTTPS. Use protocol-relative URLs (//example.com) or enforce HTTPS at the CDN/server level.',
      url: page.url,
    }),
  ];
};
