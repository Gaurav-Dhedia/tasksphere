import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  TrendingUp,
  Flame,
  Award,
} from "lucide-react";
import TaskCard from "./TaskCard";

export default function DashboardView({
  tasks,
  nowMs,
  counts,
  streak = { currentStreak: 0, points: 0, lastActiveDate: null },
  onToggleComplete,
  onEdit,
  onDelete,
  onViewAll,
}) {
  const upcomingDeadlines = tasks
    .filter((t) => !t.completed && new Date(t.dueDate).getTime() >= nowMs)
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    )
    .slice(0, 5);

  const overdueTasks = tasks
    .filter((t) => !t.completed && new Date(t.dueDate).getTime() < nowMs)
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    )
    .slice(0, 3);

  const completionPercent =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  return (
    <div>
      <section className="stats-grid" aria-label="Task summary statistics">
        <div className="stat-card">
          <div>
            <h3>Total Tasks</h3>
            <div className="stat-value">{counts.total}</div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(99, 102, 241, 0.14)", color: "#6366f1" }}
          >
            <ListTodo size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <h3>Completed</h3>
            <div className="stat-value" style={{ color: "#8b5cf6" }}>
              {counts.completed}
            </div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(139, 92, 246, 0.14)", color: "#8b5cf6" }}
          >
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <h3>Pending</h3>
            <div className="stat-value" style={{ color: "#3b82f6" }}>
              {counts.pending}
            </div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(59, 130, 246, 0.14)", color: "#3b82f6" }}
          >
            <Clock size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <h3>Overdue</h3>
            <div className="stat-value" style={{ color: "#dc2626" }}>
              {counts.overdue}
            </div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(220, 38, 38, 0.14)", color: "#dc2626" }}
          >
            <AlertTriangle size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <h3>Completion Rate</h3>
            <div className="stat-value" style={{ color: "#10b981" }}>
              {completionPercent}%
            </div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(16, 185, 129, 0.14)", color: "#10b981" }}
          >
            <TrendingUp size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <h3>Current Streak</h3>
            <div className="stat-value" style={{ color: "#f97316" }}>
              {streak.currentStreak}d
            </div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(249, 115, 22, 0.14)", color: "#f97316" }}
          >
            <Flame size={22} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <h3>Daily Points</h3>
            <div className="stat-value" style={{ color: "#eab308" }}>
              {streak.points}
            </div>
          </div>
          <div
            className="stat-icon"
            style={{ background: "rgba(234, 179, 8, 0.14)", color: "#eab308" }}
          >
            <Award size={22} />
          </div>
        </div>
      </section>

      <div className="panel">
        <div className="panel-header">
          <h3>Overall Progress</h3>
          <span style={{ fontWeight: 700, color: "#6366f1" }}>
            {counts.completed} of {counts.total} tasks completed (
            {completionPercent}%)
          </span>
        </div>
        <div className="progress-track" style={{ height: "12px" }}>
          <div
            className="progress-fill"
            style={{
              width: `${completionPercent}%`,
              background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
            }}
          />
        </div>
      </div>

      {overdueTasks.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <h3 style={{ color: "#dc2626" }}>
              Needs Immediate Attention (Overdue)
            </h3>
          </div>
          <div className="task-grid">
            {overdueTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                nowMs={nowMs}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <h3>Upcoming Deadlines</h3>
          <button className="btn btn-secondary" onClick={onViewAll}>
            View All Tasks
          </button>
        </div>
        {upcomingDeadlines.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2 size={40} />
            <p>No upcoming deadlines. You are all caught up!</p>
          </div>
        ) : (
          <div className="task-grid">
            {upcomingDeadlines.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                nowMs={nowMs}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
