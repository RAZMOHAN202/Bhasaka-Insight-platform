const mongoose = require('mongoose');
const os = require('os');

const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AEM Insight Platform API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
};

const getDetailedHealth = (req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbState[mongoose.connection.readyState] || 'unknown';

  const uptimeSeconds = process.uptime();
  const memUsage = process.memoryUsage();

  res.status(200).json({
    success: true,
    message: 'Detailed health check',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      api: { status: 'healthy', uptime: `${Math.floor(uptimeSeconds)}s` },
      database: { status: dbStatus === 'connected' ? 'healthy' : 'unhealthy', state: dbStatus },
    },
    system: {
      platform: os.platform(),
      nodeVersion: process.version,
      memory: {
        used: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      },
      cpus: os.cpus().length,
    },
  });
};

module.exports = { getHealth, getDetailedHealth };
