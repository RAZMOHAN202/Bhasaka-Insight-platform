const express = require('express');
const ExcelJS = require('exceljs');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const report = req.body;

    const workbook = new ExcelJS.Workbook();

    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.addRow(['Metric', 'Value']);
    summarySheet.addRow(['Overall Score', report.summary.overallScore]);
    summarySheet.addRow(['SEO Score', report.summary.seoScore]);
    summarySheet.addRow(['Performance Score', report.summary.performanceScore]);
    summarySheet.addRow(['Security Score', report.summary.securityScore]);

    const oppSheet = workbook.addWorksheet('Opportunities');
    oppSheet.columns = [
      { header: 'Title', key: 'title' },
      { header: 'Category', key: 'category' },
      { header: 'Priority', key: 'priority' },
      { header: 'Impact', key: 'impact' },
      { header: 'Recommendation', key: 'recommendation' },
      { header: 'Issues Count', key: 'issuesCount' },
      { header: 'Example URL', key: 'url' },
    ];

        report.opportunities.forEach((opp) => {
      oppSheet.addRow({
        ...opp,
        url: opp.url || 'N/A',
      });
    });

    const issuesSheet = workbook.addWorksheet('Issues');
    issuesSheet.columns = [
      { header: 'Message', key: 'message' },
      { header: 'Category', key: 'category' },
      { header: 'Severity', key: 'severity' },
      { header: 'URL', key: 'url' },
    ];

    Object.values(report.detailedIssues).flat().forEach((issue) => {
      issuesSheet.addRow(issue);
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    const getDomain = (url) => {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return 'report';
  }
};

const domain =
  report?.url ||
  report?.summary?.url ||
  'report';

const filenameDomain = getDomain(domain);

const date = new Date().toISOString().split('T')[0];

res.setHeader(
  'Content-Disposition',
  `attachment; filename=${filenameDomain}-report-${date}.xlsx`
);

    await workbook.xlsx.write(res);
    res.end();

  } catch (err) {
    console.error('Excel Export Error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate Excel' });
  }
});


module.exports = router;