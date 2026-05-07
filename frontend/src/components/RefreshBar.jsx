export default function RefreshBar({ countdown, lastRefresh, onRefresh }) {
  const pct = ((30 - countdown) / 30) * 100;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t transition-colors duration-200
      bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
      <div
        className="h-0.5 bg-orange-500 transition-all duration-1000"
        style={{ width: `${pct}%` }}
      />
      <div className="flex items-center justify-between px-6 py-2 text-xs text-gray-500 dark:text-gray-400">
        <span>
          {lastRefresh
            ? `Last updated: ${lastRefresh.toLocaleTimeString()}`
            : 'Loading data...'}
        </span>
        <div className="flex items-center gap-3">
          <span>Refreshing in <strong className="text-orange-500">{countdown}s</strong></span>
          <button
            onClick={onRefresh}
            className="px-3 py-1 rounded transition-colors
              bg-gray-100 dark:bg-gray-800
              text-gray-600 dark:text-gray-300
              hover:bg-gray-200 dark:hover:bg-gray-700
              hover:text-gray-900 dark:hover:text-white"
          >
            Refresh now
          </button>
        </div>
      </div>
    </div>
  );
}
