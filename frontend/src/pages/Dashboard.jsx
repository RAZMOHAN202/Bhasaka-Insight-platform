import { useEffect, useState } from 'react';
import useApi from '../hooks/useApi';
import { healthApi } from '../services/api';
import { logout } from "../services/authService";

const ApiStatusBadge = ({ data, loading, error }) => {
  if (loading) return <span className="badge badge-amber">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse" />
      Connecting…
    </span>;
  if (error) return <span className="badge badge-red">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5" />
      API Offline
    </span>;
  if (data) return <span className="badge badge-green">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
      API Online
    </span>;
  return null;
};

const Dashboard = () => {
  const { data, loading: apiLoading, error, execute } = useApi(healthApi.check);

  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const safeResult = result || {};
  const summary = safeResult?.summary || {};
  const topIssues = Array.isArray(safeResult?.topIssues) ? safeResult.topIssues : [];
  const opportunities = Array.isArray(safeResult?.opportunities) ? safeResult.opportunities : [];
  const detailedIssues = safeResult?.detailedIssues || {};
  const scoreCards = [
    { label: "SEO", value: summary?.seoScore ?? safeResult?.seoScore ?? "-" },
    { label: "Performance", value: summary?.performanceScore ?? safeResult?.performanceScore ?? "-" },
    { label: "Security", value: summary?.securityScore ?? safeResult?.securityScore ?? "-" },
  ];

  useEffect(() => {
    execute();
  }, [execute]);

  const handleAnalyze = async () => {
    try {
      setLoading(true);
      setResult({});

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const responseData = await res.json();

      if (!responseData?.success) {
        console.error("API Error:", responseData?.error);
        setResult({});
        return;
      }

      const data = responseData?.data;
      console.log("API DATA:", data);

      setResult({
  ...data,
  url: url // 🔥 attach SAME url used in analyze
});
    } catch (err) {
      console.error(err);
      alert("Failed to analyze site");
      setResult({});
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
  try {
    if (!result) {
      alert("No report available");
      return;
    }

    
    console.log("URL:", url);
    const response = await fetch("http://localhost:5000/api/export", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(result),
});

    if (!response.ok) {
      throw new Error("Failed to generate Excel");
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);

    const contentDisposition = response.headers.get("Content-Disposition");

    let filename = "report.xlsx";

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?(.+)"?/);
      if (match?.[1]) {
        filename = match[1];
      }
    }

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename; // ✅ dynamic now
    a.click();

    window.URL.revokeObjectURL(downloadUrl);

  } catch (error) {
    console.error("Download failed", error);
    alert("Download failed");
  }
};

  return (
    <div className="space-y-8">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink leading-tight mb-1">
            Good morning
          </h1>
          <p className="text-ink-secondary text-sm">
            Here's what's happening with your AEM properties.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ApiStatusBadge data={data} loading={apiLoading} error={error} />
          <button className="btn-primary text-sm">
            Start Crawl
          </button>
          <button
            onClick={logout}
            className="px-3 py-2 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="card p-4 flex gap-3 items-center">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter website URL (e.g. https://example.com)"
          className="flex-1 border p-2 rounded-md"
        />

        <button
          className="btn-primary"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze"}
        </button>

        {result && Object.keys(result).length > 0 && (
        <button
          className="btn-primary"
          onClick={handleDownload}>
            Download Excel Report
        </button>
        )}

      </div>

      {loading && (
        <p className="text-sm text-gray-500">Analyzing...</p>
      )}

      {result && typeof result === "object" && (
        <>
          <section className="card p-4">
            <h3 className="font-semibold mb-3">Summary</h3>

            <div className="mb-4">
              <p className="text-sm text-ink-secondary">Overall Score</p>
              <p className="text-4xl font-semibold text-ink">
                {summary?.overallScore ?? safeResult?.overallScore ?? "-"}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {scoreCards.map((score) => (
                <div key={score.label} className="border rounded-md p-4">
                  <p className="text-sm text-ink-secondary">{score.label}</p>
                  <p className="text-2xl font-semibold text-ink">{score.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-4">
            <h3 className="font-semibold mb-3">Top Issues</h3>

            {topIssues.length > 0 ? (
              <ul className="space-y-3">
                {topIssues.slice(0, 5).map((issue, index) => (
                  <li key={`${issue.category}-${issue.message}-${index}`} className="border rounded-md p-3">
                    <p className="text-sm font-medium text-ink">{issue.message}</p>
                    <p className="text-xs text-ink-secondary mt-1">
                      {issue.category} - {issue.severity}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500 mt-2">
                No top issues found.
              </p>
            )}
          </section>

          <section className="card p-4">
            <h3 className="font-semibold mb-3">Opportunities</h3>

            {opportunities.length > 0 ? (
              <div className="space-y-4">
                {opportunities.map((opportunity, index) => (
                  <div key={`${opportunity.title || "opportunity"}-${index}`} className="border rounded-md p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <h4 className="font-semibold text-ink">
                        {opportunity.title || opportunity}
                      </h4>
                      {opportunity.priority && (
                        <span className="text-xs font-medium text-ink-secondary">
                          {opportunity.priority}
                        </span>
                      )}
                    </div>
                    {opportunity.impact && (
                      <p className="text-sm text-ink-secondary mt-2">{opportunity.impact}</p>
                    )}
                    {opportunity.recommendation && (
                      <p className="text-sm text-ink mt-2">{opportunity.recommendation}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 mt-2">
                No opportunities found.
              </p>
            )}
          </section>

          <section className="card p-4">
            <h3 className="font-semibold mb-3">Detailed Issues</h3>

            {["SEO", "Performance", "Security"].map((category) => {
              const categoryIssues = Array.isArray(detailedIssues[category])
                ? detailedIssues[category]
                : [];

              return (
                <div key={category} className="mb-5 last:mb-0">
                  <h4 className="font-semibold text-ink mb-2">{category}</h4>
                  {categoryIssues.length > 0 ? (
                    <ul className="space-y-2">
                      {categoryIssues.map((issue, index) => (
                        <li key={`${issue.id || issue.message}-${index}`} className="border rounded-md p-3">
                          <p className="text-sm font-medium text-ink">{issue.message}</p>
                          <p className="text-xs text-ink-secondary mt-1">{issue.severity}</p>
                          {issue.recommendation && (
                            <p className="text-sm text-ink-secondary mt-2">{issue.recommendation}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No {category} issues found.</p>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}

    </div>
  );
};

export default Dashboard;
