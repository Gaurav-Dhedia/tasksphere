import {
  STORAGE_KEYS,
  DEFAULT_SETTINGS,
  CATEGORIES,
} from "../constants/taskConstants";

export const loadTasks = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to load tasks from localStorage:", err);
    return [];
  }
};

export const saveTasks = (tasks) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.error("Failed to save tasks to localStorage:", err);
  }
};

export const loadSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (err) {
    console.error("Failed to load settings from localStorage:", err);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error("Failed to save settings to localStorage:", err);
  }
};

export const loadNotifiedAlerts = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFIED);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const saveNotifiedAlerts = (notifiedMap) => {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFIED, JSON.stringify(notifiedMap));
  } catch (err) {
    console.error("Failed to save notified alerts:", err);
  }
};

export const validateBackupPayload = (data) => {
  if (!t.category || typeof t.category !== "string" || !t.category.trim()) {
    return {
      valid: false,
      error: `Task "${t.title}" is missing a valid category name.`,
    };
  }

  const tasks = Array.isArray(data) ? data : data.tasks;
  if (!Array.isArray(tasks)) {
    return { valid: false, error: 'JSON must contain a "tasks" array.' };
  }

  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    if (!t || typeof t !== "object") {
      return { valid: false, error: `Task at index ${i} is not an object.` };
    }
    if (!t.id || typeof t.id !== "string") {
      return {
        valid: false,
        error: `Task at index ${i} is missing a valid string "id".`,
      };
    }
    if (!t.title || typeof t.title !== "string") {
      return {
        valid: false,
        error: `Task "${t.id}" is missing a valid "title".`,
      };
    }
    if (!CATEGORIES.includes(t.category)) {
      return {
        valid: false,
        error: `Task "${t.title}" has an invalid category: "${t.category}".`,
      };
    }
    const start = new Date(t.startDate).getTime();
    const due = new Date(t.dueDate).getTime();
    if (isNaN(start) || isNaN(due)) {
      return {
        valid: false,
        error: `Task "${t.title}" has invalid startDate or dueDate.`,
      };
    }
    if (due <= start) {
      return {
        valid: false,
        error: `Task "${t.title}" has a dueDate that is not after startDate.`,
      };
    }
  }

  return {
    valid: true,
    tasks,
    settings:
      data.settings && typeof data.settings === "object" ? data.settings : null,
  };
};

export const getLocalDateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const getYesterdayDateKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
};

export const loadStreak = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK);
    const defaultStreak = {
      currentStreak: 0,
      points: 0,
      lastActiveDate: null,
    };
    if (!raw) return defaultStreak;
    const parsed = { ...defaultStreak, ...JSON.parse(raw) };

    // If last activity was before yesterday, reset streak and points to 0
    const today = getLocalDateKey();
    const yesterday = getYesterdayDateKey();
    if (
      parsed.lastActiveDate &&
      parsed.lastActiveDate !== today &&
      parsed.lastActiveDate !== yesterday
    ) {
      return defaultStreak;
    }
    return parsed;
  } catch (err) {
    console.error("Failed to load streak:", err);
    return { currentStreak: 0, points: 0, lastActiveDate: null };
  }
};

export const saveStreak = (streak) => {
  try {
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streak));
  } catch (err) {
    console.error("Failed to save streak:", err);
  }
};
