const cheerio = require('cheerio');
const { fetchPage } = require('./browser');

// Maps SVG filename to a display name
const SVG_TO_STATE = {
  'assam': 'Assam',
  'kerala': 'Kerala',
  'pundecherry': 'Puducherry',
  'tamil-nadu': 'Tamil Nadu',
  'west-bangal': 'West Bengal',
};

function parseStateCode(href) {
  // href like "partywiseresult-S25.htm" → "S25"
  const match = href.match(/partywiseresult-([A-Z0-9]+)\.htm/i);
  return match ? match[1] : null;
}

function parseTotals(text) {
  // text like "292* /293" → { declared: 292, total: 293 }
  const match = text.replace(/\s/g, '').match(/(\d+)\*?\/(\d+)/);
  if (!match) return { declared: 0, total: 0 };
  return { declared: parseInt(match[1]), total: parseInt(match[2]) };
}

async function scrapeLandingPage(baseUrl) {
  const html = await fetchPage(`${baseUrl}/index.htm`);
  const $ = cheerio.load(html);

  const electionTitle = $('h1').first().text().trim();
  const states = [];

  $('.item').each((_, item) => {
    const svgSrc = $(item).find('.asmb-title img').attr('src') || '';
    const svgName = svgSrc.replace(/.*\//, '').replace('.svg', '').toLowerCase();
    const stateName = SVG_TO_STATE[svgName] || svgName;

    const detailHref = $(item).find('.detail-btn a').attr('href') || '';
    const stateCode = parseStateCode(detailHref);
    if (!stateCode) return;

    const totalsText = $(item).find('ul li span:last-child').text();
    const { declared, total } = parseTotals(totalsText);

    const parties = [];
    $(item).find('.pr-row').each((_, row) => {
      const cols = $(row).children('div');
      const abbr = cols.eq(0).text().trim();
      const leading = parseInt(cols.eq(1).text().trim()) || 0;
      const won = parseInt(cols.eq(2).text().trim()) || 0;
      if (abbr) parties.push({ abbreviation: abbr, leading, won, total: leading + won });
    });

    states.push({
      stateCode,
      stateName,
      svgName,
      totalConstituencies: total,
      resultsDeclared: declared,
      detailUrl: detailHref,
      parties,
    });
  });

  return { electionTitle, states };
}

module.exports = { scrapeLandingPage };
