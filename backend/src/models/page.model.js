const mongoose = require('mongoose');

/**
 * AEM Page Model
 * Represents a crawled/analyzed AEM page.
 * Expand fields as crawler (Phase 3) is built out.
 */
const pageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      index: true,
    },
    title: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'crawled', 'analyzed', 'error'],
      default: 'pending',
      index: true,
    },
    metadata: {
      description: String,
      keywords: [String],
      lastModified: Date,
    },
    aemComponents: [
      {
        componentType: String,
        path: String,
        properties: mongoose.Schema.Types.Mixed,
      },
    ],
    crawlError: { type: String, default: null },
    crawledAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

pageSchema.index({ url: 1, status: 1 });

module.exports = mongoose.model('Page', pageSchema);
