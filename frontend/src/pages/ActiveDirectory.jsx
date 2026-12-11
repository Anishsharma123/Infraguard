
import { useEffect, useMemo, useState } from "react";
import {
  Network,
  Server,
  Users,
  User,
  FolderTree,
  FileCog,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Search,
  Plus,
  Database,
  Clock,
  ShieldCheck,
  Monitor,
  AlertCircle,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";

const API_URL =
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api") +
  "/active-directory";

// ==================================================
// GENERAL HELPERS
// ==================================================

function formatDate(date) {
  if (!date) return "Never";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown";

  return parsed.toLocaleString();
}

function normalizeDN(dn) {
  return String(dn || "").toLowerCase();
}

function StatusLabel({ enabled, trueLabel = "Enabled", falseLabel = "Disabled" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${
      enabled ? "text-emerald-700" : "text-red-700"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        enabled ? "bg-emerald-400" : "bg-red-400"
      }`} />
      {enabled ? trueLabel : falseLabel}
    </span>
  );
}

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">{title}</p>
        <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
          <Icon size={19} />
        </div>
      </div>
      <h2 className="text-3xl font-semibold mt-4 text-slate-800">{value}</h2>
      <p className="text-xs text-slate-500 mt-2">{description}</p>
    </div>
  );
}

function EmptyState({ title, description, icon: Icon = Database }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
        <Icon size={26} />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      <p className="text-sm text-slate-500 mt-2 max-w-md leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm text-slate-700 mt-1 break-all">
        {value === null || value === undefined || value === ""
          ? "—"
          : String(value)}
      </p>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, count }) {
  return (
    <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Icon size={17} className="text-blue-700" />
        <h3 className="font-medium text-sm text-slate-800">{title}</h3>
      </div>
      {count !== undefined && (
        <span className="text-xs text-slate-500">{count}</span>
      )}
    </div>
  );
}

// ==================================================
// DATA TABLE
// ==================================================

function DataTable({ columns, rows, onSelect, emptyTitle }) {
  if (!rows.length) {
    return (
      <EmptyState
        title={emptyTitle || "No records found"}
        description="No matching directory objects were found."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-200 text-xs text-slate-500 bg-slate-50">
            {columns.map((column) => (
              <th key={column.key} className="px-5 py-3 font-medium whitespace-nowrap">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={
                row.distinguishedName ||
                row.id ||
                row.username ||
                row.name ||
                index
              }
              onClick={() => onSelect?.(row)}
              className={`border-b border-slate-100 transition ${
                onSelect ? "cursor-pointer hover:bg-slate-50" : ""
              }`}
            >
              {columns.map((column) => (
                <td key={column.key} className="px-5 py-4 text-sm text-slate-600">
                  {column.render
                    ? column.render(row)
                    : row[column.key] || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ==================================================
// DIRECTORY TREE
// ==================================================

function DirectoryTreeNode({ node, onSelect, level = 0 }) {
  const [expanded, setExpanded] = useState(level < 1);
  const hasChildren = node.children?.length > 0;

  return (
    <div>
      <div
        className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-slate-100 cursor-pointer"
        style={{ paddingLeft: `${12 + level * 20}px` }}
        onClick={() => {
          onSelect(node.data);
          if (hasChildren) setExpanded((current) => !current);
        }}
      >
        {hasChildren ? (
          expanded
            ? <ChevronDown size={15} className="text-slate-500 shrink-0" />
            : <ChevronRight size={15} className="text-slate-500 shrink-0" />
        ) : (
          <span className="w-[15px]" />
        )}

        <FolderTree size={16} className="text-blue-700 shrink-0" />
        <span className="text-sm text-slate-700 truncate">{node.data.name}</span>
        <span className="ml-auto text-xs text-slate-400">
          {node.children?.length || 0}
        </span>
      </div>

      {expanded && node.children?.map((child) => (
        <DirectoryTreeNode
          key={child.data.distinguishedName}
          node={child}
          onSelect={onSelect}
          level={level + 1}
        />
      ))}
    </div>
  );
}

function buildDirectoryTree(ous, domainDN, domainName) {
  const nodes = new Map();

  ous.forEach((ou) => {
    nodes.set(ou.distinguishedName, {
      data: ou,
      children: [],
    });
  });

  nodes.forEach((node) => {
    const parent = nodes.get(node.data.parent);
    if (parent) parent.children.push(node);
  });

  const roots = Array.from(nodes.values()).filter(
    (node) => !nodes.has(node.data.parent)
  );

  return {
    data: {
      name: domainName || "Domain",
      distinguishedName: domainDN || "",
      description: "Domain root",
    },
    children: roots,
  };
}

// ==================================================
// USER LOCATION: OU OR DEFAULT CONTAINER
// ==================================================

function getUserLocation(user, ous) {
  if (!user?.distinguishedName) {
    return {
      name: "Unknown",
      distinguishedName: "",
      type: "Unknown",
    };
  }

  const userDN = normalizeDN(user.distinguishedName);

  const matchingOU = ous
    .filter((ou) => {
      const ouDN = normalizeDN(ou.distinguishedName);
      return ouDN && (userDN.endsWith("," + ouDN) || userDN === ouDN);
    })
    .sort(
      (a, b) =>
        b.distinguishedName.length - a.distinguishedName.length
    )[0];

  if (matchingOU) {
    return {
      name: matchingOU.name,
      distinguishedName: matchingOU.distinguishedName,
      type: "Organizational Unit",
    };
  }

  const commaIndex = user.distinguishedName.indexOf(",");
  const parentDN = commaIndex >= 0
    ? user.distinguishedName.substring(commaIndex + 1)
    : "";

  const firstComponent = parentDN.split(",")[0] || "";
  const containerName = firstComponent.replace(/^CN=/i, "");

  if (["Users", "Computers"].includes(containerName)) {
    return {
      name: containerName,
      distinguishedName: parentDN,
      type: "Default Container",
    };
  }

  if (parentDN) {
    return {
      name: "Domain Root",
      distinguishedName: parentDN,
      type: "Domain",
    };
  }

  return {
    name: "Unknown",
    distinguishedName: "",
    type: "Unknown",
  };
}

// ==================================================
// USER DIRECT AND NESTED GROUP MEMBERSHIP
// ==================================================

function getUserGroups(user, groups) {
  const userDN = normalizeDN(user?.distinguishedName);
  if (!userDN) return [];

  const directGroups = groups.filter((group) =>
    (group.members || []).some(
      (member) => normalizeDN(member) === userDN
    )
  );

  const discovered = new Map();

  directGroups.forEach((group) => {
    discovered.set(normalizeDN(group.distinguishedName), {
      ...group,
      membershipType: "Direct",
    });
  });

  let currentLevel = directGroups;

  while (currentLevel.length > 0) {
    const currentDNs = new Set(
      currentLevel.map((group) => normalizeDN(group.distinguishedName))
    );

    const nextLevel = groups.filter((group) => {
      const groupDN = normalizeDN(group.distinguishedName);
      if (!groupDN || discovered.has(groupDN)) return false;

      return (group.members || []).some((member) =>
        currentDNs.has(normalizeDN(member))
      );
    });

    nextLevel.forEach((group) => {
      discovered.set(normalizeDN(group.distinguishedName), {
        ...group,
        membershipType: "Nested",
      });
    });

    currentLevel = nextLevel;
  }

  return Array.from(discovered.values());
}

// ==================================================
// USER LINKED GPOS
// ==================================================

function getUserLinkedGPOs(user, ous, gpos, domainDN) {
  const userDN = normalizeDN(user?.distinguishedName);
  if (!userDN) return [];

  const applicableLocations = [
    domainDN,
    ...ous
      .filter((ou) => {
        const ouDN = normalizeDN(ou.distinguishedName);
        return ouDN && (userDN.endsWith("," + ouDN) || userDN === ouDN);
      })
      .map((ou) => ou.distinguishedName),
  ].filter(Boolean);

  const locationSet = new Set(
    applicableLocations.map(normalizeDN)
  );

  return gpos
    .filter((gpo) =>
      (gpo.links || []).some((link) =>
        locationSet.has(normalizeDN(link))
      )
    )
    .map((gpo) => ({
      ...gpo,
      matchedLocations: (gpo.links || []).filter((link) =>
        locationSet.has(normalizeDN(link))
      ),
    }));
}

// ==================================================
// GROUP RELATIONSHIP EXPLORER
// ==================================================

function getGroupRelationship(selectedGroup, users, groups, computers) {
  const emptyResult = {
    directUsers: [],
    directComputers: [],
    nestedGroups: [],
    indirectUsers: [],
    indirectComputers: [],
  };

  if (!selectedGroup?.distinguishedName) return emptyResult;

  const userMap = new Map(
    users.map((user) => [
      normalizeDN(user.distinguishedName),
      user,
    ])
  );

  const computerMap = new Map(
    computers.map((computer) => [
      normalizeDN(computer.distinguishedName),
      computer,
    ])
  );

  const groupMap = new Map(
    groups.map((group) => [
      normalizeDN(group.distinguishedName),
      group,
    ])
  );

  const directUsers = [];
  const directComputers = [];
  const nestedGroups = [];
  const indirectUsers = [];
  const indirectComputers = [];

  const visitedGroups = new Set([
    normalizeDN(selectedGroup.distinguishedName),
  ]);

  const queue = [];

  // Classify direct members
  (selectedGroup.members || []).forEach((memberDN) => {
    const dn = normalizeDN(memberDN);

    if (userMap.has(dn)) {
      directUsers.push(userMap.get(dn));
    } else if (computerMap.has(dn)) {
      directComputers.push(computerMap.get(dn));
    } else if (groupMap.has(dn)) {
      const group = groupMap.get(dn);

      nestedGroups.push({
        ...group,
        membershipType: "Direct",
      });

      visitedGroups.add(dn);
      queue.push(group);
    }
  });

  // Traverse nested groups
  while (queue.length > 0) {
    const currentGroup = queue.shift();

    (currentGroup.members || []).forEach((memberDN) => {
      const dn = normalizeDN(memberDN);

      if (userMap.has(dn)) {
        const user = userMap.get(dn);

        if (
          !directUsers.some(
            (item) => normalizeDN(item.distinguishedName) === dn
          ) &&
          !indirectUsers.some(
            (item) => normalizeDN(item.distinguishedName) === dn
          )
        ) {
          indirectUsers.push({
            ...user,
            throughGroup: currentGroup.name,
          });
        }
      } else if (computerMap.has(dn)) {
        const computer = computerMap.get(dn);

        if (
          !directComputers.some(
            (item) => normalizeDN(item.distinguishedName) === dn
          ) &&
          !indirectComputers.some(
            (item) => normalizeDN(item.distinguishedName) === dn
          )
        ) {
          indirectComputers.push({
            ...computer,
            throughGroup: currentGroup.name,
          });
        }
      } else if (groupMap.has(dn) && !visitedGroups.has(dn)) {
        const nestedGroup = groupMap.get(dn);

        visitedGroups.add(dn);

        nestedGroups.push({
          ...nestedGroup,
          membershipType: "Nested",
        });

        queue.push(nestedGroup);
      }
    });
  }

  return {
    directUsers,
    directComputers,
    nestedGroups,
    indirectUsers,
    indirectComputers,
  };
}

// ==================================================
// MAIN COMPONENT
// ==================================================

export default function ActiveDirectory() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [selectedObject, setSelectedObject] = useState(null);
  const [search, setSearch] = useState("");
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Group creation workflow
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupPath, setGroupPath] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [groupSubmitting, setGroupSubmitting] = useState(false);
  const [groupMessage, setGroupMessage] = useState("");
  const [groupError, setGroupError] = useState("");

  // ------------------------------------------------
  // FETCH INVENTORY
  // ------------------------------------------------

  const fetchInventory = async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to retrieve Active Directory inventory."
        );
      }

      setInventory(result.data);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInventory();

    const interval = setInterval(() => {
      fetchInventory(true);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ------------------------------------------------
  // INVENTORY DATA
  // ------------------------------------------------

  const users = inventory?.users || [];
  const groups = inventory?.groups || [];
  const ous = inventory?.organizationalUnits || [];
  const gpos = inventory?.groupPolicies || [];
  const computers = inventory?.computers || [];
  const dcs = inventory?.domainControllers || [];

  const domainName =
    inventory?.domainInfo?.domainName ||
    inventory?.domain ||
    "contoso.com";

  const domainDN = inventory?.domainInfo?.distinguishedName || "";
  const domainController = inventory?.domainController || "DC03";
  const lastSynced = inventory?.lastSynced;

  const openGroupModal = () => {
    setGroupName("");
    setGroupDescription("");
    setGroupPath(domainDN);
    setGroupMessage("");
    setGroupError("");
    setShowGroupModal(true);
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();
    setGroupSubmitting(true);
    setGroupError("");
    setGroupMessage("");

    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const headers = {
      "Content-Type": "application/json",
      "x-admin-key": adminKey.trim(),
    };

    try {
      if (!groupName.trim() || !groupPath || !adminKey.trim()) {
        throw new Error("Group name, destination OU and admin key are required.");
      }

      // The current DC03 agent supports Global Security groups only.
      const createResponse = await fetch(`${apiBase}/ad-actions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          actionType: "CREATE_GROUP",
          payload: {
            name: groupName.trim(),
            path: groupPath,
            description: groupDescription.trim(),
          },
        }),
      });
      const createResult = await createResponse.json();
      if (!createResponse.ok) {
        throw new Error(createResult.message || "Could not submit group request.");
      }

      const actionId = createResult.action?._id;
      if (!actionId) throw new Error("Backend did not return an action ID.");

      const approveResponse = await fetch(`${apiBase}/ad-actions/${actionId}/approve`, {
        method: "POST",
        headers,
      });
      const approveResult = await approveResponse.json();
      if (!approveResponse.ok) {
        throw new Error(approveResult.message || "Could not approve group request.");
      }

      setGroupMessage(`Request ${actionId} approved and queued. DC03 will execute it shortly.`);
      setGroupName("");
      setGroupDescription("");
    } catch (err) {
      setGroupError(err.message || "Group request failed.");
    } finally {
      setGroupSubmitting(false);
    }
  };

  // ------------------------------------------------
  // DIRECTORY TREE
  // ------------------------------------------------

  const directoryTree = useMemo(
    () => buildDirectoryTree(ous, domainDN, domainName),
    [ous, domainDN, domainName]
  );

  // ------------------------------------------------
  // SEARCH
  // ------------------------------------------------

  const filterRows = (rows, fields) => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;

    return rows.filter((row) =>
      fields.some((field) =>
        String(row[field] ?? "").toLowerCase().includes(term)
      )
    );
  };

  const filteredUsers = filterRows(users, [
    "name", "username", "email", "department", "distinguishedName",
  ]);

  const filteredGroups = filterRows(groups, [
    "name", "groupScope", "groupCategory", "description", "distinguishedName",
  ]);

  const filteredOUs = filterRows(ous, [
    "name", "description", "distinguishedName",
  ]);

  const filteredGPOs = filterRows(gpos, [
    "displayName", "id", "owner", "gpoStatus",
  ]);

  // ------------------------------------------------
  // SELECTED OBJECTS
  // ------------------------------------------------

  const selectedUser =
    activeSection === "Users" && selectedObject?.username
      ? selectedObject
      : null;

  const selectedGroup =
    activeSection === "Groups" && selectedObject?.groupScope
      ? selectedObject
      : null;

  const selectedUserOU = selectedUser
    ? getUserLocation(selectedUser, ous)
    : null;

  const selectedUserGroups = selectedUser
    ? getUserGroups(selectedUser, groups)
    : [];

  const selectedUserGPOs = selectedUser
    ? getUserLinkedGPOs(selectedUser, ous, gpos, domainDN)
    : [];

  const groupRelationship = selectedGroup
    ? getGroupRelationship(selectedGroup, users, groups, computers)
    : null;

  // ------------------------------------------------
  // TABLE COLUMNS
  // ------------------------------------------------

  const userColumns = [
    { key: "name", label: "Name" },
    { key: "username", label: "Username" },
    {
      key: "location",
      label: "Organizational Unit",
      render: (row) => getUserLocation(row, ous).name,
    },
    {
      key: "groups",
      label: "Group Membership",
      render: (row) => {
        const memberships = getUserGroups(row, groups);
        return memberships.length
          ? memberships.map((group) => group.name).join(", ")
          : "No direct groups";
      },
    },
    {
      key: "enabled",
      label: "Status",
      render: (row) => <StatusLabel enabled={row.enabled} />,
    },
  ];

  const groupColumns = [
    { key: "name", label: "Group Name" },
    { key: "groupScope", label: "Scope" },
    { key: "groupCategory", label: "Category" },
    {
      key: "members",
      label: "Direct Members",
      render: (row) => row.members?.length || 0,
    },
  ];

  const ouColumns = [
    { key: "name", label: "OU Name" },
    { key: "description", label: "Description" },
    { key: "distinguishedName", label: "Distinguished Name" },
  ];

  const gpoColumns = [
    { key: "displayName", label: "Policy Name" },
    { key: "id", label: "GPO ID" },
    { key: "owner", label: "Owner" },
    { key: "gpoStatus", label: "Status" },
    {
      key: "links",
      label: "Linked Locations",
      render: (row) => row.links?.length || 0,
    },
    {
      key: "securityFilters",
      label: "Security Filters",
      render: (row) => row.securityFilters?.length || 0,
    },
  ];

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <div className="space-y-7 text-slate-800">

      {/* PAGE HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Network size={24} className="text-blue-700" />
            <h1 className="text-2xl font-semibold text-slate-800">
              Active Directory
            </h1>
          </div>

          <p className="text-sm text-slate-500 mt-2">
            Monitor and manage domain users, groups, organizational units and policies.
          </p>
        </div>

        <button
          onClick={() => fetchInventory(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#153967] hover:bg-blue-800 disabled:opacity-50 text-white text-sm transition"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh Directory"}
        </button>
      </div>

      {/* DOMAIN CONNECTION */}

      <div className={`bg-white border rounded-xl p-5 shadow-sm ${
        inventory ? "border-emerald-200" : "border-red-200"
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-lg bg-blue-50 text-blue-700">
              <Server size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">{domainName}</h2>
              <p className="text-sm text-slate-500 mt-1">
                Active Directory domain
              </p>

              <div className="flex items-center gap-2 mt-2">
                {inventory ? (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span className="text-xs text-emerald-700">
                      Directory inventory connected
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle size={14} className="text-red-600" />
                    <span className="text-xs text-red-700">
                      Directory inventory unavailable
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="text-left md:text-right">
            <p className="text-xs text-slate-500">Domain Controller</p>
            <p className="text-sm font-medium mt-1 text-slate-800">
              {domainController}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {dcs[0]?.ipv4Address || "192.168.100.10"}
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-5 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={15} className="text-blue-700" />
            Last synchronized: {formatDate(lastSynced)}
          </div>

          <span className={`text-xs ${
            inventory?.syncStatus === "Success"
              ? "text-emerald-700"
              : "text-slate-500"
          }`}>
            {inventory?.syncStatus || "Not synchronized"}
          </span>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
          <AlertCircle size={18} className="text-red-600 mt-0.5" />
          <div>
            <p className="text-sm text-red-700 font-medium">
              Unable to load Active Directory inventory
            </p>
            <p className="text-xs text-slate-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* LOADING */}

      {loading && !inventory && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm">
          <RefreshCw size={24} className="animate-spin text-blue-700 mx-auto" />
          <p className="text-sm text-slate-500 mt-3">
            Loading Active Directory inventory...
          </p>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Domain Users"
          value={inventory ? users.length : "—"}
          description="Discovered user accounts"
          icon={User}
        />
        <StatCard
          title="Security Groups"
          value={inventory ? groups.length : "—"}
          description="Discovered directory groups"
          icon={Users}
        />
        <StatCard
          title="Organizational Units"
          value={inventory ? ous.length : "—"}
          description="Discovered directory units"
          icon={FolderTree}
        />
        <StatCard
          title="Group Policies"
          value={inventory ? gpos.length : "—"}
          description="Discovered policy objects"
          icon={FileCog}
        />
      </div>

      {/* ADDITIONAL COUNTS */}

      {inventory && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
            <Monitor className="text-blue-700" size={20} />
            <div>
              <p className="text-xs text-slate-500">Domain Computers</p>
              <p className="text-lg font-semibold text-slate-800">
                {computers.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
            <ShieldCheck className="text-blue-700" size={20} />
            <div>
              <p className="text-xs text-slate-500">Domain Controllers</p>
              <p className="text-lg font-semibold text-slate-800">
                {dcs.length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* NAVIGATION */}

      <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-sm">
        <div className="flex gap-1 overflow-x-auto">
          {[
            { name: "Overview", icon: Network },
            { name: "Directory", icon: FolderTree },
            { name: "Users", icon: User },
            { name: "Groups", icon: Users },
            { name: "Organizational Units", icon: Server },
            { name: "Group Policies", icon: FileCog },
          ].map((section) => {
            const Icon = section.icon;
            const active = activeSection === section.name;

            return (
              <button
                key={section.name}
                onClick={() => {
                  setActiveSection(section.name);
                  setSearch("");
                  setSelectedObject(null);
                }}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm whitespace-nowrap transition ${
                  active
                    ? "bg-blue-50 text-blue-800 border border-blue-200"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon size={17} />
                {section.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* OVERVIEW */}

      {activeSection === "Overview" && inventory && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold text-slate-800">
                Directory Hierarchy
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Explore your domain's organizational structure.
              </p>
            </div>
            <div className="p-5">
              <DirectoryTreeNode
                node={directoryTree}
                onSelect={setSelectedObject}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold text-slate-800">Object Details</h2>
              <p className="text-xs text-slate-500 mt-1">
                Selected directory object
              </p>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-blue-50 text-blue-700">
                  <Network size={22} />
                </div>
                <div>
                  <h3 className="font-medium text-slate-800">
                    {selectedObject?.name || domainName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedObject ? "Organizational Unit" : "Domain"}
                  </p>
                </div>
              </div>

              <DetailItem label="Domain Name" value={domainName} />
              <DetailItem label="Domain Controller" value={domainController} />

              {selectedObject && (
                <>
                  <DetailItem
                    label="Distinguished Name"
                    value={selectedObject.distinguishedName}
                  />
                  <DetailItem
                    label="Description"
                    value={selectedObject.description || "No description"}
                  />
                </>
              )}

              <div className="border-t border-slate-200 pt-4">
                <DetailItem
                  label="Last synchronization"
                  value={formatDate(lastSynced)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === "Overview" && !inventory && !loading && (
        <EmptyState
          title="Directory inventory unavailable"
          description="Refresh after synchronizing your Active Directory inventory from DC03."
        />
      )}

      {/* DIRECTORY */}

      {activeSection === "Directory" && inventory && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-semibold text-slate-800">Domain Hierarchy</h2>
              <p className="text-xs text-slate-500 mt-1">
                Browse organizational units and nested structure.
              </p>
            </div>
            <div className="p-5">
              <DirectoryTreeNode
                node={directoryTree}
                onSelect={setSelectedObject}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <SectionHeading
              icon={Monitor}
              title="Domain Computers"
              count={computers.length}
            />
            <DataTable
              columns={[
                { key: "name", label: "Computer Name" },
                { key: "operatingSystem", label: "Operating System" },
                {
                  key: "enabled",
                  label: "Status",
                  render: (row) => <StatusLabel enabled={row.enabled} />,
                },
                {
                  key: "lastLogonDate",
                  label: "Last Logon",
                  render: (row) => formatDate(row.lastLogonDate),
                },
              ]}
              rows={computers}
              emptyTitle="No computers discovered"
              onSelect={setSelectedObject}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <SectionHeading
              icon={ShieldCheck}
              title="Domain Controllers"
              count={dcs.length}
            />
            <DataTable
              columns={[
                { key: "name", label: "Name" },
                { key: "hostname", label: "Hostname" },
                { key: "ipv4Address", label: "IPv4 Address" },
                { key: "operatingSystem", label: "Operating System" },
                { key: "site", label: "Site" },
              ]}
              rows={dcs}
              emptyTitle="No domain controllers discovered"
              onSelect={setSelectedObject}
            />
          </div>
        </div>
      )}

      {/* USERS */}

      {activeSection === "Users" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">Domain Users</h2>
              <p className="text-xs text-slate-500 mt-1">
                {users.length} user accounts discovered
              </p>
            </div>
            <button
              disabled
              title="Secure management agent setup required."
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-100 text-blue-400 text-sm cursor-not-allowed"
            >
              <Plus size={16} />
              Create User
            </button>
          </div>

          <div className="p-5">
            <div className="relative max-w-md mb-5">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <DataTable
              columns={userColumns}
              rows={filteredUsers}
              emptyTitle="No users found"
              onSelect={setSelectedObject}
            />
          </div>
        </div>
      )}

      {/* USER RELATIONSHIP EXPLORER */}

      {selectedUser && (
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-lg text-slate-800">
                User Relationship Explorer
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Directory placement, group memberships and linked policies.
              </p>
            </div>
            <button
              onClick={() => setSelectedObject(null)}
              className="text-slate-500 hover:text-slate-900"
              title="Close details"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* USER PROFILE */}

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
                <User size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {selectedUser.name}
                </h3>
                <p className="text-sm text-slate-500">{selectedUser.username}</p>
                <div className="mt-1">
                  <StatusLabel enabled={selectedUser.enabled} />
                </div>
              </div>
            </div>

            {/* ACCOUNT INFORMATION */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <DetailItem
                  label="Email Address"
                  value={selectedUser.email || "Not configured"}
                />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <DetailItem
                  label="Department"
                  value={selectedUser.department || "Not specified"}
                />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <DetailItem
                  label="Last Logon"
                  value={formatDate(selectedUser.lastLogonDate)}
                />
              </div>
            </div>

            {/* OU / CONTAINER */}

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <FolderTree size={18} className="text-blue-700" />
                <h3 className="font-medium text-sm text-slate-800">
                  Organizational Unit / Container
                </h3>
              </div>
              <p className="text-sm text-slate-800">
                {selectedUserOU?.name || "Unknown"}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {selectedUserOU?.type}
              </p>
              <p className="text-xs text-slate-600 mt-2 break-all">
                {selectedUserOU?.distinguishedName}
              </p>
            </div>

            {/* GROUP MEMBERSHIPS */}

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Users size={18} className="text-blue-700" />
                <h3 className="font-medium text-sm text-slate-800">
                  Group Memberships
                </h3>
                <span className="ml-auto text-xs text-slate-500">
                  {selectedUserGroups.length} total
                </span>
              </div>

              <div className="space-y-4">
                {["Direct", "Nested"].map((type) => {
                  const matchingGroups = selectedUserGroups.filter(
                    (group) => group.membershipType === type
                  );

                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-slate-600">
                          {type} Memberships
                        </p>
                        <span className="text-xs text-slate-500">
                          {matchingGroups.length}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {matchingGroups.map((group) => (
                          <span
                            key={group.distinguishedName}
                            className={`text-xs px-2.5 py-1.5 rounded-md border ${
                              type === "Direct"
                                ? "bg-blue-50 border-blue-200 text-blue-800"
                                : "bg-purple-50 border-purple-200 text-purple-800"
                            }`}
                          >
                            {group.name}
                          </span>
                        ))}
                        {!matchingGroups.length && (
                          <p className="text-xs text-slate-500">
                            No {type.toLowerCase()} memberships found.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* LINKED GPOS */}

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck size={18} className="text-emerald-600" />
                <h3 className="font-medium text-sm text-slate-800">
                  GPOs Linked to User's OU Hierarchy
                </h3>
                <span className="ml-auto text-xs text-slate-500">
                  {selectedUserGPOs.length} linked
                </span>
              </div>

              {selectedUserGPOs.length ? (
                <div className="space-y-3">
                  {selectedUserGPOs.map((gpo) => (
                    <div
                      key={gpo.id}
                      className="border border-slate-200 rounded-lg p-3 bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slate-800">
                          {gpo.displayName}
                        </p>
                        <span className="text-xs text-blue-700">Linked</span>
                      </div>

                      <p className="text-xs text-slate-500 mt-2">
                        Linked at:
                      </p>
                      {gpo.matchedLocations.map((location) => (
                        <p
                          key={location}
                          className="text-xs text-slate-600 mt-1 break-all"
                        >
                          {location}
                        </p>
                      ))}

                      <div className="border-t border-slate-200 mt-3 pt-3">
                        <p className="text-xs text-slate-500 mb-2">
                          Security Filtering
                        </p>

                        {gpo.securityFilters?.length ? (
                          <div className="space-y-2">
                            {gpo.securityFilters.map((filter, index) => (
                              <div
                                key={filter.trusteeSid || index}
                                className="flex flex-wrap justify-between gap-2 text-xs"
                              >
                                <span className="text-slate-700">
                                  {filter.trusteeName}
                                </span>
                                <span className="text-slate-500">
                                  {filter.permission}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Security filtering information not collected.
                          </p>
                        )}
                      </div>

                      {gpo.wmiFilter?.name && (
                        <p className="text-xs text-slate-500 mt-3">
                          WMI Filter: {gpo.wmiFilter.name}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No linked GPOs found in this user's OU hierarchy.
                </p>
              )}

              <p className="text-xs text-amber-700 mt-4 leading-relaxed">
                Linked policies are not necessarily effective policies.
                Security filtering, inheritance, permissions and WMI filters
                must also be evaluated.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* GROUPS */}

      {activeSection === "Groups" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">Directory Groups</h2>
              <p className="text-xs text-slate-500 mt-1">
                {groups.length} groups discovered
              </p>
            </div>
            <button
              type="button"
              onClick={openGroupModal}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#153967] hover:bg-blue-800 text-white text-sm transition"
            >
              <Plus size={16} />
              Create Group
            </button>
          </div>

          <div className="p-5">
            <div className="relative max-w-md mb-5">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search groups..."
                className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <DataTable
              columns={groupColumns}
              rows={filteredGroups}
              emptyTitle="No groups found"
              onSelect={setSelectedObject}
            />
          </div>
        </div>
      )}

      {/* GROUP RELATIONSHIP EXPLORER */}

      {selectedGroup && groupRelationship && (
        <div className="bg-white border border-blue-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-lg text-slate-800">
                Group Relationship Explorer
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Explore group members and nested group relationships.
              </p>
            </div>
            <button
              onClick={() => setSelectedObject(null)}
              className="text-slate-500 hover:text-slate-900"
              title="Close details"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* GROUP PROFILE */}

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
                <Users size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {selectedGroup.name}
                </h3>
                <p className="text-sm text-slate-500">
                  {selectedGroup.groupScope} · {selectedGroup.groupCategory}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <DetailItem
                label="Distinguished Name"
                value={selectedGroup.distinguishedName}
              />
              <p className="text-xs text-slate-500 mt-3">
                {selectedGroup.description || "No description"}
              </p>
            </div>

            {/* GROUP SUMMARY */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                {
                  label: "Direct Users",
                  value: groupRelationship.directUsers.length,
                },
                {
                  label: "Nested Groups",
                  value: groupRelationship.nestedGroups.length,
                },
                {
                  label: "Direct Computers",
                  value: groupRelationship.directComputers.length,
                },
                {
                  label: "Indirect Users",
                  value: groupRelationship.indirectUsers.length,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-4"
                >
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-2xl font-semibold mt-2 text-slate-800">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* DIRECT USERS */}

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <SectionHeading
                icon={User}
                title="Direct User Members"
                count={groupRelationship.directUsers.length}
              />

              {groupRelationship.directUsers.length ? (
                <div className="divide-y divide-slate-100">
                  {groupRelationship.directUsers.map((user) => (
                    <div
                      key={user.distinguishedName}
                      className="p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <User size={17} className="text-blue-700" />
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {user.username}
                          </p>
                        </div>
                      </div>
                      <StatusLabel enabled={user.enabled} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">
                  No direct user members.
                </p>
              )}
            </div>

            {/* NESTED GROUPS */}

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <SectionHeading
                icon={Users}
                title="Nested Groups"
                count={groupRelationship.nestedGroups.length}
              />

              {groupRelationship.nestedGroups.length ? (
                <div className="divide-y divide-slate-100">
                  {groupRelationship.nestedGroups.map((group) => (
                    <div
                      key={group.distinguishedName}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <Users size={17} className="text-purple-600" />
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {group.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {group.groupScope} · {group.membershipType} member
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-purple-700">
                        {group.members?.length || 0} members
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">
                  No nested groups found.
                </p>
              )}
            </div>

            {/* INDIRECT USERS */}

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <SectionHeading
                icon={User}
                title="Indirect User Members"
                count={groupRelationship.indirectUsers.length}
              />

              {groupRelationship.indirectUsers.length ? (
                <div className="divide-y divide-slate-100">
                  {groupRelationship.indirectUsers.map((user) => (
                    <div
                      key={user.distinguishedName}
                      className="p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500">{user.username}</p>
                        <p className="text-xs text-purple-700 mt-1">
                          Through nested group membership
                        </p>
                      </div>
                      <StatusLabel enabled={user.enabled} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">
                  No indirect user members found.
                </p>
              )}
            </div>

            {/* COMPUTER MEMBERS */}

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <SectionHeading
                icon={Monitor}
                title="Computer Members"
                count={
                  groupRelationship.directComputers.length +
                  groupRelationship.indirectComputers.length
                }
              />

              {[
                ...groupRelationship.directComputers.map((computer) => ({
                  ...computer,
                  membershipType: "Direct",
                })),
                ...groupRelationship.indirectComputers.map((computer) => ({
                  ...computer,
                  membershipType: "Nested",
                })),
              ].length ? (
                <div className="divide-y divide-slate-100">
                  {[
                    ...groupRelationship.directComputers.map((computer) => ({
                      ...computer,
                      membershipType: "Direct",
                    })),
                    ...groupRelationship.indirectComputers.map((computer) => ({
                      ...computer,
                      membershipType: "Nested",
                    })),
                  ].map((computer) => (
                    <div
                      key={`${computer.distinguishedName}-${computer.membershipType}`}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <Monitor size={16} className="text-blue-700" />
                        <div>
                          <p className="text-sm text-slate-800">
                            {computer.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {computer.membershipType} member
                          </p>
                        </div>
                      </div>
                      <StatusLabel enabled={computer.enabled} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-xs text-slate-500">
                  No computer members found.
                </p>
              )}
            </div>

            <p className="text-xs text-amber-700 leading-relaxed">
              Membership is calculated from the collected group member
              distinguished names. This is not a complete Windows security-token
              or resource-access evaluation.
            </p>
          </div>
        </div>
      )}

      {/* ORGANIZATIONAL UNITS */}

      {activeSection === "Organizational Units" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                Organizational Units
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {ous.length} organizational units discovered
              </p>
            </div>
            <button
              disabled
              title="Secure management agent setup required."
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-100 text-blue-400 text-sm cursor-not-allowed"
            >
              <Plus size={16} />
              Create OU
            </button>
          </div>

          <div className="p-5">
            <div className="relative max-w-md mb-5">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search organizational units..."
                className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <DataTable
              columns={ouColumns}
              rows={filteredOUs}
              emptyTitle="No organizational units found"
              onSelect={setSelectedObject}
            />
          </div>
        </div>
      )}

      {/* GROUP POLICIES */}

      {activeSection === "Group Policies" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                Group Policy Objects
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {gpos.length} Group Policy Objects discovered
              </p>
            </div>
            <button
              disabled
              title="Secure management agent setup required."
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-100 text-blue-400 text-sm cursor-not-allowed"
            >
              <Plus size={16} />
              Create GPO
            </button>
          </div>

          <div className="p-5">
            <div className="relative max-w-md mb-5">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search group policies..."
                className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <DataTable
              columns={gpoColumns}
              rows={filteredGPOs}
              emptyTitle="No group policies found"
              onSelect={setSelectedObject}
            />
          </div>
        </div>
      )}

      {/* SELECTED GPO DETAILS */}

      {selectedObject &&
        activeSection === "Group Policies" && (
          <div className="bg-white border border-blue-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">
                Group Policy Details
              </h3>
              <button
                onClick={() => setSelectedObject(null)}
                className="text-slate-500 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">
                {selectedObject.displayName}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem label="GPO ID" value={selectedObject.id} />
                <DetailItem label="Owner" value={selectedObject.owner} />
                <DetailItem label="GPO Status" value={selectedObject.gpoStatus} />
                <DetailItem label="Domain" value={selectedObject.domainName} />
                <DetailItem
                  label="Created"
                  value={formatDate(selectedObject.created)}
                />
                <DetailItem
                  label="Modified"
                  value={formatDate(selectedObject.modified)}
                />
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs text-slate-500 mb-2">
                  Linked Locations
                </p>
                {(selectedObject.links || []).length ? (
                  selectedObject.links.map((link) => (
                    <p
                      key={link}
                      className="text-sm text-slate-700 mb-2 break-all"
                    >
                      {link}
                    </p>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    No links recorded.
                  </p>
                )}
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs text-slate-500 mb-2">
                  Security Filtering
                </p>
                {(selectedObject.securityFilters || []).length ? (
                  selectedObject.securityFilters.map((filter, index) => (
                    <div
                      key={filter.trusteeSid || index}
                      className="flex flex-wrap justify-between gap-2 py-2 border-b border-slate-100 text-sm"
                    >
                      <span className="text-slate-700">
                        {filter.trusteeName}
                      </span>
                      <span className="text-slate-500">
                        {filter.permission}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    Security filtering information not collected.
                  </p>
                )}
              </div>

              <div className="border-t border-slate-200 pt-4">
                <DetailItem
                  label="WMI Filter"
                  value={selectedObject.wmiFilter?.name || "None recorded"}
                />
              </div>

              <p className="text-xs text-amber-700 leading-relaxed">
                A linked GPO is not automatically an effective GPO.
                Inheritance, link status, security permissions, WMI filters
                and user/computer scope must also be evaluated.
              </p>
            </div>
          </div>
        )}

      {/* SELECTED OU DETAILS */}

      {selectedObject &&
        activeSection === "Organizational Units" && (
          <div className="bg-white border border-blue-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">
                Organizational Unit Details
              </h3>
              <button
                onClick={() => setSelectedObject(null)}
                className="text-slate-500 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DetailItem label="Name" value={selectedObject.name} />
              <DetailItem
                label="Description"
                value={selectedObject.description}
              />
              <DetailItem
                label="Distinguished Name"
                value={selectedObject.distinguishedName}
              />
              <DetailItem label="Parent" value={selectedObject.parent} />
            </div>
          </div>
        )}

      {/* SELECTED DIRECTORY OBJECT DETAILS */}

      {selectedObject &&
        activeSection === "Directory" && (
          <div className="bg-white border border-blue-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">
                Selected Directory Object
              </h3>
              <button
                onClick={() => setSelectedObject(null)}
                className="text-slate-500 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(selectedObject).map(([key, value]) => (
                <DetailItem
                  key={key}
                  label={key.replace(/([A-Z])/g, " $1")}
                  value={
                    Array.isArray(value)
                      ? value.join(", ")
                      : typeof value === "object" && value !== null
                        ? JSON.stringify(value)
                        : value
                  }
                />
              ))}
            </div>
          </div>
        )}

      {/* CREATE GROUP MODAL */}

      {showGroupModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Create Active Directory Group
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Submit and approve a request for execution by DC03.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="text-slate-500 hover:text-slate-900"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-slate-600">
                  Group name *
                </label>
                <input
                  required
                  maxLength={20}
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. InfraGuard-Admins"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Up to 20 characters for the current agent.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-slate-600">
                  Destination OU *
                </label>
                <select
                  required
                  value={groupPath}
                  onChange={(e) => setGroupPath(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {domainDN && (
                    <option value={domainDN}>
                      Domain root — {domainName}
                    </option>
                  )}
                  {ous.map((ou) => (
                    <option
                      key={ou.distinguishedName}
                      value={ou.distinguishedName}
                    >
                      {ou.name} — {ou.distinguishedName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-slate-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  placeholder="Optional group description"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <p className="text-sm font-medium text-blue-800">
                  Current agent configuration
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  This version creates a Global Security group. Group
                  scope/category selection will be enabled after updating
                  the DC03 agent.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-slate-600">
                  Admin API key *
                </label>
                <input
                  required
                  type="password"
                  autoComplete="off"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter ADMIN_API_KEY"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Used for these requests only; it is not saved to browser storage.
                </p>
              </div>

              {groupError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {groupError}
                </div>
              )}

              {groupMessage && (
                <div
                  role="status"
                  className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
                >
                  {groupMessage}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGroupModal(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={groupSubmitting}
                  className="rounded-lg bg-[#153967] px-4 py-2 text-sm text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {groupSubmitting ? "Submitting..." : "Submit & Approve"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Clock size={14} />
        <span>
          Inventory refreshes automatically every 60 seconds.
          Last sync: {formatDate(lastSynced)}
        </span>
      </div>
    </div>
  );
}
