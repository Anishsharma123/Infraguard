
const mongoose = require("mongoose");

const ADActionSchema = new mongoose.Schema(
  {
    domain: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      default: "contoso.com",
    },

    actionType: {
      type: String,
      required: true,
      enum: [
        "CREATE_USER",
        "ENABLE_USER",
        "DISABLE_USER",
        "UNLOCK_USER",
        "RESET_PASSWORD",
        "MOVE_USER",

        "CREATE_GROUP",
        "DELETE_GROUP",
        "ADD_GROUP_MEMBER",
        "REMOVE_GROUP_MEMBER",

        "CREATE_OU",
        "RENAME_OU",
        "MOVE_OU",
        "DELETE_OU",

        "CREATE_GPO",
        "LINK_GPO",
        "UNLINK_GPO",
      ],
    },

    // Validated parameters for the requested operation.
    // Never store account passwords in this document.
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "PendingApproval",
        "Queued",
        "Executing",
        "Succeeded",
        "Failed",
        "Cancelled",
      ],
      default: "PendingApproval",
      index: true,
    },

    requestedBy: {
      type: String,
      default: "Unknown",
      trim: true,
    },

    approvedBy: {
      type: String,
      default: "",
      trim: true,
    },

    executedBy: {
      type: String,
      default: "",
      trim: true,
    },

    result: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    error: {
      type: String,
      default: "",
    },

    requestedAt: {
      type: Date,
      default: Date.now,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 15 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  }
);

ADActionSchema.index({ domain: 1, status: 1, requestedAt: 1 });
ADActionSchema.index({ actionType: 1, requestedAt: -1 });

module.exports = mongoose.model("ADAction", ADActionSchema);
