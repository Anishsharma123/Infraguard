
const mongoose = require("mongoose");

const eventLogSchema = new mongoose.Schema(
  {
    // Machine from which the event was collected
    hostname: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    // Windows Event Viewer log name
    logName: {
      type: String,
      required: true,
      enum: [
        "System",
        "Application",
        "Security",
        "Directory Service",
        "DNS Server",
        "GroupPolicy",
        "Other",
      ],
      index: true,
    },

    // Windows Event ID, e.g. 4625
    eventId: {
      type: Number,
      required: true,
      index: true,
    },

    // Event severity
    level: {
      type: String,
      required: true,
      enum: ["Critical", "Error", "Warning", "Information", "Verbose"],
      index: true,
    },

    // Event source/provider
    source: {
      type: String,
      default: "Unknown",
      trim: true,
    },

    // Original Windows event message
    message: {
      type: String,
      required: true,
    },

    // Event occurrence time (not database insertion time)
    timeGenerated: {
      type: Date,
      required: true,
      index: true,
    },

    // Windows event record number
    recordId: {
      type: Number,
      required: true,
    },

    // Optional event category/task
    taskCategory: {
      type: String,
      default: "",
    },

    // Easy-to-understand explanation
    explanation: {
      type: String,
      default: "",
    },

    // Suggested troubleshooting action
    recommendation: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate collection of the same Windows event.
eventLogSchema.index(
  {
    hostname: 1,
    logName: 1,
    recordId: 1,
  },
  {
    unique: true,
  }
);

// Efficient filtering and sorting
eventLogSchema.index({
  hostname: 1,
  level: 1,
  timeGenerated: -1,
});

module.exports = mongoose.model("EventLog", eventLogSchema);
