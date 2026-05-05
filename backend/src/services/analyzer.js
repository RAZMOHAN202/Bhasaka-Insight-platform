const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

// ─── Rule Loader ──────────────────────────────────────────────────────────────

const rulesDirectory = path.join(__dirname, '../rules');
console.log("LOADING RULES...");
const loadRules = () => {
  try {
    return fs
      .readdirSync(rulesDirectory)
      .filter((file) => file.endsWith('.rule.js'))
      .map((file) => {
        try {
          return require(path.join(rulesDirectory, file));
        } catch (loadError) {
          console.error(`[ANALYZER_RULE_LOAD_ERROR] Failed to load rule file "${file}": ${loadError.message}`);
          return null;
        }
      })
      .filter(Boolean); // Remove any rules that failed to load
  } catch (dirError) {
    console.error(`[ANALYZER_RULES_DIR_ERROR] Could not read rules directory: ${dirError.message}`);
    return [];
  }
};

const rules = loadRules();

// ─── Issue Normalizer ─────────────────────────────────────────────────────────

const normalizeIssue = (issue, page) => {
  const category = issue.category || 'SEO';
  const pageUrl = page && page.url ? page.url : issue.url || 'unknown';

  return {
    id: issue.id,
    category,
    type: issue.type || category.toLowerCase(),
    severity: issue.severity || 'low',
    message: issue.message,
    impact: issue.impact,
    recommendation: issue.recommendation,
    url: pageUrl,
  };
};

// ─── Single Rule Executor ─────────────────────────────────────────────────────

/**
 * Executes a single rule safely.
 * Returns an array of normalized issues, or [] if the rule throws.
 */
const executeRule = (rule, context, page) => {
  try {
    const ruleIssues = rule(context);

    if (!Array.isArray(ruleIssues)) {
      return [];
    }

    return ruleIssues
      .filter(Boolean)
      .map((issue) => normalizeIssue(issue, page));
  } catch (error) {
    const ruleName = rule.name || 'anonymousRule';
    console.error(`[ANALYZER_RULE_ERROR] Rule "${ruleName}" threw an error: ${error.message}`);
    return [];
  }
};

// ─── Page Analyzer ────────────────────────────────────────────────────────────

/**
 * Analyzes a single page by running all rules against it.
 * Skips pages that have crawl errors or no HTML.
 */
const analyzePage = (page) => {
  if (!page || page.crawlError) {
    return [];
  }

  let $;
  try {
    $ = cheerio.load(page.html || '');
  } catch (parseError) {
    console.error(`[ANALYZER_PARSE_ERROR] Failed to parse HTML for ${page.url}: ${parseError.message}`);
    return [];
  }

  const context = { page, $ };
  const pageIssues = [];

  rules.forEach((rule) => {
    const ruleResults = executeRule(rule, context, page);
    pageIssues.push(...ruleResults);
  });

  return pageIssues;
};

// ─── Main Analyzer ────────────────────────────────────────────────────────────

const analyzePages = (pages = []) => {
  if (!Array.isArray(pages)) {
    console.warn('[ANALYZER_WARN] analyzePages received non-array input; returning empty issues.');
    return { issues: [] };
  }

  const issues = [];

  pages.forEach((page) => {
    try {
      const pageIssues = analyzePage(page);
      issues.push(...pageIssues);
    } catch (unexpectedError) {
      // Belt-and-suspenders: catch anything analyzePage might miss.
      const pageUrl = (page && page.url) || 'unknown';
      console.error(`[ANALYZER_PAGE_ERROR] Unexpected error analyzing page "${pageUrl}": ${unexpectedError.message}`);
    }
  });

  return { issues };
};

module.exports = { analyzePages };
