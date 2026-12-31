import React, { useRef } from "react";
import { Download, Upload, Bell, Info, ShieldAlert } from "lucide-react";
import { saveAs } from "file-saver";
import { validateBackupPayload } from "../utils/storageUtils";
import { requestNotificationPermission } from "../utils/notificationUtils";

export default function SettingsView({
  tasks,
  settings,
  onUpdateSettings,
  onRequestRestore,
  onNotify,
}) {
  const fileInputRef = useRef(null);

  const handleBackupJson = () => {
    const payload = {
      app: "TaskSphere",
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const fileName = `TaskSphere_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    saveAs(blob, fileName);
    onNotify({
      title: "Backup Downloaded",
      message: `Saved ${tasks.length} tasks to ${fileName}.`,
      type: "success",
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const result = validateBackupPayload(parsed);
        if (!result.valid) {
          onNotify({
            title: "Invalid Backup File",
            message: result.error,
            type: "error",
          });
          return;
        }
        onRequestRestore(result);
      } catch {
        onNotify({
          title: "Invalid JSON",
          message: "The selected file could not be parsed as valid JSON.",
          type: "error",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleToggleBrowserNotifications = async () => {
    if (!settings.browserNotifications) {
      const perm = await requestNotificationPermission();
      if (perm === "granted") {
        onUpdateSettings({ browserNotifications: true });
        onNotify({
          title: "Notifications Enabled",
          message:
            "Browser deadline alerts are now active while the app is open.",
          type: "success",
        });
      } else {
        onNotify({
          title: "Permission Required",
          message:
            "Browser notification permission was denied or is unsupported.",
          type: "warning",
        });
      }
    } else {
      onUpdateSettings({ browserNotifications: false });
    }
  };

  return (
    <div>
      <div className="info-banner">
        <Info size={20} color="#6366f1" style={{ flexShrink: 0 }} />
        <div>
          <strong>Local Storage Notice:</strong> All tasks and preferences are
          saved in this browser’s <code>localStorage</code>. Data persists
          across refreshes, browser restarts, and multiple days—but it is
          browser-specific and can be cleared if you wipe browser site data. Use
          JSON Backup below to keep a safe copy.
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Bell size={18} color="#6366f1" />
            Deadline Reminders
          </h3>
        </div>
        <p
          style={{
            fontSize: "0.86rem",
            color: "var(--text-secondary)",
            marginBottom: "1rem",
          }}
        >
          In-app alerts fire at <strong>3 days</strong>, <strong>1 day</strong>,{" "}
          <strong>1 hour</strong>, and when a task becomes{" "}
          <strong>overdue</strong>. Because there is no backend server,
          reminders only run while TaskSphere is open in your browser.
        </p>

        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={settings.remindersEnabled}
              onChange={(e) =>
                onUpdateSettings({ remindersEnabled: e.target.checked })
              }
            />
            <span>Enable in-app deadline reminders</span>
          </label>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={settings.browserNotifications}
              onChange={handleToggleBrowserNotifications}
            />
            <span>
              Enable optional browser desktop notifications (requires
              permission)
            </span>
          </label>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <ShieldAlert size={18} color="#6366f1" />
            JSON Backup & Restore
          </h3>
        </div>
        <p
          style={{
            fontSize: "0.86rem",
            color: "var(--text-secondary)",
            marginBottom: "1rem",
          }}
        >
          Export a complete JSON snapshot of your tasks and settings, or restore
          from a previously saved backup file. Restoring validates every task
          and asks for confirmation before replacing existing data.
        </p>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={handleBackupJson}>
            <Download size={16} /> Download JSON Backup
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} /> Restore from JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
}
