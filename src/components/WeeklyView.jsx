import React, { useState } from "react";
import {
  startOfWeek,
  addDays,
  subWeeks,
  addWeeks,
  format,
  isSameDay,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isTaskActiveOnDay } from "../utils/dateUtils";
import { calculateTaskMetrics } from "../utils/priorityUtils";

export default function WeeklyView({ tasks, nowMs, onEdit }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div>
      <div className="panel">
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <h3>
            Week of {format(days[0], "MMM d")} –{" "}
            {format(days[6], "MMM d, yyyy")}
          </h3>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentDate((d) => subWeeks(d, 1))}
            >
              <ChevronLeft size={16} /> Prev Week
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentDate(new Date())}
            >
              This Week
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentDate((d) => addWeeks(d, 1))}
            >
              Next Week <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="week-grid">
        {days.map((day) => {
          const dayTasks = tasks.filter((t) => isTaskActiveOnDay(t, day));
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              className={`week-day-col ${isToday ? "today" : ""}`}
            >
              <div className="week-day-header">
                <span>{format(day, "EEE")}</span>
                <span
                  style={{ color: isToday ? "#6366f1" : "var(--text-muted)" }}
                >
                  {format(day, "d")}
                </span>
              </div>

              {dayTasks.length === 0 ? (
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  No tasks
                </p>
              ) : (
                dayTasks.map((task) => {
                  const metrics = calculateTaskMetrics(task, nowMs);
                  return (
                    <div
                      key={`${task.id}-${day.toISOString()}`}
                      className="mini-task"
                      style={{
                        borderLeftColor: metrics.barColor,
                        cursor: "pointer",
                        opacity: task.completed ? 0.65 : 1,
                      }}
                      onClick={() => onEdit(task)}
                      title={`${task.title} (${metrics.priority})`}
                    >
                      <div style={{ fontWeight: 600 }}>{task.title}</div>
                      <div
                        style={{
                          fontSize: "0.68rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {task.category} • {metrics.priority}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
