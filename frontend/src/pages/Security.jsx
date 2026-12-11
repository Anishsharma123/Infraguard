
import { useEffect, useState, useCallback } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Search,
  Server,
  Activity,
  Eye,
  X,
  Clock,
  Fingerprint,
  ChevronRight,
} from "lucide-react";

import api from "../services/api";

// =====================================================
// SEVERITY AND STATUS STYLES
// =====================================================

const severityStyles = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-blue-50 text-blue-700 border-blue-200",
};

const statusStyles = {
  Open: "bg-red-50 text-red-700 border border-red-200",
  Investigating: "bg-amber-50 text-amber-700 border border-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

// =====================================================
// STAT CARD
// =====================================================

function StatCard({ title, value, icon: Icon, color, bg }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`p-2.5 rounded-lg ${bg} ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <p className="text-3xl font-semibold mt-5 text-slate-900">
        {value}
      </p>

      <p className="text-xs text-slate-500 mt-2">
        Detected security activity
      </p>
    </div>
  );
}

// =====================================================
// MAIN SECURITY COMPONENT
// =====================================================

export default function Security() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [selectedIncident, setSelectedIncident] = useState(null);

  // ===================================================
  // FETCH INCIDENTS
  // ===================================================

  const fetchIncidents = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/events/incidents");
      setIncidents(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve security incidents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ===================================================
  // AUTOMATIC REFRESH EVERY 30 SECONDS
  // ===================================================

  useEffect(() => {
    fetchIncidents();

    const interval = setInterval(fetchIncidents, 30000);

    return () => clearInterval(interval);
  }, [fetchIncidents]);

  // ===================================================
  // INCIDENT COUNTS
  // ===================================================

  const critical = incidents.filter(
    (item) => item.severity === "Critical"
  ).length;

  const high = incidents.filter(
    (item) => item.severity === "High"
  ).length;

  const medium = incidents.filter(
    (item) => item.severity === "Medium"
  ).length;

  const low = incidents.filter(
    (item) => item.severity === "Low"
  ).length;

  const open = incidents.filter(
    (item) => item.status === "Open"
  ).length;

  // ===================================================
  // FILTER INCIDENTS
  // ===================================================

  const filteredIncidents = incidents.filter((item) => {
    const searchableText = [
      item.title,
      item.hostname,
      item.description,
      item.ruleId,
      item.category,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(
      search.toLowerCase()
    );

    const matchesSeverity =
      severityFilter === "All" ||
      item.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  // ===================================================
  // SEVERITY OVERVIEW
  // ===================================================

  const severityOverview = [
    {
      label: "Critical",
      count: critical,
      color: "bg-red-500",
      text: "text-red-700",
    },
    {
      label: "High",
      count: high,
      color: "bg-orange-500",
      text: "text-orange-700",
    },
    {
      label: "Medium",
      count: medium,
      color: "bg-amber-500",
      text: "text-amber-700",
    },
    {
      label: "Low",
      count: low,
      color: "bg-blue-500",
      text: "text-blue-700",
    },
  ];

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="space-y-7 text-slate-800">

      {/* PAGE HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert size={24} className="text-[#153967]" />

            <h2 className="text-2xl font-semibold text-slate-900">
              Security Intelligence
            </h2>
          </div>

          <p className="text-sm text-slate-500 mt-2">
            Detect, monitor and investigate security threats across your infrastructure.
          </p>
        </div>

        <button
          onClick={fetchIncidents}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#153967] text-white text-sm hover:bg-[#1d4b82] transition shadow-sm disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Incidents"
          value={loading ? "—" : incidents.length}
          icon={ShieldAlert}
          color="text-[#153967]"
          bg="bg-blue-50"
        />

        <StatCard
          title="Critical Incidents"
          value={loading ? "—" : critical}
          icon={AlertTriangle}
          color="text-red-700"
          bg="bg-red-50"
        />

        <StatCard
          title="High Severity"
          value={loading ? "—" : high}
          icon={Activity}
          color="text-orange-700"
          bg="bg-orange-50"
        />

        <StatCard
          title="Open Incidents"
          value={loading ? "—" : open}
          icon={ShieldCheck}
          color="text-emerald-700"
          bg="bg-emerald-50"
        />

      </div>

      {/* SEVERITY OVERVIEW */}

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-slate-900">
              Threat Severity Overview
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Distribution of detected security incidents
            </p>
          </div>

          <div className="p-2 rounded-lg bg-blue-50">
            <ShieldAlert size={20} className="text-[#153967]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {severityOverview.map((item) => {
            const percentage =
              incidents.length > 0
                ? (item.count / incidents.length) * 100
                : 0;

            return (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-600">
                    {item.label}
                  </span>

                  <span className={`font-semibold ${item.text}`}>
                    {loading ? "—" : item.count}
                  </span>
                </div>

                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all`}
                    style={{
                      width: `${loading ? 0 : percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 mt-6">
          Severity is assigned by the configured InfraGuard detection rules.
        </p>
      </div>

      {/* INCIDENT EXPLORER */}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">

        {/* TABLE HEADER AND FILTERS */}

        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div>
            <h3 className="font-semibold text-slate-900">
              Detected Security Incidents
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Automatically identified by InfraGuard Security Analyzer
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <Search size={16} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search incidents..."
                className="bg-transparent outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full sm:w-44"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#153967]"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

          </div>
        </div>

        {/* INCIDENT CONTENT */}

        {loading ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            <RefreshCw size={22} className="animate-spin mx-auto mb-3" />
            Loading security incidents...
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck
              size={40}
              className="mx-auto text-slate-400 mb-3"
            />

            <p className="font-medium text-slate-700">
              No matching security incidents
            </p>

            <p className="text-sm text-slate-500 mt-1">
              Detected incidents will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-4 font-semibold">Incident</th>
                  <th className="px-5 py-4 font-semibold">Hostname</th>
                  <th className="px-5 py-4 font-semibold">Severity</th>
                  <th className="px-5 py-4 font-semibold">Risk Score</th>
                  <th className="px-5 py-4 font-semibold">Occurrences</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredIncidents.map((incident) => (
                  <tr
                    key={incident._id}
                    className="hover:bg-slate-50 transition"
                  >

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">
                        {incident.title}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        {incident.ruleId}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="flex items-center gap-2 text-slate-600">
                        <Server size={14} className="text-slate-400" />
                        {incident.hostname}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-medium ${
                          severityStyles[incident.severity] ||
                          "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {incident.riskScore}
                        </span>

                        <span className="text-xs text-slate-500">
                          /100
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {incident.occurrences}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          statusStyles[incident.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedIncident(incident)}
                        className="flex items-center gap-1.5 text-[#153967] hover:text-blue-700 transition font-medium"
                      >
                        <Eye size={15} />
                        Details
                        <ChevronRight size={14} />
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 flex justify-between flex-wrap gap-2">
          <span>
            Showing {filteredIncidents.length} of {incidents.length} incidents
          </span>

          <span>Auto-refresh: 30 seconds</span>
        </div>
      </div>

      {/* INCIDENT DETAILS MODAL */}

      {selectedIncident && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedIncident(null)}
        >

          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="p-5 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white z-10">

              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Incident Details
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {selectedIncident.ruleId}
                </p>
              </div>

              <button
                onClick={() => setSelectedIncident(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Close incident details"
              >
                <X size={20} />
              </button>

            </div>

            {/* MODAL CONTENT */}

            <div className="p-6 space-y-6">

              {/* INCIDENT TITLE */}

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {selectedIncident.title}
                  </h2>

                  <span
                    className={`px-2.5 py-1 rounded-full border text-xs ${
                      severityStyles[selectedIncident.severity] || ""
                    }`}
                  >
                    {selectedIncident.severity}
                  </span>
                </div>

                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  {selectedIncident.description}
                </p>
              </div>

              {/* INFORMATION GRID */}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {[
                  ["Hostname", selectedIncident.hostname, Server],
                  ["Category", selectedIncident.category, ShieldCheck],
                  ["Risk Score", `${selectedIncident.riskScore}/100`, Activity],
                  ["Occurrences", selectedIncident.occurrences, Fingerprint],
                  ["Status", selectedIncident.status, ShieldAlert],
                  ["Rule ID", selectedIncident.ruleId, Activity],
                ].map(([label, value, Icon]) => (
                  <div
                    key={label}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                      <Icon size={14} />
                      {label}
                    </div>

                    <p className="text-sm font-medium text-slate-900 mt-2 break-words">
                      {value ?? "—"}
                    </p>
                  </div>
                ))}

              </div>

              {/* TIMELINE */}

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-slate-700 text-sm font-medium mb-4">
                  <Clock size={16} className="text-[#153967]" />
                  Incident Timeline
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">First Seen</span>

                    <span className="text-slate-800 text-right">
                      {selectedIncident.firstSeen
                        ? new Date(selectedIncident.firstSeen).toLocaleString()
                        : "—"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Last Seen</span>

                    <span className="text-slate-800 text-right">
                      {selectedIncident.lastSeen
                        ? new Date(selectedIncident.lastSeen).toLocaleString()
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* RECOMMENDATION */}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-[#153967] text-sm">
                  Recommended Action
                </h4>

                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {selectedIncident.recommendation ||
                    "No recommendation available."}
                </p>
              </div>

              {/* DETECTION EVIDENCE */}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-slate-900">
                    Detection Evidence
                  </h4>

                  <span className="text-xs text-slate-500">
                    {selectedIncident.evidence?.length || 0} records
                  </span>
                </div>

                <div className="space-y-3">

                  {(selectedIncident.evidence || []).map((item, index) => (
                    <div
                      key={`${item.recordId}-${index}`}
                      className="bg-slate-50 border border-slate-200 rounded-lg p-4"
                    >

                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          Event ID: {item.eventId}
                        </span>

                        <span className="text-xs text-slate-500">
                          Record #{item.recordId}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-2">
                        {item.logName} · {item.source}
                      </p>

                      <p className="text-sm text-slate-600 mt-3 whitespace-pre-wrap break-words leading-relaxed">
                        {item.message}
                      </p>

                      <p className="text-xs text-slate-500 mt-3">
                        {item.timeGenerated
                          ? new Date(item.timeGenerated).toLocaleString()
                          : "Time unavailable"}
                      </p>

                    </div>
                  ))}

                </div>
              </div>

            </div>

            {/* MODAL FOOTER */}

            <div className="p-5 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedIncident(null)}
                className="px-5 py-2.5 rounded-lg bg-[#153967] hover:bg-[#1d4b82] text-white text-sm transition"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
