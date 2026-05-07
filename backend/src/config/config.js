require('dotenv').config();

module.exports = {
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/election-tracker',
  port: parseInt(process.env.PORT) || 5000,
  electionBaseUrl: process.env.ELECTION_BASE_URL || 'https://results.eci.gov.in/ResultAcGenMay2026',
  pollIntervalMinutes: parseInt(process.env.POLL_INTERVAL_MINUTES) || 2,
};
