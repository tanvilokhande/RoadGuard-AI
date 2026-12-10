
import React from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Activity,
  CheckCircle2,
  Map,
  FileText,
  RefreshCw,
} from "lucide-react";

function AdminDashboard({
  incidents = [],
  loading = false,
  error = "",
  onRefresh,
  onNavigate,
}) {
  const total = incidents.length;

  const active = incidents.filter(
    (item) =>
      item.status === "Pending" ||
      item.status === "In Progress"
  ).length;

  const resolved = incidents.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">ADMIN CONTROL CENTER</p>
          <h1>
            Admin Dashboard <span>✦</span>
          </h1>
          <p className="welcome-subtitle">
            Monitor, review and manage road safety incidents.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onNavigate("Incidents")}
        >
          <FileText size={17} />
          Manage Incidents
        </button>
      </section>

      {/* INCIDENT STATISTICS */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <div>
              <p className="stat-title">Total Reports</p>
              <h2>{loading ? "..." : total}</h2>
            </div>
            <div className="stat-icon purple">
              <AlertTriangle size={22} />
            </div>
          </div>
          <div className="stat-bottom">
            <span className="muted">All submitted incidents</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div>
              <p className="stat-title">Active Reports</p>
              <h2>{loading ? "..." : active}</h2>
            </div>
            <div className="stat-icon cyan">
              <Activity size={22} />
            </div>
          </div>
          <div className="stat-bottom">
            <span className="muted">Pending or in progress</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div>
              <p className="stat-title">Resolved Reports</p>
              <h2>{loading ? "..." : resolved}</h2>
            </div>
            <div className="stat-icon green">
              <CheckCircle2 size={22} />
            </div>
          </div>
          <div className="stat-bottom">
            <span className="muted">Successfully resolved</span>
          </div>
        </div>
      </section>

      {/* INCIDENT MANAGEMENT */}
      <section className="panel incidents-panel">
        <div className="panel-header">
          <div>
            <h3>Incident Management</h3>
            <p>Review the latest reports submitted by users.</p>
          </div>

          <button
            className="text-button"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <p style={{ color: "#EF4444", padding: "12px" }}>
            {error}
          </p>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>INCIDENT</th>
                <th>LOCATION</th>
                <th>DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "25px" }}>
                    Loading reports...
                  </td>
                </tr>
              ) : incidents.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "25px" }}>
                    No incident reports found.
                  </td>
                </tr>
              ) : (
                incidents.slice(0, 10).map((incident) => (
                  <tr key={incident._id}>
                    <td>
                      <strong>{incident.incidentType}</strong>
                    </td>
                    <td>{incident.location}</td>
                    <td>{incident.date || "Not available"}</td>
                    <td>
                      <span
                        className={`status-badge ${(incident.status || "Pending")
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {incident.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            padding: "18px",
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <button
            className="primary-button"
            onClick={() => onNavigate("Incidents")}
          >
            <FileText size={17} />
            Review All Incidents
          </button>

          <button
            className="primary-button"
            onClick={() => onNavigate("Live Map")}
          >
            <Map size={17} />
            Open Live Map
          </button>
        </div>
      </section>

      {/* ADMIN ACCESS */}
      <section
        className="panel"
        style={{ padding: "22px", marginTop: "20px" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <ShieldCheck size={25} />
          <div>
            <h3>Administrator Access</h3>
            <p className="muted">
              You are viewing the administrator dashboard.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
