
const ActiveDirectory = require("../models/ActiveDirectory");

// Receive and save Active Directory inventory from the DC agent
const syncActiveDirectory = async (req, res) => {
  try {
    const {
      domain,
      domainController,
      domainInfo,
      domainControllers,
      organizationalUnits,
      users,
      groups,
      computers,
      groupPolicies,
    } = req.body;

    if (!domain) {
      return res.status(400).json({
        success: false,
        message: "Domain name is required.",
      });
    }

    const inventory = await ActiveDirectory.findOneAndUpdate(
      { domain: domain.toLowerCase().trim() },
      {
        $set: {
          domainController: domainController || "",
          domainInfo: domainInfo || {},
          domainControllers: domainControllers || [],
          organizationalUnits: organizationalUnits || [],
          users: users || [],
          groups: groups || [],
          computers: computers || [],
          groupPolicies: groupPolicies || [],
          lastSynced: new Date(),
          syncStatus: "Success",
          syncError: "",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Active Directory inventory synchronized successfully.",
      summary: {
        domain: inventory.domain,
        domainControllers: inventory.domainControllers.length,
        organizationalUnits: inventory.organizationalUnits.length,
        users: inventory.users.length,
        groups: inventory.groups.length,
        computers: inventory.computers.length,
        groupPolicies: inventory.groupPolicies.length,
        lastSynced: inventory.lastSynced,
      },
    });
  } catch (error) {
    console.error("Active Directory sync error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to synchronize Active Directory inventory.",
      error: error.message,
    });
  }
};

// Retrieve the latest Active Directory inventory
const getActiveDirectory = async (req, res) => {
  try {
    const domain = req.query.domain || "contoso.com";

    const inventory = await ActiveDirectory.findOne({
      domain: domain.toLowerCase().trim(),
    }).lean();

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "No Active Directory inventory found. Run a sync first.",
      });
    }

    return res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    console.error("Active Directory retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve Active Directory inventory.",
      error: error.message,
    });
  }
};

module.exports = {
  syncActiveDirectory,
  getActiveDirectory,
};
