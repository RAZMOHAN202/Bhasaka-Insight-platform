const ExcelJS = require('exceljs');

const ISSUE_CATEGORIES = ['SEO', 'Performance', 'Security'];

const ensureArray = (value) => (Array.isArray(value) ? value : []);

const styleHeaderRow = (worksheet) => {
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE5E7EB' },
    };
  });
};

const autoFitColumns = (worksheet) => {
  worksheet.columns.forEach((column) => {
    let maxLength = 12;

    column.eachCell({ includeEmpty: true }, (cell) => {
      const value = cell.value ? String(cell.value) : '';
      maxLength = Math.max(maxLength, value.length);
    });

    column.width = Math.min(maxLength + 2, 60);
  });
};

const addSummarySheet = (workbook, summary = {}) => {
  const worksheet = workbook.addWorksheet('Summary');

  worksheet.columns = [
    { header: 'metric', key: 'metric' },
    { header: 'score', key: 'score' },
  ];

  worksheet.addRows([
    { metric: 'overallScore', score: summary.overallScore ?? '' },
    { metric: 'seoScore', score: summary.seoScore ?? '' },
    { metric: 'performanceScore', score: summary.performanceScore ?? '' },
    { metric: 'securityScore', score: summary.securityScore ?? '' },
  ]);

  styleHeaderRow(worksheet);
  autoFitColumns(worksheet);
};

const addOpportunitiesSheet = (workbook, opportunities = []) => {
  const worksheet = workbook.addWorksheet('Opportunities');

  worksheet.columns = [
    { header: 'title', key: 'title' },
    { header: 'category', key: 'category' },
    { header: 'priority', key: 'priority' },
    { header: 'impact', key: 'impact' },
    { header: 'recommendation', key: 'recommendation' },
    { header: 'issuesCount', key: 'issuesCount' },
  ];

  ensureArray(opportunities).forEach((opportunity) => {
    worksheet.addRow({
      title: opportunity.title || '',
      category: opportunity.category || '',
      priority: opportunity.priority || '',
      impact: opportunity.impact || '',
      recommendation: opportunity.recommendation || '',
      issuesCount: opportunity.issuesCount ?? '',
    });
  });

  styleHeaderRow(worksheet);
  autoFitColumns(worksheet);
};

const flattenDetailedIssues = (detailedIssues = {}) => ISSUE_CATEGORIES.flatMap((category) => (
  ensureArray(detailedIssues[category]).map((issue) => ({
    message: issue.message || '',
    category: issue.category || category,
    severity: issue.severity || '',
  }))
));

const addIssuesSheet = (workbook, detailedIssues = {}) => {
  const worksheet = workbook.addWorksheet('Issues');

  worksheet.columns = [
    { header: 'message', key: 'message' },
    { header: 'category', key: 'category' },
    { header: 'severity', key: 'severity' },
  ];

  flattenDetailedIssues(detailedIssues).forEach((issue) => {
    worksheet.addRow(issue);
  });

  styleHeaderRow(worksheet);
  autoFitColumns(worksheet);
};

const buildReportWorkbook = async (report = {}) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'AEM Insight Platform';
  workbook.created = new Date();

  addSummarySheet(workbook, report.summary);
  addOpportunitiesSheet(workbook, report.opportunities);
  addIssuesSheet(workbook, report.detailedIssues);

  return workbook.xlsx.writeBuffer();
};

module.exports = { buildReportWorkbook };
