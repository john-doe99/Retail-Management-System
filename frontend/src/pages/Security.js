import React from "react";
import "../styles/theme.css";

export default function Security() {
  return (
    <div className="premium-page">
      <div className="page-header">
        <h1 className="page-title">System Security 🛡️</h1>
      </div>
      <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
        <h2>Security Dashboard</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Monitor security events, audit logs, and access control.</p>
        <div style={{ padding: "16px", borderRadius: "8px", backgroundColor: "rgba(16, 185, 129, 0.1)", color: "var(--success)", fontWeight: "bold", display: "inline-block" }}>
          System is Secure
        </div>
      </div>
    </div>
  );
}
