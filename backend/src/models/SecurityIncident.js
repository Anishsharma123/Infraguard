
const mongoose = require("mongoose");

const securityIncidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    hostname: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
    },

    ruleId: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      enum: [
        "Authentication",
        "Account Security",
        "Privilege Monitoring",
        "System Security",
        "Other",
      ],
      default: "Other",
    },

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Low",
      index: true,
    },

    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    status: {
      type: String,
      enum: ["Open", "Investigating", "Resolved"],
      default: "Open",
      index: true,
    },

    occurrences: {
      type: Number,
      default: 1,
    },

    firstSeen: {
      type: Date,
      required: true,
    },

    lastSeen: {
      type: Date,
      required: true,
    },

    recommendation: {
      type: String,
      default: "",
    },

    evidence: [
      {
        eventId: Number,
        logName: String,
        source: String,
        recordId: Number,
        timeGenerated: Date,
        message: String,
      },
    ],

    fingerprint: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

securityIncidentSchema.index({
  hostname: 1,
  severity: 1,
  status: 1,
});

securityIncidentSchema.index({
  lastSeen: -1,
});

module.exports = mongoose.model(
  "SecurityIncident",
  securityIncidentSchema
);
