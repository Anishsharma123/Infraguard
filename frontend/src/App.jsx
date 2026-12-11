
import { useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import Servers from "./pages/Servers";
import Monitoring from "./pages/Monitoring";
import EventExplorer from "./pages/EventExplorer";
import Security from "./pages/Security";
import ActiveDirectory from "./pages/ActiveDirectory";

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Servers":
        return <Servers />;

      case "Monitoring":
        return <Monitoring />;

      case "Event Explorer":
        return <EventExplorer />;

      case "Security":
        return <Security />;

      case "Active Directory":
        return <ActiveDirectory />;

      default:
        return (
          <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">
              {activePage}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              This module is currently under development.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f3f6] text-slate-800">

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-50 w-full bg-[#153967] shadow-md">
        <div className="flex min-h-[70px] w-full items-center justify-between gap-4 px-4 lg:px-8">

          {/* Navigation */}
          <div className="min-w-0 flex-1">
            <Sidebar
              activePage={activePage}
              setActivePage={setActivePage}
            />
          </div>

          {/* Topbar */}
          <div className="shrink-0">
            <Topbar activePage={activePage} />
          </div>

        </div>
      </header>

      {/* Main Application Content */}
      <main className="min-h-[calc(100vh-70px)] w-full">

        {/* Breadcrumb */}
        <div className="border-b border-slate-200 bg-white px-5 py-3 lg:px-8">
          <div className="mx-auto flex max-w-[1600px] items-center gap-2 text-sm">

            <span className="text-slate-400">
              Home
            </span>

            <span className="text-slate-300">
              /
            </span>

            <span className="font-semibold text-slate-700">
              {activePage}
            </span>

            <div className="ml-auto hidden items-center gap-2 text-xs text-slate-500 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>InfraGuard Infrastructure Management</span>
            </div>

          </div>
        </div>

        {/* Page Container */}
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">

          {renderPage()}

        </div>

      </main>

    </div>
  );
}
