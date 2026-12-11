
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Cpu,
  MemoryStick,
  HardDrive,
  Clock,
  RefreshCw,
  Server,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import api from "../services/api";

// ==========================================
// COLORS
// ==========================================

const COLORS = {
  navy: "#153967",
  blue: "#2563eb",
  green: "#059669",
  amber: "#d97706",
  red: "#dc2626",
  grid: "#e2e8f0",
  text: "#64748b",
};

// ==========================================
// METRIC CARD
// ==========================================

function MetricCard({ title, value, unit, icon: Icon, color, description }) {
  const percentage = Number(value) || 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`p-2.5 rounded-lg ${color.bg} ${color.text}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="flex items-end gap-2 mt-5">
        <h3 className="text-3xl font-semibold text-slate-900">
          {value ?? "--"}
        </h3>

        <span className="text-sm text-slate-500 mb-1">{unit}</span>
      </div>

      <div className="h-2 rounded-full bg-slate-100 mt-5 overflow-hidden">
        <div
          className={`h-full rounded-full ${color.bar}`}
          style={{
            width: `${Math.min(100, Math.max(0, percentage))}%`,
          }}
        />
      </div>

      <p className="text-xs text-slate-500 mt-3">{description}</p>
    </div>
  );
}

// ==========================================
// FORMAT UPTIME
// ==========================================

function formatUptime(seconds) {
  if (seconds == null) return "--";

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${days}d ${hours}h ${minutes}m`;
}

// ==========================================
// FORMAT CHART DATA
// ==========================================

function formatHistoryData(history) {
  return history.map((item) => ({
    ...item,
    time: new Date(item.collectedAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    fullTime: new Date(item.collectedAt).toLocaleString(),
  }));
}

// ==========================================
// HISTORICAL LINE CHART
// ==========================================

function HistoryChart({ title, data, dataKey, color, icon: Icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 min-w-0 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h4 className="font-semibold text-slate-800">{title}</h4>

          <p className="text-xs text-slate-500 mt-1">
            Historical utilization
          </p>
        </div>

        <div className="p-2 rounded-lg bg-slate-50">
          <Icon size={18} style={{ color }} />
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-[220px] flex flex-col items-center justify-center text-slate-400">
          <Activity size={25} className="mb-3 opacity-50" />

          <p className="text-sm">No historical data available</p>

          <p className="text-xs mt-2">
            Waiting for monitoring readings
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart
            data={data}
            margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
          >
            <CartesianGrid
              stroke={COLORS.grid}
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              tick={{ fill: COLORS.text, fontSize: 10 }}
              axisLine={{ stroke: COLORS.grid }}
              tickLine={false}
              minTickGap={25}
            />

            <YAxis
              domain={[0, 100]}
              tick={{ fill: COLORS.text, fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value}%`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                color: "#1e293b",
                fontSize: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
              labelStyle={{ color: "#64748b", marginBottom: "5px" }}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.fullTime || label
              }
              formatter={(value) => [`${value}%`, title]}
            />

            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 0 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ==========================================
// MAIN MONITORING COMPONENT
// ==========================================

export default function Monitoring() {
  const [servers, setServers] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [histories, setHistories] = useState({});
  const [historyErrors, setHistoryErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastRefresh, setLastRefresh] = useState(null);

  const [selectedRange, setSelectedRange] = useState("24h");

  // ==========================================
  // FETCH LATEST AND HISTORICAL DATA
  // ==========================================

  const fetchMonitoringData = useCallback(async () => {
    try {
      setError("");

      const serverResponse = await api.get("/servers");
      const serverList = serverResponse.data.data || [];

      setServers(serverList);

      const results = await Promise.all(
        serverList.map(async (server) => {
          const [latestResult, historyResult] = await Promise.allSettled([
            api.get(`/metrics/${server._id}/latest`),
            api.get(
              `/metrics/${server._id}/history?range=${selectedRange}`
            ),
          ]);

          return {
            serverId: server._id,

            metric:
              latestResult.status === "fulfilled"
                ? latestResult.value.data.data
                : null,

            history:
              historyResult.status === "fulfilled"
                ? historyResult.value.data.data || []
                : [],

            historyError:
              historyResult.status === "rejected"
                ? historyResult.reason.response?.data?.message ||
                  "Unable to retrieve historical metrics"
                : null,
          };
        })
      );

      const metricMap = {};
      const historyMap = {};
      const historyErrorMap = {};

      results.forEach((result) => {
        metricMap[result.serverId] = result.metric;

        historyMap[result.serverId] = formatHistoryData(
          result.history
        );

        if (result.historyError) {
          historyErrorMap[result.serverId] = result.historyError;
        }
      });

      setMetrics(metricMap);
      setHistories(historyMap);
      setHistoryErrors(historyErrorMap);
      setLastRefresh(new Date());
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve monitoring information."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedRange]);

  // ==========================================
  // AUTOMATIC REFRESH
  // ==========================================

  useEffect(() => {
    fetchMonitoringData();

    const interval = setInterval(fetchMonitoringData, 30000);

    return () => clearInterval(interval);
  }, [fetchMonitoringData]);

  // ==========================================
  // SUMMARY CALCULATIONS
  // ==========================================

  const registeredCount = servers.length;

  const reportingCount = servers.filter(
    (server) => metrics[server._id]
  ).length;

  const average = (field) => {
    const values = Object.values(metrics)
      .filter(Boolean)
      .map((metric) => metric[field])
      .filter((value) => typeof value === "number");

    if (values.length === 0) return null;

    return (
      values.reduce((total, value) => total + value, 0) /
      values.length
    ).toFixed(1);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-7 text-slate-800">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={23} className="text-[#153967]" />

            <h2 className="text-2xl font-semibold text-slate-900">
              Infrastructure Monitoring
            </h2>
          </div>

          <p className="text-sm text-slate-500 mt-2">
            Real-time performance and health information from connected servers.
          </p>
        </div>

        <button
          onClick={fetchMonitoringData}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#153967] text-white text-sm hover:bg-[#1d4b82] transition shadow-sm"
        >
          <RefreshCw size={16} />
          Refresh Now
        </button>
      </div>

      {/* MAIN ERROR */}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* SUMMARY */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          {
            label: "Registered Servers",
            value: registeredCount,
            icon: Server,
            color: "text-[#153967]",
            bg: "bg-blue-50",
          },
          {
            label: "Reporting Servers",
            value: reportingCount,
            icon: Activity,
            color: "text-emerald-700",
            bg: "bg-emerald-50",
          },
          {
            label: "Awaiting Metrics",
            value: registeredCount - reportingCount,
            icon: AlertCircle,
            color: "text-amber-700",
            bg: "bg-amber-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>

                <div className={`p-2 rounded-lg ${item.bg}`}>
                  <Icon size={20} className={item.color} />
                </div>
              </div>

              <p className="text-3xl font-semibold mt-5 text-slate-900">
                {loading ? "--" : item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* AVERAGE METRICS */}

      <div>
        <div className="mb-4">
          <h3 className="font-semibold text-slate-900">
            Overall Resource Utilization
          </h3>

          <p className="text-xs text-slate-500 mt-1">
            Average resource usage across reporting servers
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <MetricCard
            title="Average CPU"
            value={average("cpuUsage")}
            unit="%"
            icon={Cpu}
            color={{
              bg: "bg-blue-50",
              text: "text-[#153967]",
              bar: "bg-[#153967]",
            }}
            description="Average across reporting servers"
          />

          <MetricCard
            title="Average Memory"
            value={average("memoryUsage")}
            unit="%"
            icon={MemoryStick}
            color={{
              bg: "bg-emerald-50",
              text: "text-emerald-700",
              bar: "bg-emerald-600",
            }}
            description="Average RAM utilization"
          />

          <MetricCard
            title="Average Disk"
            value={average("diskUsage")}
            unit="%"
            icon={HardDrive}
            color={{
              bg: "bg-amber-50",
              text: "text-amber-700",
              bar: "bg-amber-500",
            }}
            description="Average system drive utilization"
          />
        </div>
      </div>

      {/* SERVER PERFORMANCE AND HISTORY */}

      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-semibold text-slate-900">
              Server Performance
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Latest metrics and historical performance for each registered server
            </p>
          </div>

          {/* TIME RANGE FILTER */}

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">
              History:
            </span>

            <div className="flex rounded-lg border border-slate-200 p-1 bg-white shadow-sm">
              {[
                { label: "1 Hour", value: "1h" },
                { label: "6 Hours", value: "6h" },
                { label: "24 Hours", value: "24h" },
              ].map((range) => (
                <button
                  key={range.value}
                  onClick={() => setSelectedRange(range.value)}
                  className={`px-3 py-1.5 rounded-md text-xs transition-colors ${
                    selectedRange === range.value
                      ? "bg-[#153967] text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 shadow-sm">
            <RefreshCw size={22} className="animate-spin mx-auto mb-3" />
            Loading monitoring information...
          </div>
        ) : servers.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 shadow-sm">
            <Server size={30} className="mx-auto mb-3 text-slate-400" />

            <p className="font-medium text-slate-700">
              No servers are registered.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {servers.map((server) => {
              const metric = metrics[server._id];
              const history = histories[server._id] || [];

              return (
                <div
                  key={server._id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
                >
                  {/* SERVER HEADER */}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-blue-50 text-[#153967]">
                        <Server size={21} />
                      </div>

                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {server.serverName}
                        </h4>

                        <p className="text-xs text-slate-500 mt-1">
                          {server.hostname} · {server.ipAddress}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs px-3 py-1.5 rounded-full w-fit font-medium ${
                        metric
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {metric
                        ? "Reporting metrics"
                        : "No metrics received"}
                    </span>
                  </div>

                  {metric ? (
                    <>
                      {/* LATEST METRICS */}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <MetricCard
                          title="CPU Usage"
                          value={metric.cpuUsage}
                          unit="%"
                          icon={Cpu}
                          color={{
                            bg: "bg-blue-50",
                            text: "text-[#153967]",
                            bar: "bg-[#153967]",
                          }}
                          description="Processor utilization"
                        />

                        <MetricCard
                          title="Memory Usage"
                          value={metric.memoryUsage}
                          unit="%"
                          icon={MemoryStick}
                          color={{
                            bg: "bg-emerald-50",
                            text: "text-emerald-700",
                            bar: "bg-emerald-600",
                          }}
                          description={`${metric.memoryUsedGB ?? "--"} GB used of ${metric.memoryTotalGB ?? "--"} GB`}
                        />

                        <MetricCard
                          title="Disk Usage"
                          value={metric.diskUsage}
                          unit="%"
                          icon={HardDrive}
                          color={{
                            bg: "bg-amber-50",
                            text: "text-amber-700",
                            bar: "bg-amber-500",
                          }}
                          description={`${metric.diskUsedGB ?? "--"} GB used of ${metric.diskTotalGB ?? "--"} GB`}
                        />
                      </div>

                      {/* HISTORICAL CHARTS */}

                      <div className="mt-7">
                        <div className="flex items-center gap-2 mb-4">
                          <TrendingUp size={17} className="text-[#153967]" />

                          <h4 className="font-semibold text-slate-900 text-sm">
                            Historical Performance
                          </h4>

                          <span className="text-xs text-slate-500">
                            ({history.length} readings)
                          </span>
                        </div>

                        {historyErrors[server._id] ? (
                          <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                            {historyErrors[server._id]}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                            <HistoryChart
                              title="CPU Utilization"
                              data={history}
                              dataKey="cpuUsage"
                              color="#2563eb"
                              icon={Cpu}
                            />

                            <HistoryChart
                              title="Memory Utilization"
                              data={history}
                              dataKey="memoryUsage"
                              color="#059669"
                              icon={MemoryStick}
                            />

                            <HistoryChart
                              title="Disk Utilization"
                              data={history}
                              dataKey="diskUsage"
                              color="#d97706"
                              icon={HardDrive}
                            />
                          </div>
                        )}
                      </div>

                      {/* UPTIME AND LAST COLLECTION */}

                      <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-2">
                          <Clock size={14} />
                          Uptime: {formatUptime(metric.uptimeSeconds)}
                        </span>

                        <span>
                          Last collected:{" "}
                          {metric.collectedAt
                            ? new Date(metric.collectedAt).toLocaleString()
                            : "Unknown"}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                      <AlertCircle
                        className="mx-auto text-amber-600 mb-3"
                        size={24}
                      />

                      <p className="text-sm text-slate-600">
                        No monitoring data has been received for this server.
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        Run the monitoring agent to submit its first metrics.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* REFRESH INFORMATION */}

      <div className="flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-500">
        <span>Automatic refresh interval: 30 seconds</span>

        <span>
          Last page refresh:{" "}
          {lastRefresh
            ? lastRefresh.toLocaleTimeString()
            : "Not yet refreshed"}
        </span>
      </div>
    </div>
  );
}
