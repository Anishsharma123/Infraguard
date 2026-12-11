
const EventLog = require("../models/EventLog");
const SecurityIncident = require("../models/SecurityIncident");

const WINDOW_MINUTES = 10;
const FAILED_LOGIN_THRESHOLD = 5;

const getWindowStart = (date = new Date()) => {
  const windowMs = WINDOW_MINUTES * 60 * 1000;

  return new Date(
    Math.floor(date.getTime() / windowMs) * windowMs
  );
};

// Extract account names from Windows event messages.
const extractAccountName = (message, eventId) => {
  let patterns = [];

  if (eventId === 4740) {
    patterns = [
      /Account That Was Locked Out:\s*([^\r\n]+)/i,
    ];
  } else if (eventId === 4672) {
    patterns = [
      /Subject:\s*[\s\S]*?Account Name:\s*([^\r\n]+)/i,
    ];
  } else {
    patterns = [
      /Account Name:\s*([^\r\n]+)/i,
    ];
  }

  for (const pattern of patterns) {
    const match = message.match(pattern);

    if (match) {
      const account = match[1].trim();

      if (
        account &&
        account !== "-" &&
        account.toLowerCase() !== "anonymous logon"
      ) {
        return account;
      }
    }
  }

  return null;
};

const extractSourceIP = (message) => {
  const match = message.match(
    /Source Network Address:\s*([^\r\n]+)/i
  );

  if (!match) return null;

  const ip = match[1].trim();

  return ip && ip !== "-" ? ip : null;
};

// Stable fingerprint within a fixed detection window.
const createFingerprint = (hostname, ruleId, account, now) => {
  const windowStart = getWindowStart(now);

  return [
    hostname,
    ruleId,
    account.toLowerCase(),
    windowStart.getTime(),
  ].join("|");
};

// Create or update an incident.
const upsertIncident = async ({
  hostname,
  ruleId,
  account,
  title,
  description,
  category,
  severity,
  riskScore,
  recommendation,
  events,
}) => {
  const now = new Date();
  const fingerprint = createFingerprint(
    hostname,
    ruleId,
    account,
    now
  );

  const firstSeen = events.reduce(
    (earliest, event) =>
      event.timeGenerated < earliest
        ? event.timeGenerated
        : earliest,
    events[0].timeGenerated
  );

  const lastSeen = events.reduce(
    (latest, event) =>
      event.timeGenerated > latest
        ? event.timeGenerated
        : latest,
    events[0].timeGenerated
  );

  const evidence = events.slice(-20).map((event) => ({
    eventId: event.eventId,
    logName: event.logName,
    source: event.source,
    recordId: event.recordId,
    timeGenerated: event.timeGenerated,
    message: event.message,
  }));

  return SecurityIncident.findOneAndUpdate(
    { fingerprint },
    {
      $set: {
        title,
        description,
        hostname,
        ruleId,
        category,
        severity,
        riskScore,
        occurrences: events.length,
        lastSeen,
        recommendation,
        evidence,
      },
      $setOnInsert: {
        firstSeen,
        status: "Open",
        fingerprint,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );
};

// RULE 001: Repeated failed login attempts.
const analyzeFailedLogins = async (hostname, now) => {
  const windowStart = getWindowStart(now);

  const events = await EventLog.find({
    hostname,
    eventId: 4625,
    logName: "Security",
    timeGenerated: {
      $gte: windowStart,
      $lte: now,
    },
  }).sort({ timeGenerated: 1 }).lean();

  const groups = new Map();

  for (const event of events) {
    const account = extractAccountName(event.message, 4625);

    if (!account) continue;

    const key = account.toLowerCase();

    if (!groups.has(key)) {
      groups.set(key, {
        account,
        events: [],
      });
    }

    groups.get(key).events.push(event);
  }

  const incidents = [];

  for (const group of groups.values()) {
    if (group.events.length < FAILED_LOGIN_THRESHOLD) {
      continue;
    }

    const sourceIPs = [
      ...new Set(
        group.events
          .map((event) => extractSourceIP(event.message))
          .filter(Boolean)
      ),
    ];

    const incident = await upsertIncident({
      hostname,
      ruleId: "RULE-001",
      account: group.account,
      title: "Repeated Failed Login Attempts",
      description:
        `${group.events.length} failed login attempts detected for ` +
        `${group.account} within the current 10-minute window. ` +
        `Source IPs: ${sourceIPs.join(", ") || "Unavailable"}.`,
      category: "Authentication",
      severity: "High",
      riskScore: 75,
      recommendation:
        "Investigate the source of the failed logins. Verify the account " +
        "owner, review source IP addresses and inspect related authentication " +
        "events. Do not automatically disable the account.",
      events: group.events,
    });

    incidents.push(incident);
  }

  return {
    analyzed: events.length,
    incidents,
  };
};

// RULE 002: Account lockout detection.
const analyzeAccountLockouts = async (hostname, now) => {
  const windowStart = getWindowStart(now);

  const events = await EventLog.find({
    hostname,
    eventId: 4740,
    logName: "Security",
    timeGenerated: {
      $gte: windowStart,
      $lte: now,
    },
  }).sort({ timeGenerated: 1 }).lean();

  const groups = new Map();

  for (const event of events) {
    const account = extractAccountName(event.message, 4740);

    if (!account) continue;

    const key = account.toLowerCase();

    if (!groups.has(key)) {
      groups.set(key, {
        account,
        events: [],
      });
    }

    groups.get(key).events.push(event);
  }

  const incidents = [];

  for (const group of groups.values()) {
    const incident = await upsertIncident({
      hostname,
      ruleId: "RULE-002",
      account: group.account,
      title: "Active Directory Account Lockout",
      description:
        `Account "${group.account}" was locked out. ` +
        `${group.events.length} lockout event(s) were recorded ` +
        `during the current detection window.`,
      category: "Account Security",
      severity: "Medium",
      riskScore: 65,
      recommendation:
        "Verify the account owner and investigate the source of the " +
        "lockout. Review authentication failures, scheduled tasks and " +
        "services that may be using outdated credentials. Follow your " +
        "organization's account recovery procedure.",
      events: group.events,
    });

    incidents.push(incident);
  }

  return {
    analyzed: events.length,
    incidents,
  };
};

// RULE 003: Privileged logon monitoring.
const analyzePrivilegedLogons = async (hostname, now) => {
  const windowStart = getWindowStart(now);

  const events = await EventLog.find({
    hostname,
    eventId: 4672,
    logName: "Security",
    timeGenerated: {
      $gte: windowStart,
      $lte: now,
    },
  }).sort({ timeGenerated: 1 }).lean();

  const groups = new Map();

  for (const event of events) {
    const account = extractAccountName(event.message, 4672);

    if (!account) continue;

    const normalizedAccount = account.toLowerCase();

    // Ignore machine accounts and common local service identities.
    if (
      normalizedAccount.endsWith("$") ||
      ["system", "local service", "network service"].includes(
        normalizedAccount
      )
    ) {
      continue;
    }

    if (!groups.has(normalizedAccount)) {
      groups.set(normalizedAccount, {
        account,
        events: [],
      });
    }

    groups.get(normalizedAccount).events.push(event);
  }

  const incidents = [];

  for (const group of groups.values()) {
    const incident = await upsertIncident({
      hostname,
      ruleId: "RULE-003",
      account: group.account,
      title: "Special Privileges Assigned",
      description:
        `Windows recorded ${group.events.length} special-privilege ` +
        `logon event(s) for account "${group.account}". ` +
        `This activity should be checked against expected administrative access.`,
      category: "Privilege Monitoring",
      severity: "Low",
      riskScore: 30,
      recommendation:
        "Verify whether the account is authorized for privileged access. " +
        "Review the account's group memberships and correlate this activity " +
        "with Event ID 4624 and other administrative actions.",
      events: group.events,
    });

    incidents.push(incident);
  }

  return {
    analyzed: events.length,
    incidents,
  };
};

// Main analysis entry point.
const analyzeSecurityEvents = async (hostname) => {
  try {
    const normalizedHostname = hostname.trim().toLowerCase();
    const now = new Date();

    const failedLogins = await analyzeFailedLogins(
      normalizedHostname,
      now
    );

    const accountLockouts = await analyzeAccountLockouts(
      normalizedHostname,
      now
    );

    const privilegedLogons = await analyzePrivilegedLogons(
      normalizedHostname,
      now
    );

    const incidents = [
      ...failedLogins.incidents,
      ...accountLockouts.incidents,
      ...privilegedLogons.incidents,
    ];

    const result = {
      eventsAnalyzed:
        failedLogins.analyzed +
        accountLockouts.analyzed +
        privilegedLogons.analyzed,
      incidentsDetected: incidents.length,
      incidents,
    };

    console.log(
      `[InfraGuard Intelligence] ${normalizedHostname}:`,
      `${result.eventsAnalyzed} relevant events analyzed,`,
      `${result.incidentsDetected} incident(s) created or updated.`
    );

    return result;

  } catch (error) {
    console.error(
      "[InfraGuard Intelligence] Analysis failed:",
      error.message
    );

    return {
      eventsAnalyzed: 0,
      incidentsDetected: 0,
      incidents: [],
      error: error.message,
    };
  }
};

module.exports = {
  analyzeSecurityEvents,
};
