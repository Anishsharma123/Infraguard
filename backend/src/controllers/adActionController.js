
const mongoose = require("mongoose");
const ADAction = require("../models/ADAction");

const ALLOWED_ACTIONS = [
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
];

const containsSecret = (value) => {
  if (!value || typeof value !== "object") return false;

  for (const [key, item] of Object.entries(value)) {
    if (
      /password|secret|token|credential/i.test(key)
    ) {
      return true;
    }

    if (item && typeof item === "object" && containsSecret(item)) {
      return true;
    }
  }

  return false;
};

// Administrator submits a new action
exports.createAction = async (req, res) => {
  try {
    const { actionType, payload } = req.body;

    if (!ALLOWED_ACTIONS.includes(actionType)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported AD action.",
      });
    }

    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid payload object is required.",
      });
    }

    if (containsSecret(payload)) {
      return res.status(400).json({
        success: false,
        message:
          "Passwords, credentials, tokens and secrets cannot be stored in AD action requests.",
      });
    }

    const action = await ADAction.create({
      domain: "contoso.com",
      actionType,
      payload,
      requestedBy: "Lab Administrator",
      status: "PendingApproval",
    });

    res.status(201).json({
      success: true,
      message: "AD action submitted for approval.",
      action,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create AD action.",
      error: error.message,
    });
  }
};

// Get recent action history
exports.getActions = async (req, res) => {
  try {
    const actions = await ADAction.find({ domain: "contoso.com" })
      .select("-payload")
      .sort({ requestedAt: -1 })
      .limit(50)
      .lean();

    res.json({
      success: true,
      count: actions.length,
      actions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve AD actions.",
      error: error.message,
    });
  }
};

// Approve an action and place it in the agent queue
exports.approveAction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action ID.",
      });
    }

    const action = await ADAction.findOneAndUpdate(
      {
        _id: id,
        domain: "contoso.com",
        status: "PendingApproval",
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          status: "Queued",
          approvedBy: "Lab Administrator",
          approvedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!action) {
      return res.status(404).json({
        success: false,
        message:
          "Action not found, expired, or no longer awaiting approval.",
      });
    }

    res.json({
      success: true,
      message: "Action approved and queued for the DC agent.",
      action,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to approve AD action.",
      error: error.message,
    });
  }
};

// Cancel an action that has not started
exports.cancelAction = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action ID.",
      });
    }

    const action = await ADAction.findOneAndUpdate(
      {
        _id: id,
        domain: "contoso.com",
        status: { $in: ["PendingApproval", "Queued"] },
      },
      {
        $set: { status: "Cancelled" },
      },
      { new: true }
    );

    if (!action) {
      return res.status(404).json({
        success: false,
        message: "Action cannot be cancelled.",
      });
    }

    res.json({
      success: true,
      message: "Action cancelled.",
      action,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to cancel action.",
      error: error.message,
    });
  }
};

// DC03 agent claims the next approved action
exports.getNextAction = async (req, res) => {
  try {
    const action = await ADAction.findOneAndUpdate(
      {
        domain: "contoso.com",
        status: "Queued",
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          status: "Executing",
          startedAt: new Date(),
          executedBy: "DC03 Management Agent",
        },
      },
      {
        new: true,
        sort: { requestedAt: 1 },
      }
    ).lean();

    if (!action) {
      return res.json({
        success: true,
        action: null,
        message: "No approved actions are waiting.",
      });
    }

    res.json({
      success: true,
      action: {
        id: action._id,
        actionType: action.actionType,
        domain: action.domain,
        payload: action.payload,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve queued action.",
    });
  }
};

// DC03 agent reports the execution result
exports.submitActionResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, result, error } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action ID.",
      });
    }

    if (!["Succeeded", "Failed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Result status must be Succeeded or Failed.",
      });
    }

    const action = await ADAction.findOneAndUpdate(
      {
        _id: id,
        domain: "contoso.com",
        status: "Executing",
      },
      {
        $set: {
          status,
          result: result ?? null,
          error: typeof error === "string" ? error.slice(0, 2000) : "",
          completedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!action) {
      return res.status(404).json({
        success: false,
        message: "Executing action was not found.",
      });
    }

    res.json({
      success: true,
      message: "Action result recorded.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to record action result.",
    });
  }
};
