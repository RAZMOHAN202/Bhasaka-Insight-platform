const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  url: { type: String, required: true },
  domain: String,

  summary: {
    overallScore: Number,
    seoScore: Number,
    performanceScore: Number,
    securityScore: Number,
  },

  topIssues: Array,
  detailedIssues: mongoose.Schema.Types.Mixed,
  issues: Array,
  opportunities: Array,

  crawl: {
    pagesAnalyzed: Number,
    crawlConfidence: String,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Report', reportSchema);
