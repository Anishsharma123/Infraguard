
const express = require("express");
const router = express.Router();

const {
  ingestMetrics,
  getLatestMetrics,
  getMetricHistory,
} = require("../controllers/metricController");

const agentAuth = require("../middleware/agentAuth");

// Monitoring agent sends metrics
router.post("/ingest", agentAuth, ingestMetrics);

// Get latest metrics for a server
router.get("/:serverId/latest", getLatestMetrics);

// Get historical metrics for a server
router.get("/:serverId/history", getMetricHistory);

module.exports = router;
