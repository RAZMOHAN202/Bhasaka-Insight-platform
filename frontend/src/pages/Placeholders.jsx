const ComingSoon = ({ title }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div
      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl mb-5"
      style={{ background: 'var(--grad)' }}
    >
      🚧
    </div>
    <h1 className="font-display text-3xl text-ink mb-2">{title}</h1>
    <p className="text-ink-secondary max-w-sm">
      This section is currently in development and will be available in a future release.
    </p>
  </div>
);

export const PagesPage = () => <ComingSoon title="Pages" />;
export const CrawlsPage = () => <ComingSoon title="Crawls" />;
export const ReportsPage = () => <ComingSoon title="Reports" />;
export const AnalyticsPage = () => <ComingSoon title="Analytics" />;
export const SettingsPage = () => <ComingSoon title="Settings" />;
