const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const THRESHOLDS = [
  {
    key: "3d",
    label: "Due in 3 days",
    check: (rem) => rem > 1 * DAY_MS && rem <= 3 * DAY_MS,
  },
  {
    key: "1d",
    label: "Due in 24 hours",
    check: (rem) => rem > 1 * HOUR_MS && rem <= 1 * DAY_MS,
  },
  {
    key: "1h",
    label: "Due in 1 hour",
    check: (rem) => rem > 0 && rem <= 1 * HOUR_MS,
  },
  { key: "overdue", label: "Task is OVERDUE", check: (rem) => rem <= 0 },
];

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") {
    return "granted";
  }
  return await Notification.requestPermission();
};

export const checkTaskReminders = ({
  tasks,
  notifiedMap,
  onNewAlert,
  enableBrowserNotifications,
}) => {
  const nowMs = Date.now();
  const updatedMap = { ...notifiedMap };
  let changed = false;

  tasks.forEach((task) => {
    if (task.completed) return;

    const dueMs = new Date(task.dueDate).getTime();
    const remainingMs = dueMs - nowMs;

    for (const threshold of THRESHOLDS) {
      if (threshold.check(remainingMs)) {
        const alertId = `${task.id}__${threshold.key}`;
        if (!updatedMap[alertId]) {
          updatedMap[alertId] = nowMs;
          changed = true;

          const message = `${task.title} — ${threshold.label}`;
          onNewAlert({
            id: alertId,
            title:
              threshold.key === "overdue"
                ? "Overdue Alert"
                : "Deadline Reminder",
            message,
            type:
              threshold.key === "overdue"
                ? "error"
                : threshold.key === "1h"
                  ? "warning"
                  : "info",
          });

          if (
            enableBrowserNotifications &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            try {
              new Notification(`TaskSphere: ${threshold.label}`, {
                body: task.title,
              });
            } catch (err) {
              console.warn("Browser notification failed:", err);
            }
          }
        }
        break; // Trigger only the most urgent active threshold per check
      }
    }
  });

  return { updatedMap, changed };
};
