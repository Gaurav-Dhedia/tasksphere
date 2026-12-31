import React from "react";
import { X } from "lucide-react";

export default function ToastContainer({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || "info"}`}>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.86rem" }}>
              {toast.title}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              {toast.message}
            </div>
          </div>
          <button
            className="btn-icon"
            style={{ padding: "0.2rem" }}
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
