
const mongoose = require("mongoose");

const serverSchema = new mongoose.Schema(
  {
    serverName: {
      type: String,
      required: true,
      trim: true,
    },

    hostname: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    ipAddress: {
      type: String,
      required: true,
      trim: true,
    },

    operatingSystem: {
      type: String,
      required: true,
    },

    serverType: {
      type: String,
      required: true,
      enum: [
        "Domain Controller",
        "File Server",
        "DNS Server",
        "DHCP Server",
        "Web Server",
        "Database Server",
        "Monitoring Server",
        "Other",
      ],
    },

    environment: {
      type: String,
      required: true,
      enum: [
        "On-Premises",
        "Azure",
        "AWS",
        "GCP",
      ],
    },

    location: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Online", "Offline", "Maintenance", "Unknown"],
      default: "Unknown",
    },

    description: {
      type: String,
      default: "",
    },

    lastSeen: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Server", serverSchema);
