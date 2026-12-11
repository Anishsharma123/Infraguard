
const mongoose = require("mongoose");

const metricSchema = new mongoose.Schema(
  {
    serverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Server",
      required: true,
      index: true,
    },
    cpuUsage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    memoryUsage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    memoryTotalGB: Number,
    memoryUsedGB: Number,
    diskUsage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    diskTotalGB: Number,
    diskUsedGB: Number,
    uptimeSeconds: Number,
    collectedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

metricSchema.index({ serverId: 1, collectedAt: -1 });

module.exports = mongoose.model("Metric", metricSchema);
