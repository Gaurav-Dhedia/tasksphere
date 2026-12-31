import React, { useMemo } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import { calculateTaskMetrics } from "../utils/priorityUtils";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

export default function CalendarView({ tasks, nowMs, onSelectTask }) {
  const events = useMemo(
    () =>
      tasks.map((task) => {
        const metrics = calculateTaskMetrics(task, nowMs);
        return {
          id: task.id,
          title: `${task.title} [${task.category}]`,
          start: new Date(task.startDate),
          end: new Date(task.dueDate),
          resource: task,
          color: metrics.barColor,
        };
      }),
    [tasks, nowMs],
  );

  const eventPropGetter = (event) => ({
    style: {
      backgroundColor: event.color,
      borderRadius: "6px",
      border: "none",
      color: "#ffffff",
      fontSize: "0.78rem",
      fontWeight: 600,
    },
  });

  return (
    <div className="calendar-container">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        eventPropGetter={eventPropGetter}
        onSelectEvent={(event) => onSelectTask(event.resource)}
        popup
        views={["month", "week", "day", "agenda"]}
      />
    </div>
  );
}
