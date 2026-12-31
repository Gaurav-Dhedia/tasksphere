import React, { useState } from "react";
import { X, FileText, Download } from "lucide-react";
import { generateAndExportDocx } from "../utils/exportDocx";
import { isTaskToday } from "../utils/dateUtils";

export default function ExportModal({
  isOpen,
  onClose,
  allTasks,
  filteredTasks,
  onExportResult,
}) {
  const [scope, setScope] = useState("all");
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const getTasksForScope = () => {
    const nowMs = Date.now();
    switch (scope) {
      case "pending":
        return {
          label: "Pending Tasks",
          list: allTasks.filter(
            (t) => !t.completed && new Date(t.dueDate).getTime() >= nowMs,
          ),
        };
      case "completed":
        return {
          label: "Completed Tasks",
          list: allTasks.filter((t) => t.completed),
        };
      case "overdue":
        return {
          label: "Overdue Tasks",
          list: allTasks.filter(
            (t) => !t.completed && new Date(t.dueDate).getTime() < nowMs,
          ),
        };
      case "today":
        return {
          label: "Today Tasks",
          list: allTasks.filter((t) => isTaskToday(t, new Date(nowMs))),
        };
      case "filtered":
        return { label: "Current Filtered View", list: filteredTasks };
      case "all":
      default:
        return { label: "All Tasks", list: allTasks };
    }
  };

  const handleExport = async () => {
    const { label, list } = getTasksForScope();
    setIsExporting(true);
    try {
      const res = await generateAndExportDocx({
        tasks: list,
        reportLabel: label,
      });
      if (res.success) {
        onExportResult({
          title: "Word Report Exported",
          message: `Saved "${res.fileName}" (${list.length} task${list.length === 1 ? "" : "s"}).`,
          type: "success",
        });
        onClose();
      }
    } catch (err) {
      onExportResult({
        title: "Export Failed",
        message: err.message || "Could not generate .docx file.",
        type: "error",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const previewCount = getTasksForScope().list.length;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-content" style={{ maxWidth: "480px" }}>
        <div className="modal-header">
          <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <FileText size={20} color="#6366f1" />
            Export Word Report (.docx)
          </h3>
          <button
            className="btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--text-secondary)",
            marginBottom: "1rem",
          }}
        >
          Tasks are grouped under headings by their assigned{" "}
          <strong>START DATE</strong> in ascending order. Each task appears once
          under its original start date. Values and remaining-time bars are
          static snapshots captured at export time.
        </p>

        <div className="form-group">
          <label htmlFor="export-scope">Select Export Scope</label>
          <select
            id="export-scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            <option value="all">All Tasks ({allTasks.length})</option>
            <option value="pending">Pending Tasks</option>
            <option value="completed">Completed Tasks</option>
            <option value="overdue">Overdue Tasks</option>
            <option value="today">Today's Tasks</option>
            <option value="filtered">
              Currently Filtered Tasks ({filteredTasks.length})
            </option>
          </select>
        </div>

        <div className="info-banner">
          <span>
            This report will include <strong>{previewCount}</strong> task(s). If
            your browser supports Save As (Chrome/Edge), you can choose your{" "}
            <strong>Desktop</strong> folder directly.
          </span>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleExport}
            disabled={isExporting}
          >
            <Download size={16} />
            {isExporting ? "Generating..." : "Download .docx"}
          </button>
        </div>
      </div>
    </div>
  );
}
