const mongoose = require('mongoose');

const constituencyResultSchema = new mongoose.Schema({
  stateCode: { type: String, required: true },
  stateName: { type: String, required: true },
  constituencyId: { type: String, required: true },
  constituencyName: { type: String, required: true },
  constituencyNumber: { type: Number, required: true },
  winnerPartyAbbr: String,
  winnerPartyId: String,
  winnerPartyColor: String,
  winnerCandidate: String,
  totalVotes: { type: Number, default: 0 },
  margin: { type: Number, default: 0 },
  roundsStatus: String,
  lastUpdated: { type: Date, default: Date.now },
});

constituencyResultSchema.index({ stateCode: 1, constituencyId: 1 }, { unique: true });

module.exports = mongoose.model('ConstituencyResult', constituencyResultSchema);
