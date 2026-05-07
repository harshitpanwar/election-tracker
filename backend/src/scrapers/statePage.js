const cheerio = require('cheerio');
const { fetchPage } = require('./browser');

function parsePartyId(href) {
  // href like "partywisewinresult-369S25.htm" → partyId "369", stateCode "S25"
  const match = href.match(/partywisewinresult-(\d+)([A-Z0-9]+)\.htm/i);
  if (!match) return { partyId: null };
  return { partyId: match[1] };
}

async function scrapeStatePage(baseUrl, stateCode) {
  const url = `${baseUrl}/partywiseresult-${stateCode}.htm`;
  const html = await fetchPage(url);
  const $ = cheerio.load(html);

  const parties = [];

  // Parse party color boxes at the top
  const colorMap = {};
  $('.grid-box').each((_, el) => {
    const abbr = $(el).find('h4').text().trim();
    const style = $(el).attr('style') || '';
    const colorMatch = style.match(/background-color:\s*(#[0-9a-fA-F]+|[a-z]+)/i);
    if (abbr && colorMatch) colorMap[abbr] = colorMatch[1];
  });

  // Parse party results table
  $('table tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    const fullName = cells.eq(0).text().trim();
    const wonCell = cells.eq(1);
    const wonLink = wonCell.find('a').attr('href') || '';
    const won = parseInt(wonCell.text().trim()) || 0;
    const leading = parseInt(cells.eq(2).text().trim()) || 0;
    const total = parseInt(cells.eq(3).text().trim()) || 0;

    if (!fullName || fullName === 'Total') return;

    const abbrMatch = fullName.match(/- ([A-Z()]+)$/);
    const abbreviation = abbrMatch ? abbrMatch[1] : fullName;
    const { partyId } = parsePartyId(wonLink);
    const color = colorMap[abbreviation] || '#888888';

    parties.push({ partyId, abbreviation, fullName, color, won, leading, total, wonLink });
  });

  return parties;
}

module.exports = { scrapeStatePage };
