
const Server = require("../models/Server");

// CREATE SERVER
const createServer = async (req, res) => {
  try {
    const {
      serverName,
      hostname,
      ipAddress,
      operatingSystem,
      serverType,
      environment,
      location,
      description,
    } = req.body;

    if (
      !serverName ||
      !hostname ||
      !ipAddress ||
      !operatingSystem ||
      !serverType ||
      !environment ||
      !location
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required server details",
      });
    }

    const existingServer = await Server.findOne({
      $or: [
        { hostname: hostname.trim().toLowerCase() },
        { ipAddress: ipAddress.trim() },
      ],
    });

    if (existingServer) {
      return res.status(409).json({
        success: false,
        message: "Server hostname or IP already exists",
      });
    }

    const server = await Server.create({
      serverName,
      hostname,
      ipAddress,
      operatingSystem,
      serverType,
      environment,
      location,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Server registered successfully",
      data: server,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to register server",
      error: error.message,
    });
  }
};


// GET ALL SERVERS
const getAllServers = async (req, res) => {
  try {
    const servers = await Server.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: servers.length,
      data: servers,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve servers",
      error: error.message,
    });
  }
};


// GET SINGLE SERVER
const getServerById = async (req, res) => {
  try {
    const server = await Server.findById(req.params.id);

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found",
      });
    }

    res.status(200).json({
      success: true,
      data: server,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid server ID",
    });
  }
};


// UPDATE SERVER
const updateServer = async (req, res) => {
  try {
    const allowedFields = [
      "serverName",
      "hostname",
      "ipAddress",
      "operatingSystem",
      "serverType",
      "environment",
      "location",
      "description",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (updates.hostname) {
      updates.hostname = updates.hostname.trim().toLowerCase();
    }

    if (updates.ipAddress) {
      updates.ipAddress = updates.ipAddress.trim();
    }

    const duplicate = await Server.findOne({
      _id: { $ne: req.params.id },
      $or: [
        ...(updates.hostname ? [{ hostname: updates.hostname }] : []),
        ...(updates.ipAddress ? [{ ipAddress: updates.ipAddress }] : []),
      ],
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Another server already uses this hostname or IP",
      });
    }

    const server = await Server.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Server updated successfully",
      data: server,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update server",
      error: error.message,
    });
  }
};


// DELETE SERVER
const deleteServer = async (req, res) => {
  try {
    const server = await Server.findByIdAndDelete(req.params.id);

    if (!server) {
      return res.status(404).json({
        success: false,
        message: "Server not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Server deleted successfully",
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid server ID",
    });
  }
};


module.exports = {
  createServer,
  getAllServers,
  getServerById,
  updateServer,
  deleteServer,
};
