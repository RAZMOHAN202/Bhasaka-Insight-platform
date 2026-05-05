const CATEGORIES = ['SEO', 'Performance', 'Security'];

const SEVERITY_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};

const createDetailedIssues = () => CATEGORIES.reduce((groups, category) => {
  groups[category] = [];
  return groups;
}, {});

const getIssueKey = (issue) => issue.id || `${issue.category}:${issue.severity}:${issue.message}`;

const groupIssuesByKey = (issues) => issues.reduce((groups, issue) => {
  const key = getIssueKey(issue);

  if (!groups[key]) {
    groups[key] = [];
  }

  groups[key].push(issue);
  return groups;
}, {});

const buildTopIssues = (issues) => Object.values(groupIssuesByKey(issues))
  .map((issueGroup) => {
    const firstIssue = issueGroup[0];

    return {
      message: firstIssue.message,
      severity: firstIssue.severity,
      category: firstIssue.category,
      frequency: issueGroup.length,
    };
  })
  .sort((a, b) => {
    const severityDifference = (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);

    if (severityDifference !== 0) {
      return severityDifference;
    }

    return b.frequency - a.frequency;
  })
  .slice(0, 5)
  .map(({ message, severity, category }) => ({ message, severity, category }));

const buildDetailedIssues = (issues) => {
  const detailedIssues = createDetailedIssues();

  issues.forEach((issue) => {
    if (detailedIssues[issue.category]) {
      detailedIssues[issue.category].push(issue);
    }
  });

  return detailedIssues;
};

const buildReport = ({ scores, issues = [], opportunities = [] }) => ({
  summary: {
    overallScore: scores.overallScore,
    seoScore: scores.seoScore,
    performanceScore: scores.performanceScore,
    securityScore: scores.securityScore,
  },
  topIssues: buildTopIssues(issues),
  opportunities,
  detailedIssues: buildDetailedIssues(issues),
});

module.exports = { buildReport };
