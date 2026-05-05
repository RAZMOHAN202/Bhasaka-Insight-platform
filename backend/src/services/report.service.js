const Report = require('../models/report.model');
const mongoose = require('mongoose');

const extractDomain = (url) => {
  try {
    return new URL(url).hostname;
  } catch (_err) {
    return '';
  }
};

const saveReport = async (report) => {
  if (!report || !report.url) {
    throw new Error('Report URL is required to save report');
  }

  if (mongoose.connection.readyState !== 1) {
    console.warn('[REPORT_SAVE_SKIPPED] MongoDB is not connected');
    return null;
  }

  const reportDocument = new Report({
    ...report,
    domain: report.domain || extractDomain(report.url),
  });

  return reportDocument.save();
};

module.exports = { saveReport };
