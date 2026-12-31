import { PRIORITY_CONFIG } from "../constants/taskConstants";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Calculates exact task status, priority, countdown text, and remaining percentage.
 * Rules for incomplete tasks:
 * - Overdue: now > due
 * - Critical: remaining < 24 hours
 * - High: 24 hours <= remaining < 4 days
 * - Medium: 4 days <= remaining <= 7 days
 * - Low: remaining > 7 days
 */
export const calculateTaskMetrics = (task, nowMs = Date.now()) => {
  if (task.completed) {
    return {
      status: "Completed",
      priority: "Completed",
      isOverdue: false,
      isPending: false,
      isFutureStart: false,
      remainingMs: 0,
      progressPercent: 100,
      countdownText: "Completed",
      barColor: PRIORITY_CONFIG.Completed.color,
      priorityConfig: PRIORITY_CONFIG.Completed,
    };
  }

  const startMs = new Date(task.startDate).getTime();
  const dueMs = new Date(task.dueDate).getTime();
  const totalDurationMs = Math.max(dueMs - startMs, 1);
  const remainingMs = dueMs - nowMs;
  const isFutureStart = nowMs < startMs;

  let priority = "Low";
  let status = "Pending";
  let isOverdue = false;

  if (remainingMs <= 0) {
    priority = "Overdue";
    status = "Overdue";
    isOverdue = true;
  } else if (remainingMs < 1 * DAY_MS) {
    priority = "Critical";
  } else if (remainingMs < 4 * DAY_MS) {
    priority = "High";
  } else if (remainingMs <= 7 * DAY_MS) {
    priority = "Medium";
  } else {
    priority = "Low";
  }

  // Remaining-time bar = remaining duration divided by total start-to-due duration, clamped 0-100%
  const rawPercent = (remainingMs / totalDurationMs) * 100;
  const progressPercent = Math.min(100, Math.max(0, rawPercent));

  const formatDuration = (ms) => {
    const absMs = Math.abs(ms);
    const days = Math.floor(absMs / DAY_MS);
    const hours = Math.floor((absMs % DAY_MS) / HOUR_MS);
    const minutes = Math.floor((absMs % HOUR_MS) / MINUTE_MS);

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    parts.push(`${hours}h`);
    parts.push(`${minutes}m`);
    return parts.join(" ");
  };

  let countdownText = "";
  if (isOverdue) {
    countdownText = `Overdue by ${formatDuration(remainingMs)}`;
  } else if (isFutureStart) {
    const untilStart = formatDuration(startMs - nowMs);
    countdownText = `Starts in ${untilStart} (${formatDuration(remainingMs)} left)`;
  } else {
    countdownText = `${formatDuration(remainingMs)} remaining`;
  }

  const priorityConfig = PRIORITY_CONFIG[priority];

  return {
    status,
    priority,
    isOverdue,
    isPending: !isOverdue,
    isFutureStart,
    remainingMs,
    progressPercent,
    countdownText,
    barColor: priorityConfig.color,
    priorityConfig,
  };
};
