import { useEffect, useState } from "react";
import { getReports, downloadReport } from "../services/reportService";
import { deleteReport } from "../services/reportService";
import { useAuth } from "../context/AuthContext";

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const { role } = useAuth();
  
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await getReports();
      setReports(res.data || []);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  if (loading) {
    return <p className="p-6">Loading reports...</p>;
  }

  if (!reports.length) {
    return <p className="p-6">No reports available yet</p>;
  }

  const handleDelete = async (id) => {
    console.log("DELETE CLICKED:", id);
  if (!confirm("Are you sure you want to delete this report?")) return;

  try {
    await deleteReport(id, role);

    // refresh list
    fetchReports();
  } catch (err) {
    console.error("Delete failed", err);
  }
};

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Reports History</h2>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Website</th>
              <th className="p-3">Score</th>
              <th className="p-3">Generated On</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {reports.map((report) => (
              <tr key={report._id} className="border-t">
                <td className="p-3">{report.domain}</td>
                <td className="p-3">
                  {report.summary?.overallScore || "-"}
                </td>
                <td className="p-3">{formatDate(report.createdAt)}</td>
                <td className="p-3">
                  <button
                    onClick={() => downloadReport(report)}
                    className="px-4 py-1 text-white rounded-md"
                    style={{
                      background:
                        "linear-gradient(135deg, #F59E0B 0%, #EC4899 55%, #BE185D 100%)",
                    }}
                  >
                    Download
                  </button>
                  </td>
                  {/* DELETE (Admin only) */}
                  <td className="p-3">
                   {role === "admin" && (
                  <button
                      onClick={() => handleDelete(report._id)}
                      className="px-3 py-1 bg-red-500 text-white rounded-md"
                      style={{
                      background:
                        "linear-gradient(135deg, #F59E0B 0%, #EC4899 55%, #BE185D 100%)",
                    }}
                  >
                      Delete
                  </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}