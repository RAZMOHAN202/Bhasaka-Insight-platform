const CATEGORIES = ['SEO', 'Security', 'Performance'];

const SEVERITY_DEDUCTIONS = {
  high: 20,
  medium: 10,
  low: 5,
};

const ISSUE_COUNT_PENALTY_THRESHOLD = 10;
const ISSUE_COUNT_OVERALL_PENALTY = 10;

const SCORE_BY_CATEGORY = {
  SEO: 'seoScore',
  Security: 'securityScore',
  Performance: 'performanceScore',
};

const LEGACY_TYPE_TO_CATEGORY = {
  seo: 'SEO',
  security: 'Security',
  performance: 'Performance',
};

const clampScore = (score) => Math.max(0, Math.min(100, Math.round(score)));

const getIssueCategory = (issue) => issue.category || LEGACY_TYPE_TO_CATEGORY[issue.type];

const createInitialBreakdown = () => CATEGORIES.reduce((breakdown, category) => {
  breakdown[category] = {
    score: 100,
    issuesCount: 0,
  };
  return breakdown;
}, {});

const calculateScores = (issues = [], aemConfidence = 0) => {
  const breakdown = createInitialBreakdown();

  issues.forEach((issue) => {
    const category = getIssueCategory(issue);

    if (!breakdown[category]) {
      return;
    }

    const deduction = SEVERITY_DEDUCTIONS[issue.severity] || 0;
    breakdown[category].score = clampScore(breakdown[category].score - deduction);
    breakdown[category].issuesCount += 1;
  });

  const categoryScores = CATEGORIES.reduce((scores, category) => {
    scores[SCORE_BY_CATEGORY[category]] = breakdown[category].score;
    return scores;
  }, {});

  const categoryAverage = CATEGORIES.reduce(
    (total, category) => total + breakdown[category].score,
    0,
  ) / CATEGORIES.length;

  const issueCountPenalty = issues.length > ISSUE_COUNT_PENALTY_THRESHOLD
    ? ISSUE_COUNT_OVERALL_PENALTY
    : 0;

  return {
    ...categoryScores,
    overallScore: clampScore(categoryAverage - issueCountPenalty),
    aemScore: clampScore(aemConfidence),
    breakdown,
  };
};

module.exports = { calculateScores };
