import React, { useState } from "react";
import { addDays, subDays, format } from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { isTaskActiveOnDay } from "../utils/dateUtils";
import TaskCard from "./TaskCard";

export default function DailyView({
  tasks,
  nowMs,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const dayTasks = tasks
    .filter((t) => isTaskActiveOnDay(t, selectedDate))
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    );

  return (
    <div>
      <div className="panel">
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <CalendarDays size={20} color="#6366f1" />
            <h3>{format(selectedDate, "EEEE, MMMM d, yyyy")}</h3>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedDate((d) => subDays(d, 1))}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedDate(new Date())}
            >
              Today
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedDate((d) => addDays(d, 1))}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {dayTasks.length === 0 ? (
        <div className="panel empty-state">
          <CalendarDays size={40} />
          <h3>No tasks active on this day</h3>
          <p>
            Multi-day tasks appear automatically on every day between their
            start and due dates.
          </p>
        </div>
      ) : (
        <div className="task-grid">
          {dayTasks.map((task) => (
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
  );
}
