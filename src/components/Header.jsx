import React from "react";
import { Plus, Download, Sun, Moon, Menu } from "lucide-react";

const VIEW_TITLES = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of your productivity and deadlines",
  },
  all: {
    title: "All Tasks",
    subtitle: "Manage, search, filter, and sort every task",
  },
  today: { title: "Today", subtitle: "Tasks active or due today" },
  upcoming: { title: "Upcoming", subtitle: "Incomplete tasks scheduled ahead" },
  completed: {
    title: "Completed",
    subtitle: "Finished tasks stay completed and never turn overdue",
  },
  overdue: {
    title: "Overdue",
    subtitle: "Incomplete tasks past their deadline",
  },
  daily: {
    title: "Daily View",
    subtitle: "Inspect all tasks spanning a selected day",
  },
  weekly: {
    title: "Weekly View",
    subtitle: "7-day timeline including multi-day tasks",
  },
  calendar: {
    title: "Calendar View",
    subtitle: "Interactive monthly/weekly/day calendar",
  },
  settings: {
    title: "Settings & Backup",
    subtitle: "Storage, alerts, JSON backup and restore",
  },
};

export default function Header({
  activeView,
  theme,
  onToggleTheme,
  onOpenNewTask,
  onOpenExport,
  onOpenMobileMenu,
}) {
  const info = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="topbar-title">
          <h2>{info.title}</h2>
          <p>{info.subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          className="btn-icon"
          onClick={onToggleTheme}
          title="Toggle dark/light mode"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="btn btn-secondary" onClick={onOpenExport}>
          <Download size={16} />
          <span>Export .docx</span>
        </button>
        <button className="btn btn-primary" onClick={onOpenNewTask}>
          <Plus size={16} />
          <span>Add Task</span>
        </button>
      </div>
    </header>
  );
}
