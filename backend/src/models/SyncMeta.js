const mongoose = require('mongoose');

const syncMetaSchema = new mongoose.Schema({
  key: { type: String, default: 'singleton', unique: true },
  lastScraped: { type: Date, default: null },
  electionTitle: { type: String, default: '' },
  baseUrl: { type: String, default: '' },
  scrapeStatus: { type: String, enum: ['idle', 'running', 'failed'], default: 'idle' },
  lastError: { type: String, default: '' },
});

module.exports = mongoose.model('SyncMeta', syncMetaSchema);
