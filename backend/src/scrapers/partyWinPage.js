const cheerio = require('cheerio');
const { fetchPage } = require('./browser');

function parseConstituencyId(href) {
  // href like "candidateswise-S251.htm" or "candidateswise-S25100.htm"
  const match = href.match(/candidateswise-([A-Z0-9]+)\.htm/i);
  return match ? match[1] : null;
}

function parseConstituencyNumber(nameWithNum) {
  // "MEKLIGANJ(1)" → { name: "MEKLIGANJ", number: 1 }
  const match = nameWithNum.match(/^(.+?)\((\d+)\)$/);
  if (!match) return { name: nameWithNum.trim(), number: 0 };
  return { name: match[1].trim(), number: parseInt(match[2]) };
}

async function scrapePartyWinPage(baseUrl, partyId, stateCode, party) {
  const url = `${baseUrl}/partywisewinresult-${partyId}${stateCode}.htm`;
  const html = await fetchPage(url);
  const $ = cheerio.load(html);

  const constituencies = [];

  $('table tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    if (cells.length < 6) return;

    const constCell = cells.eq(1);
    const constHref = constCell.find('a').attr('href') || '';
    const constRawText = constCell.text().trim();
    const { name: constituencyName, number: constituencyNumber } = parseConstituencyNumber(constRawText);
    const constituencyId = parseConstituencyId(constHref) || `${stateCode}${constituencyNumber}`;

    const winnerCandidate = cells.eq(2).text().trim();
    const totalVotes = parseInt(cells.eq(3).text().replace(/,/g, '')) || 0;
    const margin = parseInt(cells.eq(4).text().replace(/,/g, '')) || 0;
    const roundsStatus = cells.eq(5).text().trim();

    if (!constituencyName) return;

    constituencies.push({
      constituencyId,
      constituencyName,
      constituencyNumber,
      winnerCandidate,
      totalVotes,
      margin,
      roundsStatus,
      winnerPartyAbbr: party.abbreviation,
      winnerPartyId: partyId,
      winnerPartyColor: party.color,
    });
  });

  return constituencies;
}

module.exports = { scrapePartyWinPage };
