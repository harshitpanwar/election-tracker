const mongoose = require('mongoose');

const partySchema = new mongoose.Schema({
  partyId: String,
  abbreviation: String,
  fullName: String,
  color: String,
  won: { type: Number, default: 0 },
  leading: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
});

const stateResultSchema = new mongoose.Schema({
  stateCode: { type: String, required: true, unique: true },
  stateName: { type: String, required: true },
  svgName: String,
  totalConstituencies: { type: Number, default: 0 },
  resultsDeclared: { type: Number, default: 0 },
  parties: [partySchema],
  detailUrl: String,
  lastUpdated: { type: Date, default: Date.now },
});

module.exports = mongoose.model('StateResult', stateResultSchema);
