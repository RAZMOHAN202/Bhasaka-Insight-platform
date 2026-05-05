const MAX_OPPORTUNITIES = 7;

const PRIORITY_BY_SEVERITY = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const PRIORITY_RANK = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const OPPORTUNITY_TEMPLATES = {
  'seo.missing-title': {
    title: 'Improve search visibility with stronger page titles',
    impact: 'Clear, unique titles help search engines understand pages and can improve click-through rates.',
    recommendation: 'Add concise, keyword-aligned title tags to affected pages.',
  },
  'seo.missing-meta-description': {
    title: 'Strengthen search snippets with meta descriptions',
    impact: 'Relevant descriptions can make search listings more compelling and improve organic traffic quality.',
    recommendation: 'Write clear meta descriptions that summarize the value of each affected page.',
  },
  'seo.missing-h1': {
    title: 'Clarify page hierarchy for users and search engines',
    impact: 'A well-structured primary heading improves scanability and reinforces the main page topic.',
    recommendation: 'Add one descriptive H1 to each affected page.',
  },
  'performance.large-html': {
    title: 'Reduce page weight to speed up initial load',
    impact: 'Smaller HTML payloads can improve rendering speed, especially on slower networks and devices.',
    recommendation: 'Trim unnecessary markup, remove unused content fragments, and defer non-critical page sections.',
  },
  'performance.too-many-scripts': {
    title: 'Streamline JavaScript delivery',
    impact: 'Reducing script volume can improve load time, interactivity, and Core Web Vitals.',
    recommendation: 'Consolidate scripts, remove unused client libraries, and defer non-critical JavaScript.',
  },
  'security.not-https': {
    title: 'Protect visitor sessions with HTTPS',
    impact: 'HTTPS improves user trust and helps prevent data exposure during transport.',
    recommendation: 'Serve affected pages over HTTPS and redirect HTTP traffic securely.',
  },
  'security.missing-hsts': {
    title: 'Enforce secure connections with HSTS',
    impact: 'HSTS helps browsers avoid insecure repeat visits and reduces downgrade risk.',
    recommendation: 'Add a Strict-Transport-Security header with an appropriate max-age.',
  },
  'security.missing-x-content-type-options': {
    title: 'Reduce browser content-sniffing risk',
    impact: 'Explicit content type handling helps reduce exposure to MIME sniffing issues.',
    recommendation: 'Add X-Content-Type-Options: nosniff to affected responses.',
  },
};

const createFallbackTemplate = (issue) => ({
  title: `Improve ${issue.category || 'site'} quality`,
  impact: issue.impact || 'Addressing this issue can improve the overall site experience.',
  recommendation: issue.recommendation || 'Review the affected pages and apply the recommended fix.',
});

const groupIssuesById = (issues) => issues.reduce((groups, issue) => {
  if (!issue || !issue.id) {
    return groups;
  }

  if (!groups[issue.id]) {
    groups[issue.id] = [];
  }

  groups[issue.id].push(issue);
  return groups;
}, {});

const getHighestPrioritySeverity = (issues) => issues
  .map((issue) => PRIORITY_BY_SEVERITY[issue.severity] || 'Low')
  .sort((a, b) => PRIORITY_RANK[b] - PRIORITY_RANK[a])[0];

const generateOpportunities = (issues = []) => {
  const groupedIssues = groupIssuesById(issues);

  return Object.entries(groupedIssues)
    .map(([issueId, issueGroup]) => {
      const firstIssue = issueGroup[0];
      const template = OPPORTUNITY_TEMPLATES[issueId] || createFallbackTemplate(firstIssue);

      return {
        title: template.title,
        category: firstIssue.category,
        priority: getHighestPrioritySeverity(issueGroup),
        impact: template.impact,
        recommendation: template.recommendation,
        issuesCount: issueGroup.length,
      };
    })
    .sort((a, b) => {
      const priorityDifference = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return b.issuesCount - a.issuesCount;
    })
    .slice(0, MAX_OPPORTUNITIES);
};

module.exports = { generateOpportunities };
