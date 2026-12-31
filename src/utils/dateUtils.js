import {
  format,
  isSameDay,
  startOfDay,
  endOfDay,
  isWithinInterval,
} from "date-fns";

export const formatDateTime = (isoString) => {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "Invalid Date";
  return format(date, "MMM d, yyyy • h:mm a");
};

export const formatDateOnly = (isoString) => {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "Invalid Date";
  return format(date, "EEEE, MMMM d, yyyy");
};

export const formatDateKey = (isoString) => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "unknown";
  return format(date, "yyyy-MM-dd");
};

export const formatTimeOnly = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "";
  return format(date, "h:mm a");
};

export const toLocalDateTimeInput = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const isTaskActiveOnDay = (task, targetDate) => {
  const start = startOfDay(new Date(task.startDate));
  const due = endOfDay(new Date(task.dueDate));
  const day = startOfDay(targetDate);
  if (isNaN(start.getTime()) || isNaN(due.getTime())) return false;
  return isWithinInterval(day, { start, end: due });
};

export const isTaskToday = (task, now = new Date()) => {
  return isTaskActiveOnDay(task, now) || isSameDay(new Date(task.dueDate), now);
};
