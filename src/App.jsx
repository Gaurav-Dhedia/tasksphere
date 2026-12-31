import React, { useState, useEffect, useMemo, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import TaskListView from "./components/TaskListView";
import DailyView from "./components/DailyView";
import WeeklyView from "./components/WeeklyView";
import CalendarView from "./components/CalendarView";
import SettingsView from "./components/SettingsView";
import TaskModal from "./components/TaskModal";
import ConfirmModal from "./components/ConfirmModal";
import ExportModal from "./components/ExportModal";
import ToastContainer from "./components/ToastContainer";
import {
  loadTasks,
  saveTasks,
  loadSettings,
  saveSettings,
  loadNotifiedAlerts,
  saveNotifiedAlerts,
  loadStreak,
  saveStreak,
  getLocalDateKey,
  getYesterdayDateKey,
} from "./utils/storageUtils";
import { calculateTaskMetrics } from "./utils/priorityUtils";
import { isTaskToday } from "./utils/dateUtils";
import { checkTaskReminders } from "./utils/notificationUtils";

export default function App() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [settings, setSettings] = useState(() => loadSettings());
  const [notifiedMap, setNotifiedMap] = useState(() => loadNotifiedAlerts());
  const [streak, setStreak] = useState(() => loadStreak());
  const [activeView, setActiveView] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live clock updated every 30 seconds for smooth countdowns without refresh
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    category: "all",
    sortBy: "priority",
  });

  // Modals & Toasts
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [restorePending, setRestorePending] = useState(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const dismissToast = (id) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  // Persist tasks, settings, alerts, and streak
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings]);

  useEffect(() => {
    saveNotifiedAlerts(notifiedMap);
  }, [notifiedMap]);

  useEffect(() => {
    saveStreak(streak);
  }, [streak]);

  // Increments streak & points by 1 once per day on any task action
  const recordDailyActivity = useCallback(() => {
    const today = getLocalDateKey();
    const yesterday = getYesterdayDateKey();

    setStreak((prev) => {
      if (prev.lastActiveDate === today) {
        return prev; // Already earned today's +1
      }
      const isConsecutive = prev.lastActiveDate === yesterday;
      return {
        currentStreak: isConsecutive ? prev.currentStreak + 1 : 1,
        points: isConsecutive ? prev.points + 1 : 1,
        lastActiveDate: today,
      };
    });
  }, []);

  // Live timer for countdowns
  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  // Deadline reminder checker
  useEffect(() => {
    if (!settings.remindersEnabled) return;
    const { updatedMap, changed } = checkTaskReminders({
      tasks,
      notifiedMap,
      onNewAlert: addToast,
      enableBrowserNotifications: settings.browserNotifications,
    });
    if (changed) {
      setNotifiedMap(updatedMap);
    }
  }, [
    nowMs,
    tasks,
    settings.remindersEnabled,
    settings.browserNotifications,
    notifiedMap,
    addToast,
  ]);

  // Counts
  const counts = useMemo(() => {
    let completed = 0;
    let overdue = 0;
    let pending = 0;
    let today = 0;
    let upcoming = 0;
    const nowDate = new Date(nowMs);

    tasks.forEach((task) => {
      if (task.completed) {
        completed++;
      } else if (new Date(task.dueDate).getTime() < nowMs) {
        overdue++;
      } else {
        pending++;
        upcoming++;
      }
      if (isTaskToday(task, nowDate)) today++;
    });

    return {
      total: tasks.length,
      completed,
      pending,
      overdue,
      today,
      upcoming,
    };
  }, [tasks, nowMs]);

  // Filtered & sorted tasks
  const filteredTasks = useMemo(() => {
    let list = [...tasks];

    // View-level scoping
    if (activeView === "today") {
      list = list.filter((t) => isTaskToday(t, new Date(nowMs)));
    } else if (activeView === "upcoming") {
      list = list.filter(
        (t) => !t.completed && new Date(t.dueDate).getTime() >= nowMs
      );
    } else if (activeView === "completed") {
      list = list.filter((t) => t.completed);
    } else if (activeView === "overdue") {
      list = list.filter(
        (t) => !t.completed && new Date(t.dueDate).getTime() < nowMs
      );
    }

    // Search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    // Status filter (applies in 'all' view)
    if (activeView === "all" && filters.status !== "all") {
      list = list.filter((t) => {
        if (filters.status === "completed") return t.completed;
        if (filters.status === "overdue")
          return !t.completed && new Date(t.dueDate).getTime() < nowMs;
        if (filters.status === "pending")
          return !t.completed && new Date(t.dueDate).getTime() >= nowMs;
        return true;
      });
    }

    // Category filter
    if (filters.category !== "all") {
      list = list.filter((t) => t.category === filters.category);
    }

    // Sorting
    list.sort((a, b) => {
      switch (filters.sortBy) {
        case "priority": {
          const ma = calculateTaskMetrics(a, nowMs);
          const mb = calculateTaskMetrics(b, nowMs);
          if (mb.priorityConfig.rank !== ma.priorityConfig.rank) {
            return mb.priorityConfig.rank - ma.priorityConfig.rank;
          }
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        case "dueDate":
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case "startDate":
          return (
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
          );
        case "name":
          return a.title.localeCompare(b.title);
        case "createdAt":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        default:
          return 0;
      }
    });

    return list;
  }, [tasks, activeView, filters, nowMs]);

  const handleSaveTask = (taskData) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === taskData.id);
      if (exists) {
        return prev.map((t) => (t.id === taskData.id ? taskData : t));
      }
      return [taskData, ...prev];
    });
    recordDailyActivity();
    setEditingTask(null);
    addToast({
      title: editingTask ? "Task Updated" : "Task Created",
      message: `"${taskData.title}" has been saved.`,
      type: "success",
    });
  };

  const handleToggleComplete = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        };
      })
    );
    recordDailyActivity();
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
    recordDailyActivity();
    addToast({
      title: "Task Deleted",
      message: `"${deleteTarget.title}" was removed.`,
      type: "info",
    });
    setDeleteTarget(null);
  };

  const handleConfirmRestore = () => {
    if (!restorePending) return;
    setTasks(restorePending.tasks);
    if (restorePending.settings) {
      setSettings((prev) => ({ ...prev, ...restorePending.settings }));
    }
    setNotifiedMap({});
    addToast({
      title: "Backup Restored",
      message: `Successfully restored ${restorePending.tasks.length} tasks.`,
      type: "success",
    });
    setRestorePending(null);
  };

  const handleUpdateSettings = (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        counts={counts}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-content">
        <Header
          activeView={activeView}
          theme={settings.theme}
          onToggleTheme={() =>
            handleUpdateSettings({
              theme: settings.theme === "dark" ? "light" : "dark",
            })
          }
          onOpenNewTask={() => {
            setEditingTask(null);
            setTaskModalOpen(true);
          }}
          onOpenExport={() => setExportModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="page-body">
          {activeView === "dashboard" && (
            <DashboardView
              tasks={tasks}
              nowMs={nowMs}
              counts={counts}
              streak={streak}
              onToggleComplete={handleToggleComplete}
              onEdit={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
              onDelete={setDeleteTarget}
              onViewAll={() => setActiveView("all")}
            />
          )}

          {["all", "today", "upcoming", "completed", "overdue"].includes(
            activeView
          ) && (
            <TaskListView
              tasks={filteredTasks}
              nowMs={nowMs}
              filters={filters}
              onFilterChange={(patch) =>
                setFilters((prev) => ({ ...prev, ...patch }))
              }
              onToggleComplete={handleToggleComplete}
              onEdit={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
              onDelete={setDeleteTarget}
              hideStatusFilter={activeView !== "all"}
            />
          )}

          {activeView === "daily" && (
            <DailyView
              tasks={tasks}
              nowMs={nowMs}
              onToggleComplete={handleToggleComplete}
              onEdit={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
              onDelete={setDeleteTarget}
            />
          )}

          {activeView === "weekly" && (
            <WeeklyView
              tasks={tasks}
              nowMs={nowMs}
              onEdit={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
            />
          )}

          {activeView === "calendar" && (
            <CalendarView
              tasks={tasks}
              nowMs={nowMs}
              onSelectTask={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
            />
          )}

          {activeView === "settings" && (
            <SettingsView
              tasks={tasks}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onRequestRestore={setRestorePending}
              onNotify={addToast}
            />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Task"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"?`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        isOpen={Boolean(restorePending)}
        title="Replace Existing Data?"
        message={
          restorePending
            ? `This backup contains ${restorePending.tasks.length} valid task(s). Restoring will replace all current tasks in localStorage.`
            : ""
        }
        confirmLabel="Restore Backup"
        onConfirm={handleConfirmRestore}
        onCancel={() => setRestorePending(null)}
      />

      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        allTasks={tasks}
        filteredTasks={filteredTasks}
        onExportResult={addToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}