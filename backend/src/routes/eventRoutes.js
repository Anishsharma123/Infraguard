const express = require("express");
const router = express.Router();

const {
  ingestEvents,
  getEvents,
  getSecurityIncidents,
} = require("../controllers/eventController");

const agentAuth = require("../middleware/agentAuth");

router.post("/ingest", agentAuth, ingestEvents);
router.get("/incidents", getSecurityIncidents);
router.get("/", getEvents);

module.exports = router;