
import { useEffect, useState } from "react";
import {
  Server,
  Activity,
  ShieldCheck,
  Cloud,
  RefreshCw,
  ArrowUpRight,
  Monitor,
  Clock,
} from "lucide-react";
import api from "../services/api";

export default function Dashboard() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/servers");
      setServers(response.data.data || []);
    } catch (err) {
      setError("Unable to retrieve infrastructure data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const online = servers.filter(
    (server) => server.status === "Online"
  ).length;

  const offline = servers.filter(
    (server) => server.status === "Offline"
  ).length;

  const unknown = servers.filter(
    (server) =>
      !["Online", "Offline"].includes(server.status)
  ).length;

  const cards = [
    {
      title: "Total Servers",
      value: servers.length,
      icon: Server,
      color: "text-blue-700",
      bg: "bg-blue-50",
      border: "border-blue-100",
    },
    {
      title: "Online Servers",
      value: online,
      icon: Activity,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
    },
    {
      title: "Offline Servers",
      value: offline,
      icon: ShieldCheck,
      color: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-100",
    },
    {
      title: "Unknown Status",
      value: unknown,
      icon: Cloud,
      color: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-100",
    },
  ];

  return (
    <div className="space-y-6 text-slate-800">

      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
            Infrastructure Management
          </p>

          <h2 className="text-2xl font-bold text-slate-800">
            Infrastructure Overview
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Monitor and manage your enterprise infrastructure from one place.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:border-blue-300 transition disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <div
                  className={`p-3 rounded-lg border ${card.bg} ${card.color} ${card.border}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <p className="text-3xl font-bold mt-5 text-slate-800">
                {loading ? "—" : card.value}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                Based on registered server records
              </p>
            </div>
          );
        })}
      </div>

      {/* Infrastructure Status and Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Infrastructure Status */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h3 className="font-semibold text-slate-800">
                Infrastructure Status
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Current registered server status
              </p>
            </div>

            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <Activity size={20} />
            </div>
          </div>

          <div className="space-y-6">
            {[
              {
                label: "Online",
                count: online,
                color: "bg-emerald-500",
                textColor: "text-emerald-700",
              },
              {
                label: "Offline",
                count: offline,
                color: "bg-red-500",
                textColor: "text-red-700",
              },
              {
                label: "Unknown / Maintenance",
                count: unknown,
                color: "bg-amber-500",
                textColor: "text-amber-700",
              },
            ].map((item) => {
              const percentage =
                servers.length > 0
                  ? (item.count / servers.length) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="flex justify-between items-center text-sm mb-2">
                    <span className="font-medium text-slate-600">
                      {item.label}
                    </span>

                    <span className={`font-semibold ${item.textColor}`}>
                      {loading ? "—" : item.count}
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{
                        width: `${loading ? 0 : percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-500 leading-relaxed">
              Status is based on stored inventory records. Live health checks
              depend on the monitoring agent.
            </p>
          </div>
        </div>

        {/* Infrastructure Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-800">
                Infrastructure Summary
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Registered environments
              </p>
            </div>

            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <Cloud size={20} />
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {[
              {
                name: "On-Premises",
                icon: Server,
              },
              {
                name: "Azure",
                icon: Cloud,
              },
              {
                name: "AWS",
                icon: Cloud,
              },
              {
                name: "GCP",
                icon: Cloud,
              },
            ].map((environment) => {
              const count = servers.filter(
                (server) => server.environment === environment.name
              ).length;

              const Icon = environment.icon;

              return (
                <div
                  key={environment.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-50 text-slate-500">
                      <Icon size={17} />
                    </div>

                    <span className="text-sm text-slate-600">
                      {environment.name}
                    </span>
                  </div>

                  <span className="text-sm font-semibold text-slate-800">
                    {loading ? "—" : count}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Environment counts are calculated from registered server records.
            </p>
          </div>
        </div>
      </div>

      {/* Registered Infrastructure */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-800">
              Registered Infrastructure
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Recently added servers
            </p>
          </div>

          <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
            <Monitor size={20} />
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            Loading infrastructure...
          </p>
        ) : servers.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No servers registered yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Server
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Hostname
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    IP Address
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Environment
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {servers.slice(0, 5).map((server) => (
                  <tr
                    key={server._id}
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
                          <Server size={18} />
                        </div>

                        <span className="text-sm font-medium text-slate-800">
                          {server.serverName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {server.hostname || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {server.ipAddress || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {server.environment || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full ${
                          server.status === "Online"
                            ? "bg-emerald-50 text-emerald-700"
                            : server.status === "Offline"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            server.status === "Online"
                              ? "bg-emerald-500"
                              : server.status === "Offline"
                              ? "bg-red-500"
                              : "bg-amber-500"
                          }`}
                        />

                        {server.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Monitoring Integration Information */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex items-start gap-4">
        <div className="p-3 rounded-lg bg-white text-blue-700 border border-blue-100">
          <Clock size={21} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-800">
            Live Monitoring Integration
          </h3>

          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            The infrastructure inventory is connected. The monitoring agent
            collects CPU, memory, disk and service health metrics from
            configured infrastructure.
          </p>

          <span className="inline-block mt-3 text-xs font-semibold text-blue-700">
            Infrastructure monitoring
          </span>
        </div>
      </div>

    </div>
  );
}
