
import {
  LayoutDashboard,
  Server,
  ShieldCheck,
  Settings,
  Network,
  Activity,
  ClipboardList,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Servers", icon: Server },
  { name: "Monitoring", icon: Activity },
  { name: "Event Explorer", icon: ClipboardList },
  { name: "Security", icon: ShieldCheck },
  { name: "Active Directory", icon: Network },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="flex w-full min-w-0 items-center gap-5">

      {/* InfraGuard Brand */}
      <div className="flex shrink-0 items-center gap-3 border-r border-white/15 pr-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#153967]">
          <ShieldCheck size={24} />
        </div>

        <div className="hidden flex-col sm:flex">
          <h1 className="text-base font-bold leading-tight text-white">
            InfraGuard
          </h1>
          <p className="text-[10px] tracking-wide text-blue-200">
            Corporate IT Intranet
          </p>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scrollbar-hide">

        {navigation.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.name;

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => setActivePage(item.name)}
              aria-current={active ? "page" : undefined}
              className={`relative flex shrink-0 items-center gap-2 px-3 py-5 text-xs font-medium transition-all duration-200 sm:px-4 sm:text-sm ${
                active
                  ? "border-b-[3px] border-blue-300 bg-white/10 text-white"
                  : "border-b-[3px] border-transparent text-blue-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={17} strokeWidth={2} />
              <span>{item.name}</span>
            </button>
          );
        })}

      </nav>

      {/* Settings */}
      <div className="hidden shrink-0 items-center border-l border-white/15 pl-3 lg:flex">
        <button
          type="button"
          title="Settings"
          aria-label="Settings"
          className="rounded-lg p-2 text-blue-100 transition hover:bg-white/10 hover:text-white"
        >
          <Settings size={19} />
        </button>
      </div>

    </aside>
  );
}
