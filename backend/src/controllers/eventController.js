
const EventLog = require("../models/EventLog");
const SecurityIncident = require("../models/SecurityIncident");
const { analyzeSecurityEvents } = require("../services/securityAnalyzer");

// Allowed event log channels and severity levels
const ALLOWED_LOGS = [
  "System",
  "Application",
  "Security",
  "Directory Service",
  "DNS Server",
  "GroupPolicy",
  "Other",
];

const ALLOWED_LEVELS = [
  "Critical",
  "Error",
  "Warning",
  "Information",
  "Verbose",
];

// =====================================================
// 1. INGEST WINDOWS EVENTS
// POST /api/events/ingest
// =====================================================

const ingestEvents = async (req, res) => {
  try {
    const { hostname, events } = req.body;

    // Validate hostname
    if (!hostname || typeof hostname !== "string") {
      return res.status(400).json({
        success: false,
        message: "Hostname is required.",
      });
    }

    // Validate events array
    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({
        success: false,
        message: "A non-empty events array is required.",
      });
    }

    if (events.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Maximum 500 events are allowed per request.",
      });
    }

    const normalizedHostname = hostname.trim().toLowerCase();

    // Validate and normalize individual events
    const validEvents = [];
    const rejectedEvents = [];

    events.forEach((event, index) => {
      const valid =
        event &&
        ALLOWED_LOGS.includes(event.logName) &&
        ALLOWED_LEVELS.includes(event.level) &&
        Number.isInteger(Number(event.eventId)) &&
        Number.isInteger(Number(event.recordId)) &&
        event.message &&
        !Number.isNaN(new Date(event.timeGenerated).getTime());

      if (!valid) {
        rejectedEvents.push(index);
        return;
      }

      validEvents.push({
        hostname: normalizedHostname,
        logName: event.logName,
        eventId: Number(event.eventId),
        level: event.level,
        source: event.source || "Unknown",
        message: String(event.message).substring(0, 4000),
        timeGenerated: new Date(event.timeGenerated),
        recordId: Number(event.recordId),
        taskCategory: event.taskCategory || "",
        explanation: event.explanation || "",
        recommendation: event.recommendation || "",
      });
    });

    if (validEvents.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid events were provided.",
        rejectedEvents: rejectedEvents.length,
      });
    }

    // Upsert prevents duplicate event records when the agent
    // repeatedly collects overlapping time windows.
    const operations = validEvents.map((event) => ({
      updateOne: {
        filter: {
          hostname: event.hostname,
          logName: event.logName,
          recordId: event.recordId,
        },
        update: {
          $setOnInsert: event,
        },
        upsert: true,
      },
    }));

    const storageResult = await EventLog.bulkWrite(operations, {
      ordered: false,
    });

    const inserted = storageResult.upsertedCount || 0;
    const duplicatesSkipped = validEvents.length - inserted;

    // =================================================
    // SECURITY INTELLIGENCE ANALYSIS
    // =================================================

    let securityAnalysis = {
      eventsAnalyzed: 0,
      incidentsDetected: 0,
      incidents: [],
      error: null,
    };

    try {
      // Analyze the recent events for this machine.
      // This runs even when the current batch contains
      // duplicates, because existing events may still
      // qualify for detection.
      const analysisResult =
        await analyzeSecurityEvents(normalizedHostname);

      securityAnalysis = {
        eventsAnalyzed: analysisResult?.eventsAnalyzed || 0,
        incidentsDetected: analysisResult?.incidentsDetected || 0,
        incidents: analysisResult?.incidents || [],
        error: null,
      };
    } catch (analysisError) {
      console.error(
        "Security analysis failed:",
        analysisError.message
      );

      // Event ingestion should still succeed even if
      // the security analysis service encounters an error.
      securityAnalysis.error = analysisError.message;
    }

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(201).json({
      success: true,
      message: "Windows events received and processed successfully",
      hostname: normalizedHostname,
      received: events.length,
      validEvents: validEvents.length,
      inserted,
      duplicatesSkipped,
      rejected: rejectedEvents.length,
      securityAnalysis,
    });
  } catch (error) {
    console.error("Event ingestion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to ingest Windows events.",
      error: error.message,
    });
  }
};

// =====================================================
// 2. GET WINDOWS EVENTS
// GET /api/events
// =====================================================

const getEvents = async (req, res) => {
  try {
    const {
      hostname,
      level,
      logName,
      eventId,
      range = "24h",
      limit = 100,
    } = req.query;

    const query = {};

    if (hostname) {
      query.hostname = hostname.trim().toLowerCase();
    }

    if (level && ALLOWED_LEVELS.includes(level)) {
      query.level = level;
    }

    if (logName && ALLOWED_LOGS.includes(logName)) {
      query.logName = logName;
    }

    if (eventId) {
      const parsedEventId = Number(eventId);

      if (!Number.isInteger(parsedEventId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid event ID.",
        });
      }

      query.eventId = parsedEventId;
    }

    // Time range filtering
    const rangeMap = {
      "1h": 60 * 60 * 1000,
      "6h": 6 * 60 * 60 * 1000,
      "24h": 24 * 60 * 60 * 1000,
      "7d": 7 * 24 * 60 * 60 * 1000,
    };

    if (range !== "all" && rangeMap[range]) {
      query.timeGenerated = {
        $gte: new Date(Date.now() - rangeMap[range]),
      };
    } else if (range !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid time range. Use 1h, 6h, 24h, 7d or all.",
      });
    }

    const parsedLimit = Math.min(
      Math.max(parseInt(limit, 10) || 100, 1),
      500
    );

    const events = await EventLog.find(query)
      .sort({ timeGenerated: -1 })
      .limit(parsedLimit)
      .lean();

    return res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    console.error("Get events error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve Windows events.",
      error: error.message,
    });
  }
};

// =====================================================
// 3. GET SECURITY INCIDENTS
// GET /api/events/incidents
// =====================================================

const getSecurityIncidents = async (req, res) => {
  try {
    const {
      hostname,
      severity,
      status,
      category,
      limit = 100,
    } = req.query;

    const query = {};

    if (hostname) {
      query.hostname = hostname.trim().toLowerCase();
    }

    const allowedSeverities = [
      "Critical",
      "High",
      "Medium",
      "Low",
    ];

    const allowedStatuses = [
      "Open",
      "Investigating",
      "Resolved",
    ];

    const allowedCategories = [
      "Authentication",
      "Account Security",
      "Privilege Monitoring",
      "System Security",
      "Other",
    ];

    if (severity) {
      if (!allowedSeverities.includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid severity filter.",
        });
      }

      query.severity = severity;
    }

    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter.",
        });
      }

      query.status = status;
    }

    if (category) {
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }

      query.category = category;
    }

    const parsedLimit = Math.min(
      Math.max(parseInt(limit, 10) || 100, 1),
      500
    );

    const incidents = await SecurityIncident.find(query)
      .sort({ lastSeen: -1 })
      .limit(parsedLimit)
      .lean();

    return res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    console.error("Get security incidents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve security incidents.",
      error: error.message,
    });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================

module.exports = {
  ingestEvents,
  getEvents,
  getSecurityIncidents,
};
