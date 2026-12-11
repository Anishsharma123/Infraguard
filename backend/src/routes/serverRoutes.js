
const express = require("express");

const router = express.Router();

const {
  createServer,
  getAllServers,
  getServerById,
  updateServer,
  deleteServer,
} = require("../controllers/serverController");

// Create server
router.post("/", createServer);

// Get all servers
router.get("/", getAllServers);

// Get single server
router.get("/:id", getServerById);

// Update server
router.put("/:id", updateServer);

// Delete server
router.delete("/:id", deleteServer);

module.exports = router;
