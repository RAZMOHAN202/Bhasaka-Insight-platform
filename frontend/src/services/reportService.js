const API_URL = import.meta.env.VITE_API_URL;

// Fetch all reports
export const getReports = async () => {
  const res = await fetch(`${API_URL}/reports`);
  const data = await res.json();
  return data;
};

// Download Excel for a report
export const downloadReport = async (report) => {
  const res = await fetch(`${API_URL}/export`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(report),
  });

  const blob = await res.blob();

  // Get filename from header
  const disposition = res.headers.get("Content-Disposition");
  let filename = "report.xlsx";

  if (disposition && disposition.includes("filename=")) {
    filename = disposition.split("filename=")[1];
  }

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
};

export const deleteReport = async (id, role) => {
  const res = await fetch(`${API_URL}/reports/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "x-user-role": role, // 🔥 important
    },
  });

  return res.json();
};