
const mongoose = require("mongoose");
const Metric = require("../models/Metric");
const Server = require("../models/Server");

// ==========================================
// 1. INGEST MONITORING DATA FROM DC03
// ==========================================

const ingestMetrics = async (req, res) => {
  try {
    const {
      hostname,
      cpuUsage,
      memoryUsage,
      memoryTotalGB,
      memoryUsedGB,
      diskUsage,
      diskTotalGB,
      diskUsedGB,
      uptimeSeconds,
    } = req.body;

    if (!hostname) {
      return res.status(400).json({
        success: false,
        message: "Hostname is required",
      });
    }

    const percentageFields = {
      cpuUsage,
      memoryUsage,
      diskUsage,
    };

    for (const [field, value] of Object.entries(percentageFields)) {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a number between 0 and 100`,
        });
      }
    }

    const server = await Server.findOne({
      hostname: hostname.trim().toLowerCase(),
    });

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server is not registered in inventory",
      });
    }

    const metric = await Metric.create({
      serverId: server._id,
      cpuUsage,
      memoryUsage,
      memoryTotalGB,
      memoryUsedGB,
      diskUsage,
      diskTotalGB,
      diskUsedGB,
      uptimeSeconds,
      collectedAt: new Date(),
    });

    await Server.findByIdAndUpdate(server._id, {
      status: "Online",
      lastSeen: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Monitoring data received successfully",
      data: metric,
    });
  } catch (error) {
    console.error("Metrics ingestion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to receive monitoring data",
      error: error.message,
    });
  }
};

// ==========================================
// 2. GET LATEST METRICS FOR A SERVER
// ==========================================

const getLatestMetrics = async (req, res) => {
  try {
    const { serverId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(serverId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid server ID",
      });
    }

    const server = await Server.findById(serverId);

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found",
      });
    }

    const metric = await Metric.findOne({
      serverId: server._id,
    }).sort({ collectedAt: -1 });

    if (!metric) {
      return res.status(404).json({
        success: false,
        message: "No monitoring data found for this server",
      });
    }

    return res.status(200).json({
      success: true,
      data: metric,
    });
  } catch (error) {
    console.error("Latest metrics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve latest metrics",
    });
  }
};

// ==========================================
// 3. GET HISTORICAL METRICS FOR A SERVER
// ==========================================

const getMetricHistory = async (req, res) => {
  try {
    const { serverId } = req.params;
    const { range = "24h" } = req.query;

    const validRanges = {
      "1h": 60 * 60 * 1000,
      "6h": 6 * 60 * 60 * 1000,
      "24h": 24 * 60 * 60 * 1000,
    };

    if (!mongoose.Types.ObjectId.isValid(serverId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid server ID",
      });
    }

    if (!validRanges[range]) {
      return res.status(400).json({
        success: false,
        message: "Invalid range. Use 1h, 6h or 24h",
      });
    }

    const server = await Server.findById(serverId);

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found",
      });
    }

    const startTime = new Date(
      Date.now() - validRanges[range]
    );

    const history = await Metric.find({
      serverId: server._id,
      collectedAt: {
        $gte: startTime,
      },
    })
      .sort({ collectedAt: 1 })
      .limit(500)
      .select(
        "cpuUsage memoryUsage diskUsage memoryTotalGB memoryUsedGB diskTotalGB diskUsedGB uptimeSeconds collectedAt"
      )
      .lean();

    return res.status(200).json({
      success: true,
      count: history.length,
      range,
      data: history,
    });
  } catch (error) {
    console.error("Metric history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve metric history",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  ingestMetrics,
  getLatestMetrics,
  getMetricHistory,
};
