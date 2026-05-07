const cron = require('node-cron');
const { scrapeLandingPage } = require('../scrapers/landingPage');
const { scrapeStatePage } = require('../scrapers/statePage');
const { scrapePartyWinPage } = require('../scrapers/partyWinPage');
const StateResult = require('../models/StateResult');
const ConstituencyResult = require('../models/ConstituencyResult');
const SyncMeta = require('../models/SyncMeta');
const config = require('../config/config');

async function runScrape() {
  console.log('[Poll] Starting scrape at', new Date().toISOString());

  await SyncMeta.findOneAndUpdate(
    { key: 'singleton' },
    { scrapeStatus: 'running', lastError: '' },
    { upsert: true }
  );

  try {
    const baseUrl = config.electionBaseUrl;

    // Step 1: Scrape landing page for state list + basic party tallies
    const { electionTitle, states } = await scrapeLandingPage(baseUrl);
    console.log(`[Poll] Found ${states.length} active states`);

    for (const stateData of states) {
      const { stateCode, stateName } = stateData;

      // Step 2: Scrape state detail page for full party info (IDs + colors)
      let detailedParties = [];
      try {
        detailedParties = await scrapeStatePage(baseUrl, stateCode);
        console.log(`[Poll] ${stateName}: ${detailedParties.length} parties found`);
      } catch (err) {
        console.error(`[Poll] Failed state page for ${stateName}:`, err.message);
        // Fall back to landing page party data
        detailedParties = stateData.parties.map(p => ({
          ...p,
          partyId: null,
          fullName: p.abbreviation,
          color: '#888888',
          wonLink: null,
        }));
      }

      // Merge landing page counts with detailed page info (detailed page has full name + color)
      const mergedParties = detailedParties.map(dp => {
        const lp = stateData.parties.find(p => p.abbreviation === dp.abbreviation);
        return {
          ...dp,
          won: dp.won || (lp ? lp.won : 0),
          leading: dp.leading || (lp ? lp.leading : 0),
          total: dp.total || (lp ? lp.total : 0),
        };
      });

      // Upsert state result
      await StateResult.findOneAndUpdate(
        { stateCode },
        {
          stateCode,
          stateName,
          svgName: stateData.svgName,
          totalConstituencies: stateData.totalConstituencies,
          resultsDeclared: stateData.resultsDeclared,
          parties: mergedParties,
          detailUrl: stateData.detailUrl,
          lastUpdated: new Date(),
        },
        { upsert: true, returnDocument: 'after' }
      );

      // Step 3: For each party with a partyId, scrape constituency-level wins
      for (const party of mergedParties) {
        if (!party.partyId) continue;
        try {
          const constituencies = await scrapePartyWinPage(baseUrl, party.partyId, stateCode, party);
          console.log(`[Poll] ${stateName} / ${party.abbreviation}: ${constituencies.length} constituencies`);

          for (const c of constituencies) {
            await ConstituencyResult.findOneAndUpdate(
              { stateCode, constituencyId: c.constituencyId },
              { ...c, stateCode, stateName, lastUpdated: new Date() },
              { upsert: true, returnDocument: 'after' }
            );
          }
        } catch (err) {
          console.error(`[Poll] Failed party win page ${party.abbreviation} / ${stateName}:`, err.message);
        }
      }
    }

    await SyncMeta.findOneAndUpdate(
      { key: 'singleton' },
      {
        lastScraped: new Date(),
        electionTitle,
        baseUrl,
        scrapeStatus: 'idle',
      },
      { upsert: true }
    );

    console.log('[Poll] Scrape complete at', new Date().toISOString());
  } catch (err) {
    console.error('[Poll] Scrape failed:', err.message);
    await SyncMeta.findOneAndUpdate(
      { key: 'singleton' },
      { scrapeStatus: 'failed', lastError: err.message },
      { upsert: true }
    );
  }
}

function startPolling(intervalMinutes) {
  // Run immediately on startup
  runScrape();

  // Then on schedule
  const cronExpr = `*/${intervalMinutes} * * * *`;
  cron.schedule(cronExpr, runScrape);
  console.log(`[Poll] Scheduler started — every ${intervalMinutes} minutes`);
}

module.exports = { startPolling, runScrape };
