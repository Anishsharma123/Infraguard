
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Server,
  Pencil,
  Trash2,
  RefreshCw,
  X,
} from "lucide-react";
import api from "../services/api";

const initialForm = {
  serverName: "",
  hostname: "",
  ipAddress: "",
  operatingSystem: "",
  serverType: "Domain Controller",
  environment: "On-Premises",
  location: "",
  description: "",
};

export default function Servers() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchServers = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/servers");
      setServers(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load servers. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (server) => {
    setEditingId(server._id);
    setForm({
      serverName: server.serverName || "",
      hostname: server.hostname || "",
      ipAddress: server.ipAddress || "",
      operatingSystem: server.operatingSystem || "",
      serverType: server.serverType || "Other",
      environment: server.environment || "On-Premises",
      location: server.location || "",
      description: server.description || "",
    });
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/servers/${editingId}`, form);
      } else {
        await api.post("/servers", form);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      await fetchServers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save server details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this server record?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/servers/${id}`);
      await fetchServers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete server."
      );
    }
  };

  const filteredServers = servers.filter((server) =>
    [
      server.serverName,
      server.hostname,
      server.ipAddress,
      server.serverType,
      server.environment,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const statusStyle = {
    Online: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Offline: "bg-red-50 text-red-700 border-red-200",
    Maintenance: "bg-amber-50 text-amber-700 border-amber-200",
    Unknown: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#153967] focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6 text-slate-800">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Infrastructure</span>
            <span>/</span>
            <span className="font-medium text-[#153967]">Servers</span>
          </div>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
            Server Inventory
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor your organization's infrastructure servers.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#153967] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4b82]"
        >
          <Plus size={17} />
          Add Server
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Servers
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#153967]">
              <Server size={20} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-800">
            {servers.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Registered infrastructure assets
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Online</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Server size={20} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-600">
            {servers.filter((s) => s.status === "Online").length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Servers currently reporting online
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Offline</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <Server size={20} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-red-600">
            {servers.filter((s) => s.status === "Offline").length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Servers currently reporting offline
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Server Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-800">
              Registered Servers
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              View and manage server inventory records.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:w-64">
              <Search size={17} className="shrink-0 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search servers..."
                aria-label="Search servers"
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              type="button"
              onClick={fetchServers}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#153967]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Server</th>
                <th className="px-5 py-4 font-semibold">IP Address</th>
                <th className="px-5 py-4 font-semibold">Type</th>
                <th className="px-5 py-4 font-semibold">Environment</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-slate-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw size={16} className="animate-spin" />
                      Loading servers...
                    </div>
                  </td>
                </tr>
              ) : filteredServers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-slate-500"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Server size={28} className="text-slate-300" />
                      <p className="font-medium text-slate-600">
                        No servers found.
                      </p>
                      <p className="text-xs text-slate-400">
                        Try changing your search or add a new server.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredServers.map((server) => (
                  <tr
                    key={server._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#153967]">
                          <Server size={18} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {server.serverName}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {server.hostname}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {server.ipAddress}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {server.serverType}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {server.environment}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                          statusStyle[server.status] || statusStyle.Unknown
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {server.status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(server)}
                          title="Edit server"
                          aria-label={`Edit ${server.serverName}`}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-[#153967]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(server._id)}
                          title="Delete server"
                          aria-label={`Delete ${server.serverName}`}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          Showing {filteredServers.length} of {servers.length} servers
        </div>
      </div>

      {/* Add / Edit Server Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {editingId ? "Edit Server" : "Add New Server"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the server information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["serverName", "Server Name"],
                  ["hostname", "Hostname"],
                  ["ipAddress", "IP Address"],
                  ["operatingSystem", "Operating System"],
                  ["location", "Location"],
                ].map(([name, label]) => (
                  <label key={name} className="space-y-2">
                    <span className="block text-sm font-medium text-slate-600">
                      {label}
                    </span>
                    <input
                      required
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder={`Enter ${label.toLowerCase()}`}
                    />
                  </label>
                ))}

                <label className="space-y-2">
                  <span className="block text-sm font-medium text-slate-600">
                    Server Type
                  </span>
                  <select
                    name="serverType"
                    value={form.serverType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {[
                      "Domain Controller",
                      "File Server",
                      "DNS Server",
                      "DHCP Server",
                      "Web Server",
                      "Database Server",
                      "Monitoring Server",
                      "Other",
                    ].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="block text-sm font-medium text-slate-600">
                    Environment
                  </span>
                  <select
                    name="environment"
                    value={form.environment}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {["On-Premises", "Azure", "AWS", "GCP"].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-600">
                  Description
                </span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  className={inputClass}
                  placeholder="Describe this server..."
                />
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#153967] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4b82] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Server"
                    : "Add Server"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
