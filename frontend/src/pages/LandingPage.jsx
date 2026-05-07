import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import IndiaMap from '../components/IndiaMap';
import StateCard from '../components/StateCard';
import RefreshBar from '../components/RefreshBar';
import ThemeToggle from '../components/ThemeToggle';
import { useRefreshTimer } from '../hooks/useRefreshTimer';
import { getStates, getMeta } from '../api/client';

export default function LandingPage() {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [statesData, metaData] = await Promise.all([getStates(), getMeta()]);
      setStates(statesData);
      setMeta(metaData);
      setError(null);
    } catch (err) {
      setError('Failed to load election data. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  const { countdown, lastRefresh, refresh } = useRefreshTimer(fetchData, 30);
  const activeStateCodes = states.map(s => s.stateCode);

  const stateColors = Object.fromEntries(
    states.map(s => {
      const leading = [...(s.parties || [])].sort((a, b) => (b.won + b.leading) - (a.won + a.leading))[0];
      return [s.stateCode, leading?.color || '#f97316'];
    })
  );

  return (
    <div className="min-h-screen pb-16 transition-colors duration-200" style={{ backgroundColor: 'var(--bg-main)' }}>
      {/* Header */}
      <header className="border-b px-6 py-4 sticky top-0 z-40 backdrop-blur-sm transition-colors duration-200
        border-gray-200 dark:border-gray-800"
        style={{ backgroundColor: 'var(--bg-header)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              🗳️ Election Results
            </h1>
            <p className="text-xs mt-0.5 text-gray-500 dark:text-gray-500">
              {meta?.electionTitle || 'Loading election data...'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {meta?.lastScraped && (
              <p className="text-xs text-gray-400 dark:text-gray-600 hidden sm:block">
                Scraped: {new Date(meta.lastScraped).toLocaleTimeString()}
              </p>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading && states.length === 0 && (
          <div className="flex items-center justify-center h-64">
            <div className="text-center text-gray-400">
              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p>Loading election results...</p>
            </div>
          </div>
        )}

        {error && states.length === 0 && (
          <div className="rounded-xl p-6 text-center border
            bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {states.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Map */}
            <div className="lg:w-1/2 xl:w-3/5">
              <div
                className="rounded-xl border overflow-hidden transition-colors duration-200
                  border-gray-200 dark:border-gray-800"
                style={{ backgroundColor: 'var(--bg-elevated)', height: '520px' }}
              >
                <div className="px-4 py-3 border-b flex items-center gap-2
                  border-gray-200 dark:border-gray-800">
                  <span className="w-2 h-2 rounded-full bg-orange-500" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {activeStateCodes.length} state{activeStateCodes.length !== 1 ? 's' : ''} with active elections
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-600 ml-2 hidden sm:inline">
                    — click a highlighted state
                  </span>
                </div>
                <IndiaMap
                  activeStateCodes={activeStateCodes}
                  stateColors={stateColors}
                  onStateClick={(code) => navigate(`/state/${code}`)}
                />
              </div>
            </div>

            {/* State cards */}
            <div className="lg:w-1/2 xl:w-2/5">
              <h2 className="text-xs font-semibold uppercase tracking-wider mb-4 text-gray-500 dark:text-gray-400">
                Active Elections
              </h2>
              <div className="space-y-4 overflow-y-auto pr-1" style={{ maxHeight: '520px' }}>
                {states.map(state => (
                  <StateCard key={state.stateCode} state={state} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <RefreshBar countdown={countdown} lastRefresh={lastRefresh} onRefresh={refresh} />
    </div>
  );
}
