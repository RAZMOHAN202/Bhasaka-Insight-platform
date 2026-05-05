const Report = require('../models/report.model');
const mongoose = require('mongoose');

const getReports = async (_req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(200).json({
      success: true,
      data: [],
    });
  }

  const reports = await Report.find().sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    data: reports,
  });
};

const deleteReport = async (req, res) => {
  try {
    // TEMP role check (frontend header)
    const role = req.headers['x-user-role'];

    if (role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'MongoDB is not connected',
      });
    }

    const { id } = req.params;

    await Report.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Report deleted',
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { getReports, deleteReport };