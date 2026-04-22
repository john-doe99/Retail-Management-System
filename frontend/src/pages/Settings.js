import React from "react";
import "../styles/theme.css";

export default function Settings() {
  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">System Settings ⚙️</h1>
      </div>
      <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
        <h2>General Configuration</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Manage overall system preferences and global variables here.</p>
        <button className="btn-premium" style={{ backgroundColor: "var(--primary)", color: "white" }}>
          Save Settings
        </button>
      </div>
    </div>
  );
}
