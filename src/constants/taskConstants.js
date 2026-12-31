export const CATEGORIES = [
  "College",
  "Assignment",
  "Practical",
  "Exam",
  "Personal",
  "Project",
  "Other",
];

export const CATEGORY_COLORS = {
  College: { bg: "#ede9fe", text: "#6d28d9", border: "#c4b5fd" },
  Assignment: { bg: "#dbeafe", text: "#1d4ed8", border: "#93c5fd" },
  Practical: { bg: "#ccfbf1", text: "#0f766e", border: "#5eead4" },
  Exam: { bg: "#fee2e2", text: "#b91c1c", border: "#fca5a5" },
  Personal: { bg: "#dcfce7", text: "#15803d", border: "#86efac" },
  Project: { bg: "#fef3c7", text: "#b45309", border: "#fcd34d" },
  Other: { bg: "#f1f5f9", text: "#475569", border: "#cbd5e1" },
};

export const PRIORITY_CONFIG = {
  Low: {
    label: "Low",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.12)",
    border: "rgba(16, 185, 129, 0.35)",
    rank: 1,
  },
  Medium: {
    label: "Medium",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.12)",
    border: "rgba(59, 130, 246, 0.35)",
    rank: 2,
  },
  High: {
    label: "High",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.14)",
    border: "rgba(245, 158, 11, 0.4)",
    rank: 3,
  },
  Critical: {
    label: "Critical",
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.14)",
    border: "rgba(239, 68, 68, 0.4)",
    rank: 4,
  },
  Overdue: {
    label: "Overdue",
    color: "#dc2626",
    bg: "rgba(220, 38, 38, 0.2)",
    border: "rgba(220, 38, 38, 0.55)",
    rank: 5,
  },
  Completed: {
    label: "Completed",
    color: "#8b5cf6",
    bg: "rgba(139, 92, 246, 0.14)",
    border: "rgba(139, 92, 246, 0.35)",
    rank: 0,
  },
};

export const STORAGE_KEYS = {
  TASKS: "tasksphere_tasks_v1",
  SETTINGS: "tasksphere_settings_v1",
  NOTIFIED: "tasksphere_notified_alerts_v1",
  STREAK: 'tasksphere_streak_v1',
};

export const DEFAULT_SETTINGS = {
  theme: "dark",
  browserNotifications: false,
  remindersEnabled: true,
};
