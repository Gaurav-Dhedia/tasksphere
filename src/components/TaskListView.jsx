import React, { useMemo } from 'react';
import { Search, Inbox } from 'lucide-react';
import { CATEGORIES } from '../constants/taskConstants';
import TaskCard from './TaskCard';

export default function TaskListView({
  tasks,
  nowMs,
  filters,
  onFilterChange,
  onToggleComplete,
  onEdit,
  onDelete,
  hideStatusFilter = false,
}) {
  const availableCategories = useMemo(() => {
    const unique = new Set(CATEGORIES);
    tasks.forEach((t) => {
      if (t.category && t.category.trim()) unique.add(t.category.trim());
    });
    return Array.from(unique);
  }, [tasks]);

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by title, description, or category..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
          />
        </div>

        {!hideStatusFilter && (
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
        )}

        <select
          value={filters.category}
          onChange={(e) => onFilterChange({ category: e.target.value })}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={filters.sortBy}
          onChange={(e) => onFilterChange({ sortBy: e.target.value })}
          aria-label="Sort tasks"
        >
          <option value="priority">Sort: Priority</option>
          <option value="dueDate">Sort: Due Date</option>
          <option value="startDate">Sort: Start Date</option>
          <option value="name">Sort: Name (A–Z)</option>
          <option value="createdAt">Sort: Recently Added</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="panel empty-state">
          <Inbox size={44} />
          <h3>No tasks found</h3>
          <p>Try adjusting your search or filters, or create a new task.</p>
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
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