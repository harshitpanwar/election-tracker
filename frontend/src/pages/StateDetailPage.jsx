import { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import RefreshBar from '../components/RefreshBar';
import ThemeToggle from '../components/ThemeToggle';
import { useRefreshTimer } from '../hooks/useRefreshTimer';
import { getState, getConstituencies } from '../api/client';

const ITEMS_PER_PAGE = 20;

function PartyTallyBar({ parties, total }) {
  return (
    <div className="flex h-3 rounded-full overflow-hidden mb-1 bg-gray-100 dark:bg-gray-800">
      {parties.map(p => (
        <div
          key={p.abbreviation}
          style={{
            width: `${(p.total / (total || 1)) * 100}%`,
            backgroundColor: p.color || '#888',
          }}
          title={`${p.abbreviation}: ${p.total}`}
        />
      ))}
    </div>
  );
}

function PartyGrid({ parties }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
      {parties.map(p => (
        <div
          key={p.abbreviation}
          className="rounded-lg p-3 text-center border"
          style={{
            backgroundColor: `${p.color}22`,
            borderColor: `${p.color}55`,
          }}
        >
          <div className="text-xl font-bold text-gray-900 dark:text-white">{p.total}</div>
          <div className="text-sm font-semibold mt-0.5" style={{ color: p.color }}>
            {p.abbreviation}
          </div>
          {p.leading > 0 && (
            <div className="text-xs text-yellow-500 dark:text-yellow-400 mt-0.5">
              +{p.leading} leading
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// null → desc → asc → null (3-state cycle)
const MARGIN_CYCLE = { null: 'desc', desc: 'asc', asc: null };

function SortIcon({ dir }) {
  if (dir === 'desc') return <span className="ml-1 text-orange-500">↓</span>;
  if (dir === 'asc')  return <span className="ml-1 text-orange-500">↑</span>;
  return <span className="ml-1 opacity-30">↕</span>;
}

function ConstituencyTable({ stateCode, topParties }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ constituencies: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [selectedParties, setSelectedParties] = useState(new Set());
  const [marginSort, setMarginSort] = useState(null); // null | 'desc' | 'asc'

  const topN = topParties.slice(0, 3);

  const toggleParty = (abbr) => {
    setPage(1);
    setSelectedParties(prev => {
      const next = new Set(prev);
      next.has(abbr) ? next.delete(abbr) : next.add(abbr);
      return next;
    });
  };

  const cycleMarginSort = () => {
    setPage(1);
    setMarginSort(s => MARGIN_CYCLE[s]);
  };

  // Derive a stable string so the effect fires reliably on Set changes
  const partiesKey = [...selectedParties].sort().join(',');

  useEffect(() => {
    setLoading(true);
    const filters = {};
    if (partiesKey) filters.parties = partiesKey;
    if (marginSort) { filters.sortBy = 'margin'; filters.sortOrder = marginSort; }

    getConstituencies(stateCode, page, ITEMS_PER_PAGE, filters)
      .then(result => setData(result))
      .finally(() => setLoading(false));
  }, [stateCode, page, partiesKey, marginSort]);

  const { constituencies, pagination } = data;
  const hasFilter = selectedParties.size > 0;

  return (
    <div>
      {/* Active filter chips */}
      {hasFilter && (
        <div className="flex items-center gap-2 mb-3 text-xs">
          <span className="text-gray-500 dark:text-gray-400">Filtering:</span>
          {[...selectedParties].map(abbr => {
            const p = topN.find(p => p.abbreviation === abbr);
            return (
              <button
                key={abbr}
                onClick={() => toggleParty(abbr)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${p?.color}33`, color: p?.color, border: `1px solid ${p?.color}88` }}
              >
                {abbr} ✕
              </button>
            );
          })}
          <button
            onClick={() => { setSelectedParties(new Set()); setPage(1); }}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 underline ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border transition-colors duration-200
        border-gray-200 dark:border-gray-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b transition-colors duration-200
              border-gray-200 dark:border-gray-800
              bg-gray-50 dark:bg-gray-900">
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400 w-8">#</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Constituency</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Winning Candidate</th>

              {/* Party columns — clickable to filter */}
              {topN.map(p => {
                const active = selectedParties.has(p.abbreviation);
                return (
                  <th
                    key={p.abbreviation}
                    onClick={() => toggleParty(p.abbreviation)}
                    title={active ? `Remove ${p.abbreviation} filter` : `Filter by ${p.abbreviation}`}
                    className="text-center px-4 py-3 font-semibold cursor-pointer select-none transition-all"
                    style={{
                      color: p.color,
                      backgroundColor: active ? `${p.color}22` : 'transparent',
                      boxShadow: active ? `inset 0 -2px 0 ${p.color}` : 'none',
                    }}
                  >
                    {p.abbreviation}
                    {active && <span className="ml-1 text-xs">✓</span>}
                  </th>
                );
              })}

              {/* Margin column — clickable to sort */}
              <th
                onClick={cycleMarginSort}
                title="Sort by vote margin"
                className="text-center px-4 py-3 font-medium cursor-pointer select-none transition-colors
                  text-gray-500 dark:text-gray-400 hover:text-orange-500 dark:hover:text-orange-400"
              >
                Margin <SortIcon dir={marginSort} />
              </th>
              <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Rounds</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6 + topN.length} className="text-center py-12 text-gray-400">
                  <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  Loading...
                </td>
              </tr>
            ) : constituencies.length === 0 ? (
              <tr>
                <td colSpan={6 + topN.length} className="text-center py-12 text-gray-400 dark:text-gray-500">
                  No constituencies match the current filter.
                </td>
              </tr>
            ) : (
              constituencies.map((c, i) => {
                const rowBase = (page - 1) * ITEMS_PER_PAGE;
                return (
                  <tr
                    key={c.constituencyId}
                    className="border-b transition-colors duration-150
                      border-gray-100 dark:border-gray-800/50
                      hover:bg-gray-50 dark:hover:bg-gray-800/30"
                  >
                    <td className="px-4 py-3 text-xs text-gray-400 dark:text-gray-600">{rowBase + i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: c.winnerPartyColor || '#888' }}
                        />
                        <span className="font-medium text-gray-900 dark:text-white">{c.constituencyName}</span>
                        <span className="text-xs text-gray-400 dark:text-gray-600">({c.constituencyNumber})</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.winnerCandidate}</td>
                    {topN.map(p => (
                      <td key={p.abbreviation} className="px-4 py-3 text-center">
                        {c.winnerPartyAbbr === p.abbreviation ? (
                          <span
                            className="inline-block px-2 py-0.5 rounded text-xs font-semibold"
                            style={{ backgroundColor: `${p.color}33`, color: p.color }}
                          >
                            Won
                          </span>
                        ) : (
                          <span className="text-gray-300 dark:text-gray-700">—</span>
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center font-mono text-xs text-green-600 dark:text-green-400">
                      {c.margin.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-gray-400 dark:text-gray-500">
                      {c.roundsStatus}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-gray-500 dark:text-gray-500">
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(page * ITEMS_PER_PAGE, pagination.total)} of {pagination.total} constituencies
            {hasFilter && ' (filtered)'}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed
                bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300
                hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              ← Prev
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(n => n === 1 || n === pagination.totalPages || Math.abs(n - page) <= 1)
              .reduce((acc, n, idx, arr) => {
                if (idx > 0 && n - arr[idx - 1] > 1) acc.push('...');
                acc.push(n);
                return acc;
              }, [])
              .map((item, idx) =>
                item === '...' ? (
                  <span key={`e-${idx}`} className="px-3 py-1.5 text-gray-400">…</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item)}
                    className={`px-3 py-1.5 rounded transition-colors ${
                      page === item
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            <button
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="px-3 py-1.5 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed
                bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300
                hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function StateDetailPage() {
  const { stateCode } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const data = await getState(stateCode);
      setState(data);
      setError(null);
    } catch (err) {
      setError(err.response?.status === 404 ? 'State not found.' : 'Failed to load state data.');
    } finally {
      setLoading(false);
    }
  }, [stateCode]);

  const { countdown, lastRefresh, refresh } = useRefreshTimer(fetchData, 30);

  if (loading && !state) {
    return (
      <div className="min-h-screen flex items-center justify-center transition-colors duration-200"
        style={{ backgroundColor: 'var(--bg-main)' }}>
        <div className="text-center text-gray-400">
          <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Loading election results...</p>
        </div>
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-main)' }}>
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button onClick={() => navigate('/')} className="text-orange-500 hover:underline">
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  const sortedParties = [...(state?.parties || [])].sort((a, b) => b.total - a.total);
  const topParties = sortedParties.slice(0, 3);

  return (
    <div className="min-h-screen pb-20 transition-colors duration-200"
      style={{ backgroundColor: 'var(--bg-main)' }}>
      {/* Header */}
      <header className="border-b px-6 py-4 sticky top-0 z-40 backdrop-blur-sm transition-colors duration-200
        border-gray-200 dark:border-gray-800"
        style={{ backgroundColor: 'var(--bg-header)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-start justify-between">
            <div>
              <button
                onClick={() => navigate('/')}
                className="text-sm mb-2 flex items-center gap-1 transition-colors
                  text-gray-400 dark:text-gray-500 hover:text-orange-500 dark:hover:text-orange-400"
              >
                ← Back to all states
              </button>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{state.stateName}</h1>
              <p className="text-sm mt-1 text-gray-500">
                {state.resultsDeclared} of {state.totalConstituencies} constituencies declared
              </p>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs text-gray-400 hidden sm:block">
                {new Date(state.lastUpdated).toLocaleString()}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Party tally */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider mb-4 text-gray-500 dark:text-gray-400">
            Party-wise Results
          </h2>
          <PartyTallyBar parties={sortedParties} total={state.totalConstituencies} />
          <div className="flex gap-3 flex-wrap text-xs text-gray-500 mb-5">
            {sortedParties.map(p => (
              <span key={p.abbreviation} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                {p.abbreviation} {((p.total / (state.totalConstituencies || 1)) * 100).toFixed(1)}%
              </span>
            ))}
          </div>
          <PartyGrid parties={sortedParties} />
        </section>

        {/* Constituency table */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Constituency-wise Results
            </h2>
            <div className="flex gap-3 text-xs">
              {topParties.map(p => (
                <span key={p.abbreviation} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span style={{ color: p.color }}>{p.abbreviation}</span>
                  <span className="text-gray-400 dark:text-gray-600">col</span>
                </span>
              ))}
            </div>
          </div>
          <ConstituencyTable stateCode={stateCode} topParties={topParties} />
        </section>
      </div>

      <RefreshBar countdown={countdown} lastRefresh={lastRefresh} onRefresh={refresh} />
    </div>
  );
}
