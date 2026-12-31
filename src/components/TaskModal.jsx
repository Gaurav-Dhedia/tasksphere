import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES } from '../constants/taskConstants';
import { toLocalDateTimeInput } from '../utils/dateUtils';

export default function TaskModal({ isOpen, onClose, onSave, editingTask }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      const isStandard = CATEGORIES.includes(editingTask.category);
      if (isStandard) {
        setCategory(editingTask.category);
        setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(editingTask.category || '');
      }
      setStartDate(toLocalDateTimeInput(editingTask.startDate));
      setDueDate(toLocalDateTimeInput(editingTask.dueDate));
    } else {
      const now = new Date();
      const later = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
      setTitle('');
      setDescription('');
      setCategory('College');
      setCustomCategory('');
      setStartDate(toLocalDateTimeInput(now));
      setDueDate(toLocalDateTimeInput(later));
    }
    setError('');
  }, [isOpen, editingTask]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    const finalCategory = category === 'Other' ? customCategory.trim() : category;
    if (category === 'Other' && !finalCategory) {
      setError('Please enter a name for the "Other" category.');
      return;
    }

    if (!startDate || !dueDate) {
      setError('Both start date/time and due date/time are required.');
      return;
    }
    const startMs = new Date(startDate).getTime();
    const dueMs = new Date(dueDate).getTime();
    if (isNaN(startMs) || isNaN(dueMs)) {
      setError('Please enter valid dates and times.');
      return;
    }
    if (dueMs <= startMs) {
      setError('Due date/time must be later than the start date/time.');
      return;
    }

    onSave({
      ...(editingTask || {}),
      id: editingTask ? editingTask.id : crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category: finalCategory,
      startDate: new Date(startDate).toISOString(),
      dueDate: new Date(dueDate).toISOString(),
      createdAt: editingTask ? editingTask.createdAt : new Date().toISOString(),
      completed: editingTask ? editingTask.completed : false,
      completedAt: editingTask ? editingTask.completedAt : null,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div className="modal-content">
        <div className="modal-header">
          <h3 id="task-modal-title">{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="task-title">Title *</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Operating Systems Assignment 3"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-desc">Description (Optional)</label>
            <textarea
              id="task-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, links, or submission details..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-cat">Category *</label>
            <select
              id="task-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {category === 'Other' && (
            <div className="form-group">
              <label htmlFor="task-custom-cat">Custom Category Name *</label>
              <input
                id="task-custom-cat"
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g., Internship, Coding Practice, Finance"
                autoFocus
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-start">Start Date & Time *</label>
              <input
                id="task-start"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-due">Due Date & Time *</label>
              <input
                id="task-due"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}