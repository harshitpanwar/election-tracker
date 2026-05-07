import { useNavigate } from 'react-router-dom';

export default function StateCard({ state }) {
  const navigate = useNavigate();
  const topParties = state.parties.slice(0, 5);

  return (
    <div
      onClick={() => navigate(`/state/${state.stateCode}`)}
      className="rounded-xl p-5 cursor-pointer transition-all duration-200 group border
        bg-white dark:bg-gray-900
        border-gray-200 dark:border-gray-800
        hover:border-orange-400 dark:hover:border-orange-500
        hover:shadow-md dark:hover:bg-gray-800"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold transition-colors
          text-gray-900 dark:text-white
          group-hover:text-orange-600 dark:group-hover:text-orange-400">
          {state.stateName}
        </h3>
        <span className="text-xs px-2 py-1 rounded
          bg-gray-100 dark:bg-gray-800
          text-gray-500 dark:text-gray-400">
          {state.resultsDeclared}/{state.totalConstituencies} seats
        </span>
      </div>

      {/* Party color bar */}
      <div className="flex h-2 rounded-full overflow-hidden mb-4 bg-gray-100 dark:bg-gray-800">
        {topParties.map(p => (
          <div
            key={p.abbreviation}
            style={{
              width: `${(p.total / (state.totalConstituencies || 1)) * 100}%`,
              backgroundColor: p.color || '#888',
            }}
            title={`${p.abbreviation}: ${p.total}`}
          />
        ))}
      </div>

      <div className="space-y-1.5">
        {topParties.map(p => (
          <div key={p.abbreviation} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: p.color || '#888' }}
              />
              <span className="font-medium text-gray-700 dark:text-gray-300">{p.abbreviation}</span>
            </div>
            <div className="flex gap-4 text-xs">
              {p.leading > 0 && (
                <span className="text-yellow-500 dark:text-yellow-400">+{p.leading} leading</span>
              )}
              <span className="font-semibold text-gray-900 dark:text-white">{p.won} won</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 text-xs text-right text-orange-500 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300">
        View details →
      </div>
    </div>
  );
}
