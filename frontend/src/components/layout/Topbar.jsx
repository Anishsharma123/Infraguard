
import { Bell, Search, ChevronDown, UserCircle } from "lucide-react";

export default function Topbar({ activePage }) {
  return (
    <header className="flex items-center justify-end gap-3 bg-[#153967] px-2 py-3 sm:gap-5 sm:px-4">

      {/* Search */}
      <div className="hidden items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 transition focus-within:border-blue-300 sm:flex">
        <Search size={16} className="text-blue-100" />

        <input
          type="text"
          placeholder="Search..."
          aria-label="Search"
          className="w-28 bg-transparent text-sm text-white outline-none placeholder:text-blue-200 md:w-36"
        />
      </div>

      {/* Notifications */}
      <button
        type="button"
        aria-label="Notifications"
        title="Notifications"
        className="relative rounded-lg p-2 text-blue-100 transition hover:bg-white/10 hover:text-white"
      >
        <Bell size={20} />

        <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-[#153967] bg-red-400" />
      </button>

      {/* Administrator Profile */}
      <div className="flex items-center gap-2 border-l border-white/20 pl-3 sm:gap-3 sm:pl-5">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#153967]">
          <UserCircle size={23} />
        </div>

        <div className="hidden flex-col sm:flex">
          <span className="text-sm font-semibold leading-tight text-white">
            Administrator
          </span>

          <span className="mt-1 text-[11px] text-blue-200">
            IT Operations
          </span>
        </div>

        <ChevronDown
          size={16}
          className="hidden text-blue-200 sm:block"
        />

      </div>

    </header>
  );
}
