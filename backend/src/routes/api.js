const express = require('express');
const router = express.Router();
const StateResult = require('../models/StateResult');
const ConstituencyResult = require('../models/ConstituencyResult');
const SyncMeta = require('../models/SyncMeta');

// GET /api/meta — last scrape time, election title, status
router.get('/meta', async (req, res) => {
  try {
    const meta = await SyncMeta.findOne({ key: 'singleton' }).lean();
    res.json(meta || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/states — all active states with party tallies
router.get('/states', async (req, res) => {
  try {
    const states = await StateResult.find({}).lean();
    res.json(states);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/states/:stateCode — single state with party tallies
router.get('/states/:stateCode', async (req, res) => {
  try {
    const state = await StateResult.findOne({ stateCode: req.params.stateCode }).lean();
    if (!state) return res.status(404).json({ error: 'State not found' });
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/states/:stateCode/constituencies — paginated, filterable, sortable
// Query params:
//   page, limit         — pagination
//   parties             — comma-separated abbreviations to filter (e.g. BJP,AITC)
//   sortBy=margin       — sort field (only 'margin' supported)
//   sortOrder=desc|asc  — sort direction
router.get('/states/:stateCode/constituencies', async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const filter = { stateCode: req.params.stateCode };
    if (req.query.parties) {
      const list = req.query.parties.split(',').map(p => p.trim()).filter(Boolean);
      if (list.length) filter.winnerPartyAbbr = { $in: list };
    }

    const sort = req.query.sortBy === 'margin'
      ? { margin: req.query.sortOrder === 'asc' ? 1 : -1 }
      : { constituencyNumber: 1 };

    const [constituencies, total] = await Promise.all([
      ConstituencyResult.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      ConstituencyResult.countDocuments(filter),
    ]);

    res.json({
      constituencies,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
