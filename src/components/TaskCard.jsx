import React from "react";
import {
  Clock,
  Calendar,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { CATEGORY_COLORS } from "../constants/taskConstants";
import { calculateTaskMetrics } from "../utils/priorityUtils";
import { formatDateTime } from "../utils/dateUtils";

export default function TaskCard({
  task,
  nowMs,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  const metrics = calculateTaskMetrics(task, nowMs);
  const catStyle = CATEGORY_COLORS[task.category] || CATEGORY_COLORS.Other;

  return (
    <article
      className={`task-card ${task.completed ? "completed" : ""}`}
      style={{ borderLeftColor: metrics.barColor }}
    >
      <input
        type="checkbox"
        className="task-checkbox"
        checked={task.completed}
        onChange={() => onToggleComplete(task.id)}
        aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "completed"}`}
      />

      <div className="task-body">
        <div className="task-top">
          <div>
            <div className="task-title">{task.title}</div>
            {task.description && (
              <p className="task-desc">{task.description}</p>
            )}
          </div>

          <div className="task-actions">
            <button
              className="btn-icon"
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label={`Edit "${task.title}"`}
            >
              <Pencil size={15} />
            </button>
            <button
              className="btn-icon"
              onClick={() => onDelete(task)}
              title="Delete task"
              aria-label={`Delete "${task.title}"`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div className="task-badges">
          <span
            className="badge"
            style={{
              background: catStyle.bg,
              color: catStyle.text,
              borderColor: catStyle.border,
            }}
          >
            {task.category}
          </span>

          <span
            className="badge"
            style={{
              background: metrics.priorityConfig.bg,
              color: metrics.priorityConfig.color,
              borderColor: metrics.priorityConfig.border,
            }}
          >
            {task.completed ? (
              <CheckCircle2 size={12} />
            ) : metrics.isOverdue ? (
              <AlertCircle size={12} />
            ) : (
              <Clock size={12} />
            )}
            {metrics.priority}
          </span>

          {task.completed && task.completedAt && (
            <span
              className="badge"
              style={{
                background: "var(--bg-surface)",
                color: "var(--text-muted)",
              }}
            >
              Completed: {formatDateTime(task.completedAt)}
            </span>
          )}
        </div>

        <div className="task-meta">
          <span>
            <Calendar size={13} /> Start: {formatDateTime(task.startDate)}
          </span>
          <span>
            <Clock size={13} /> Due: {formatDateTime(task.dueDate)}
          </span>
        </div>

        <div className="progress-wrapper">
          <div className="progress-header">
            <span style={{ color: metrics.barColor }}>
              {metrics.countdownText}
            </span>
            <span style={{ color: "var(--text-muted)" }}>
              {task.completed
                ? "100% Complete"
                : `${metrics.progressPercent.toFixed(0)}% remaining`}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${metrics.progressPercent}%`,
                background: metrics.barColor,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
