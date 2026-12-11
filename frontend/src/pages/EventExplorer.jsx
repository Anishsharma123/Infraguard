
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

import api from "../services/api";
import { getEventExplanation } from "../data/eventExplanations";

// =====================================================
// SEVERITY STYLES
// =====================================================

const severityStyles = {
  Critical: {
    color: "text-red-700",
    background: "bg-red-50",
    border: "border-red-200",
  },
  Error: {
    color: "text-orange-700",
    background: "bg-orange-50",
    border: "border-orange-200",
  },
  Warning: {
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
  },
  Information: {
    color: "text-blue-700",
    background: "bg-blue-50",
    border: "border-blue-200",
  },
  Verbose: {
    color: "text-slate-600",
    background: "bg-slate-100",
    border: "border-slate-200",
  },
};

// =====================================================
// HELPER FUNCTIONS
// =====================================================

function formatDate(date) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString();
}

function SeverityBadge({ level }) {
  const style = severityStyles[level] || severityStyles.Information;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${style.color} ${style.background} ${style.border}`}
    >
      {level || "Information"}
    </span>
  );
}

function SummaryCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h2 className="text-3xl font-semibold mt-4 text-slate-900">
        {value}
      </h2>

      <p className="text-xs text-slate-500 mt-2">{description}</p>
    </div>
  );
}

// =====================================================
// EVENT EXPLANATION SECTION
// =====================================================

function EventExplanation({ event }) {
  const explanation = getEventExplanation(event);

  // Support explanations supplied by the backend as well.
  const title =
    explanation?.title ||
    (event.explanation ? "Event Explanation" : null);

  const summary =
    explanation?.summary || event.explanation || null;

  const actions =
    explanation?.actions ||
    (event.recommendation ? [event.recommendation] : []);

  const hasExplanation = Boolean(summary || explanation);

  const riskStyles = {
    red: "text-red-700 bg-red-50 border-red-200",
    yellow: "text-amber-700 bg-amber-50 border-amber-200",
    blue: "text-blue-700 bg-blue-50 border-blue-200",
  };

  return (
    <div className="space-y-4">
      {/* WHAT HAPPENED */}
      {hasExplanation ? (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={17} className="text-[#153967]" />

            <h3 className="text-sm font-semibold text-[#153967]">
              What happened?
            </h3>
          </div>

          {title && (
            <h4 className="text-base font-semibold text-slate-900 mb-2">
              {title}
            </h4>
          )}

          <p className="text-sm text-slate-700 leading-relaxed">
            {summary}
          </p>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Event explanation
          </h3>

          <p className="text-sm text-slate-600">
            A detailed explanation is not available for this event yet.
            The original Windows event information is available below.
          </p>
        </div>
      )}

      {/* WHY IT MATTERS */}
      {explanation?.whyItMatters && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Why does this matter?
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed">
            {explanation.whyItMatters}
          </p>
        </div>
      )}

      {/* RISK CONTEXT */}
      {explanation?.risk && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Risk context
          </h3>

          <span
            className={`inline-flex px-3 py-1.5 rounded-md text-xs font-medium border ${
              riskStyles[explanation.riskColor] ||
              riskStyles.blue
            }`}
          >
            {explanation.risk}
          </span>

          <p className="text-xs text-slate-500 mt-3">
            This is contextual guidance, not a confirmed security
            incident. Actual risk depends on the account, source
            and surrounding activity.
          </p>
        </div>
      )}

      {/* RECOMMENDED ACTIONS */}
      {actions.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-emerald-700 mb-3">
            Recommended actions
          </h3>

          <ul className="space-y-2">
            {actions.map((action, index) => (
              <li
                key={index}
                className="flex gap-2 text-sm text-slate-700"
              >
                <CheckCircle
                  size={15}
                  className="text-emerald-700 mt-0.5 shrink-0"
                />

                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ORIGINAL WINDOWS EVENT MESSAGE */}
      <div>
        <p className="text-xs text-slate-500 mb-2">
          Original Windows Event Message
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 whitespace-pre-wrap break-words max-h-72 overflow-y-auto">
          {event.message || "No message available."}
        </div>
      </div>
    </div>
  );
}

// =====================================================
// MAIN EVENT EXPLORER
// =====================================================

export default function EventExplorer() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [logName, setLogName] = useState("All");
  const [range, setRange] = useState("24h");
  const [hostname, setHostname] = useState("dc03.contoso.com");

  const [selectedEvent, setSelectedEvent] = useState(null);

  // ===================================================
  // FETCH EVENTS
  // ===================================================

  const fetchEvents = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/events", {
        params: {
          hostname: hostname || undefined,
          range,
          limit: 500,
        },
      });

      const result = response.data;

      const eventList = Array.isArray(result)
        ? result
        : result.events || result.data || [];

      setEvents(eventList);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Event API error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load Windows events."
      );
    } finally {
      setLoading(false);
    }
  }, [hostname, range]);

  // ===================================================
  // AUTO REFRESH EVERY 30 SECONDS
  // ===================================================

  useEffect(() => {
    fetchEvents();

    const interval = setInterval(fetchEvents, 30000);

    return () => clearInterval(interval);
  }, [fetchEvents]);

  // ===================================================
  // FILTER EVENTS
  // ===================================================

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSeverity =
        severity === "All" || event.level === severity;

      const matchesLog =
        logName === "All" || event.logName === logName;

      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        String(event.eventId || "").includes(searchText) ||
        (event.source || "").toLowerCase().includes(searchText) ||
        (event.message || "").toLowerCase().includes(searchText) ||
        (event.hostname || "").toLowerCase().includes(searchText);

      return matchesSeverity && matchesLog && matchesSearch;
    });
  }, [events, severity, logName, search]);

  // ===================================================
  // EVENT COUNTS
  // ===================================================

  const counts = useMemo(() => {
    return {
      total: events.length,
      critical: events.filter((e) => e.level === "Critical").length,
      errors: events.filter((e) => e.level === "Error").length,
      warnings: events.filter((e) => e.level === "Warning").length,
    };
  }, [events]);

  // ===================================================
  // LOG CHANNELS
  // ===================================================

  const logNames = [
    "All",
    "Security",
    "System",
    "Application",
    "Directory Service",
    "DNS Server",
    "GroupPolicy",
    "Other",
  ];

  // ===================================================
  // PAGE UI
  // ===================================================

  return (
    <div className="space-y-7 text-slate-800">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-[#153967]" size={24} />

            <h1 className="text-2xl font-semibold text-slate-900">
              Event Explorer
            </h1>
          </div>

          <p className="text-sm text-slate-500 mt-2">
            Centralized Windows Event Log monitoring and security analysis.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchEvents();
          }}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#153967] hover:bg-[#1d4b82] disabled:opacity-50 text-white text-sm transition shadow-sm"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Events
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Events"
          value={counts.total}
          description="Events collected from Windows"
          icon={Activity}
          color="bg-blue-50 text-[#153967]"
        />

        <SummaryCard
          title="Critical Events"
          value={counts.critical}
          description="Critical severity events"
          icon={AlertCircle}
          color="bg-red-50 text-red-700"
        />

        <SummaryCard
          title="Errors"
          value={counts.errors}
          description="Error-level events"
          icon={ShieldAlert}
          color="bg-orange-50 text-orange-700"
        />

        <SummaryCard
          title="Warnings"
          value={counts.warnings}
          description="Warning-level events"
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-700"
        />
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event ID, source, message or hostname..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm text-slate-800 outline-none focus:border-[#153967] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <input
            type="text"
            value={hostname}
            onChange={(e) => setHostname(e.target.value)}
            placeholder="Hostname"
            className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#153967] lg:w-52"
          />

          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#153967]"
          >
            <option value="1h">Last 1 hour</option>
            <option value="6h">Last 6 hours</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="all">All time</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-slate-500">
            Severity:
          </span>

          {[
            "All",
            "Critical",
            "Error",
            "Warning",
            "Information",
            "Verbose",
          ].map((item) => (
            <button
              key={item}
              onClick={() => setSeverity(item)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                severity === item
                  ? "bg-blue-50 border-blue-200 text-[#153967] font-semibold"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-slate-500">
            Log channel:
          </span>

          <select
            value={logName}
            onChange={(e) => setLogName(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#153967]"
          >
            {logNames.map((name) => (
              <option key={name} value={name}>
                {name === "All" ? "All Channels" : name}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearch("");
              setSeverity("All");
              setLogName("All");
            }}
            className="text-xs text-[#153967] hover:underline font-medium"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* EVENT TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-5 border-b border-slate-200">
          <div>
            <h2 className="font-semibold text-slate-900">
              Windows Event Records
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Showing {filteredEvents.length} of {events.length} events
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={14} />

            {lastUpdated
              ? `Updated ${lastUpdated.toLocaleTimeString()}`
              : "Waiting for data"}
          </div>
        </div>

        {error && (
          <div className="m-5 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading && events.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <RefreshCw
              className="animate-spin mx-auto mb-3"
              size={24}
            />

            Loading Windows events...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle
              size={32}
              className="mx-auto text-slate-400 mb-3"
            />

            <p className="text-slate-700 font-medium">
              No events found
            </p>

            <p className="text-sm text-slate-500 mt-2">
              Try changing your filters or time range.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-4 font-semibold">Time</th>
                  <th className="px-5 py-4 font-semibold">Severity</th>
                  <th className="px-5 py-4 font-semibold">Event ID</th>
                  <th className="px-5 py-4 font-semibold">Source</th>
                  <th className="px-5 py-4 font-semibold">Log Channel</th>
                  <th className="px-5 py-4 font-semibold">Hostname</th>
                  <th className="px-5 py-4 font-semibold">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((event) => (
                  <tr
                    key={
                      event._id ||
                      `${event.hostname}-${event.logName}-${event.recordId}`
                    }
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="px-5 py-4 text-slate-500 whitespace-nowrap text-xs">
                      {formatDate(event.timeGenerated)}
                    </td>

                    <td className="px-5 py-4">
                      <SeverityBadge level={event.level} />
                    </td>

                    <td className="px-5 py-4 font-mono text-[#153967]">
                      {event.eventId}
                    </td>

                    <td className="px-5 py-4 text-slate-700 whitespace-nowrap">
                      {event.source || "Unknown"}
                    </td>

                    <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                      {event.logName}
                    </td>

                    <td className="px-5 py-4 text-slate-500 whitespace-nowrap">
                      {event.hostname}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedEvent(event)}
                        className="text-[#153967] hover:underline text-xs font-semibold"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EVENT DETAILS MODAL */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Event Investigation
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Windows Event ID: {selectedEvent.eventId}
                </p>
              </div>

              <button
                onClick={() => setSelectedEvent(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
                aria-label="Close event details"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="p-5 space-y-5">
              {/* EVENT SUMMARY */}
              <div className="flex flex-wrap items-center gap-3">
                <SeverityBadge level={selectedEvent.level} />

                <span className="text-xs text-slate-500">
                  {selectedEvent.logName}
                </span>

                <span className="text-xs text-slate-500">
                  Event ID: {selectedEvent.eventId}
                </span>
              </div>

              {/* TECHNICAL METADATA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">
                    Hostname
                  </p>

                  <p className="text-sm mt-1 text-slate-800">
                    {selectedEvent.hostname || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Event Source
                  </p>

                  <p className="text-sm mt-1 break-words text-slate-800">
                    {selectedEvent.source || "Unknown"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Event Record ID
                  </p>

                  <p className="text-sm mt-1 text-slate-800">
                    {selectedEvent.recordId ?? "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Time Generated
                  </p>

                  <p className="text-sm mt-1 text-slate-800">
                    {formatDate(selectedEvent.timeGenerated)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Task Category
                  </p>

                  <p className="text-sm mt-1 text-slate-800">
                    {selectedEvent.taskCategory || "N/A"}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200" />

              {/* INTELLIGENT EVENT EXPLANATION */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <ShieldAlert
                    size={18}
                    className="text-[#153967]"
                  />

                  <h3 className="font-semibold text-slate-900">
                    Event Analysis
                  </h3>
                </div>

                <EventExplanation event={selectedEvent} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
