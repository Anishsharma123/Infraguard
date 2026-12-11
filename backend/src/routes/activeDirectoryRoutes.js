
const express = require("express");
const router = express.Router();

const {
  syncActiveDirectory,
  getActiveDirectory,
} = require("../controllers/activeDirectoryController");

const agentAuth = require("../middleware/agentAuth");

// DC03 agent sends inventory through this protected endpoint
router.post("/sync", agentAuth, syncActiveDirectory);

// Frontend retrieves the latest inventory
router.get("/", getActiveDirectory);

module.exports = router;
