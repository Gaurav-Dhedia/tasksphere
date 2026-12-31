import React from "react";
import {
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  CalendarRange,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Settings,
  X,
} from "lucide-react";

export default function Sidebar({
  activeView,
  onSelectView,
  counts,
  isOpen,
  onClose,
}) {
  const navGroups = [
    {
      label: "Workspace",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "all", label: "All Tasks", icon: ListTodo, count: counts.total },
        { id: "today", label: "Today", icon: Clock, count: counts.today },
        {
          id: "upcoming",
          label: "Upcoming",
          icon: Sparkles,
          count: counts.upcoming,
        },
        {
          id: "completed",
          label: "Completed",
          icon: CheckCircle2,
          count: counts.completed,
        },
        {
          id: "overdue",
          label: "Overdue",
          icon: AlertTriangle,
          count: counts.overdue,
        },
      ],
    },
    {
      label: "Schedule Views",
      items: [
        { id: "daily", label: "Daily View", icon: CalendarDays },
        { id: "weekly", label: "Weekly View", icon: CalendarRange },
        { id: "calendar", label: "Calendar View", icon: Calendar },
      ],
    },
    {
      label: "System",
      items: [{ id: "settings", label: "Settings & Backup", icon: Settings }],
    },
  ];

  return (
    <aside
      className={`sidebar ${isOpen ? "open" : ""}`}
      aria-label="Main navigation"
    >
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={22} />
        </div>
        <div style={{ flex: 1 }}>
          <h1>TaskSphere</h1>
          <span>Smart Task Manager</span>
        </div>
        {isOpen && (
          <button
            className="btn-icon"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {navGroups.map((group) => (
        <div key={group.label}>
          <div className="nav-section-label">{group.label}</div>
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeView === item.id ? "active" : ""}`}
                onClick={() => {
                  onSelectView(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === "number" && (
                  <span className="nav-badge">{item.count}</span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
