const { createIssue } = require('./utils');

// Detects AEM-specific cq: namespace tags leaking into rendered HTML output.
// These are internal AEM authoring/structure tags (e.g. <cq:include>, <cq:text>)
// and should never appear in production page responses.
const CQ_TAG_PATTERN = /<cq:[a-z]+/i;

module.exports = ({ page, $ }) => {
  // cheerio drops unknown namespaced tags during parsing, so we check raw HTML.
  const rawHtml = $.html();
  const match = rawHtml.match(CQ_TAG_PATTERN);

  if (!match) {
    return [];
  }

  // Count occurrences for a more informative message.
  const matches = rawHtml.match(/<cq:[a-z]+/gi) || [];
  const unique = [...new Set(matches)];

  return [
    createIssue({
      id: 'aem.cq-tags-exposed',
      category: 'AEM',
      severity: 'high',
      message: `AEM cq: namespace tag(s) detected in rendered HTML: ${unique.join(', ')}.`,
      impact: 'cq: tags are AEM internal authoring constructs. Their presence in production HTML indicates a misconfigured rendering pipeline or missing Sling rewriting, and may expose internal structure.',
      recommendation: 'Review your AEM rendering and Sling POST-processing pipeline. Ensure cq: tags are resolved and not emitted by the Sling HTL/JSP templates in production mode.',
      url: page.url,
    }),
  ];
};
