const mongoose = require("mongoose");

const ActiveDirectorySchema = new mongoose.Schema(
  {
    domain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    domainController: {
      type: String,
      default: "",
    },

    domainInfo: {
      domainName: String,
      distinguishedName: String,
      forest: String,
      domainMode: String,
      domainControllerCount: Number,
    },

    domainControllers: [
      {
        name: String,
        hostname: String,
        ipv4Address: String,
        operatingSystem: String,
        site: String,
      },
    ],

    organizationalUnits: [
      {
        name: String,
        distinguishedName: String,
        parent: String,
        description: String,
      },
    ],

    users: [
      {
        name: String,
        username: String,
        distinguishedName: String,
        email: String,
        enabled: Boolean,
        lockedOut: Boolean,
        lastLogonDate: Date,
        department: String,
        description: String,
      },
    ],

    groups: [
      {
        name: String,
        distinguishedName: String,
        groupScope: String,
        groupCategory: String,
        description: String,
        members: [String],
      },
    ],

    computers: [
      {
        name: String,
        distinguishedName: String,
        operatingSystem: String,
        enabled: Boolean,
        lastLogonDate: Date,
      },
    ],

    groupPolicies: [
      {
        displayName: String,
        id: String,
        domainName: String,
        owner: String,
        gpoStatus: String,
        created: Date,
        modified: Date,
        links: [String],

        securityFilters: [
          {
            trusteeName: String,
            trusteeSid: String,
            trusteeType: String,
            permission: String,
          },
        ],

        wmiFilter: {
          name: String,
          path: String,
        },
      },
    ],

    lastSynced: {
      type: Date,
      default: null,
    },

    syncStatus: {
      type: String,
      enum: ["Never Synced", "Success", "Failed"],
      default: "Never Synced",
    },

    syncError: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("ActiveDirectory", ActiveDirectorySchema);
