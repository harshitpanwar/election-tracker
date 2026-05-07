require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config/config');
const apiRoutes = require('./routes/api');
const { startPolling } = require('./jobs/pollJob');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log('[DB] Connected to MongoDB');
    app.listen(config.port, () => {
      console.log(`[Server] Running on http://localhost:${config.port}`);
      startPolling(config.pollIntervalMinutes);
    });
  })
  .catch(err => {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  });
