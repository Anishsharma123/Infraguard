
const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const adManagementAgentAuth = require(
  "../middleware/adManagementAgentAuth"
);

const {
  createAction,
  getActions,
  approveAction,
  cancelAction,
  getNextAction,
  submitActionResult,
} = require("../controllers/adActionController");

// Administrator endpoints
router.post("/", adminAuth, createAction);
router.get("/", adminAuth, getActions);
router.post("/:id/approve", adminAuth, approveAction);
router.post("/:id/cancel", adminAuth, cancelAction);

// DC03 management-agent endpoints
router.get("/agent/next", adManagementAgentAuth, getNextAction);
router.post(
  "/agent/:id/result",
  adManagementAgentAuth,
  submitActionResult
);

module.exports = router;
