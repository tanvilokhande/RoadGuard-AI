
import "./App.css";
import { useState, useEffect } from "react";

import IncidentReport from "./IncidentReport";
import Incidents from "./Incidents";
import LiveMap from "./LiveMap";
import Auth from "./Auth";
import AdminDashboard from "./AdminDashboard";
import ResponderManagement from "./ResponderManagement";
import Settings from "./Settings";
import AITest from "./AITest";

import {
  LayoutDashboard,
  AlertTriangle,
  Map,
  FileText,
  Users,
  Settings as SettingsIcon,
  Search,
  Bell,
  Menu,
  Activity,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  BrainCircuit,
  MapPin,
  Camera,
  ChevronRight,
  Siren,
  CheckCircle2,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const API_URL = "http://localhost:5000/api/incidents";

const weeklyData = [
  { day: "Mon", incidents: 18, resolved: 12 },
  { day: "Tue", incidents: 25, resolved: 18 },
  { day: "Wed", incidents: 20, resolved: 15 },
  { day: "Thu", incidents: 32, resolved: 24 },
  { day: "Fri", incidents: 27, resolved: 20 },
  { day: "Sat", incidents: 38, resolved: 29 },
  { day: "Sun", incidents: 23, resolved: 19 },
];

const severityData = [
  { name: "Critical", value: 18, color: "#EF4444" },
  { name: "High", value: 32, color: "#F59E0B" },
  { name: "Medium", value: 30, color: "#8B5CF6" },
  { name: "Low", value: 20, color: "#22D3EE" },
];

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Incidents", icon: AlertTriangle },
  { name: "Live Map", icon: Map },
  { name: "Reports", icon: FileText },
  { name: "AI Intelligence", icon: Activity },
  { name: "Settings", icon: SettingsIcon },
];

function StatCard({ title, value, change, icon: Icon, color, positive }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div>
          <p className="stat-title">{title}</p>
          <h2>{value}</h2>
        </div>

        <div className={`stat-icon ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="stat-bottom">
        <span className={positive ? "change positive" : "change negative"}>
          {positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
          {change}
        </span>
        <span className="muted">vs last week</span>
      </div>
    </div>
  );
}

function formatIncidentDate(date, time) {
  if (!date) return time || "Date unavailable";

  const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return time ? `${formattedDate} · ${time}` : formattedDate;
}

function App() {
  const [currentPage, setCurrentPage] = useState("Dashboard");

  // Search and notification states
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  // Logged-in user
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = sessionStorage.getItem("roadguardUser");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Login handler
  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  // Logout handler
  const handleLogout = () => {
    sessionStorage.removeItem("roadguardToken");
    sessionStorage.removeItem("roadguardUser");
    setCurrentUser(null);
    setCurrentPage("Dashboard");
    setSearchQuery("");
    setShowNotifications(false);
  };

  const [incidents, setIncidents] = useState([]);
  const [loadingIncidents, setLoadingIncidents] = useState(true);
  const [incidentError, setIncidentError] = useState("");

  // Fetch incidents from MongoDB
  const fetchIncidents = async () => {
    try {
      setIncidentError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load incidents.");
      }

      setIncidents(result.incidents || []);
    } catch (error) {
      console.error("Error fetching incidents:", error);
      setIncidentError(error.message || "Unable to connect to backend.");
    } finally {
      setLoadingIncidents(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  // Dashboard statistics
  const totalIncidents = incidents.length;

  const activeIncidents = incidents.filter((incident) => {
    const status = String(incident.status || "Pending").toLowerCase();

    return status === "pending" || status === "in progress";
  }).length;

  const resolvedIncidents = incidents.filter(
    (incident) =>
      String(incident.status || "").toLowerCase() === "resolved"
  ).length;

  // Search incidents by type, location, status, or description
  const filteredSearchResults = incidents.filter((incident) => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return false;

    return [
      incident.incidentType,
      incident.location,
      incident.status,
      incident.description,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

  // Active incident notifications
  const notifications = incidents.filter((incident) => {
    const status = String(incident.status || "Pending")
      .trim()
      .toLowerCase();

    return status === "pending" || status === "in progress";
  });

  // Navigation
  const handleNavigation = (page) => {
    setCurrentPage(page);
    setShowNotifications(false);
    setSearchQuery("");

    if (
      page === "Dashboard" ||
      page === "Incidents" ||
      page === "Live Map"
    ) {
      fetchIncidents();
    }
  };

  // Show login page if user is not logged in
  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  const userInitial = (currentUser.name || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>
              RoadGuard<span> AI</span>
            </h2>
            <p>INTELLIGENT ROAD SAFETY</p>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="nav-menu">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  currentPage === item.name ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === "Incidents" && (
                  <span className="nav-count">{totalIncidents}</span>
                )}
              </button>
            );
          })}

          {/* Responders - Admin Only */}
          {currentUser.role === "admin" && (
            <button
              className={`nav-item ${
                currentPage === "Responders" ? "active" : ""
              }`}
              onClick={() => handleNavigation("Responders")}
            >
              <Users size={19} />
              <span>Responders</span>
            </button>
          )}

          {/* Report Incident */}
          <button
            className={`nav-item ${
              currentPage === "Report Incident" ? "active" : ""
            }`}
            onClick={() => handleNavigation("Report Incident")}
          >
            <AlertTriangle size={19} />
            <span>Report Incident</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-status">
            <div className="status-heading">
              <span className="status-dot" />
              AI SYSTEM ACTIVE
            </div>

            <p>Monitoring road safety activity</p>

            <div className="status-line">
              <span />
            </div>

            <small>System operational</small>
          </div>

          {/* Logged-in user profile */}
          <div className="profile">
            <div className="avatar">{userInitial}</div>

            <div className="profile-info">
              <strong>{currentUser.name}</strong>
              <span>
                {currentUser.role === "admin" ? "Administrator" : "User"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              style={{
                background: "transparent",
                border: "1px solid #777A9C",
                color: "#FFFFFF",
                borderRadius: "7px",
                padding: "6px 9px",
                cursor: "pointer",
                fontSize: "12px",
                marginLeft: "8px",
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <button className="mobile-menu" type="button">
              <Menu size={21} />
            </button>

            <span>Pages</span>
            <ChevronRight size={15} />

            <strong>{currentPage}</strong>
          </div>

          <div className="top-actions">
            {/* SEARCH */}
            <div className="search-wrapper">
              <div className="search-box">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search incidents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />

                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearchQuery("")}
                    title="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              {searchQuery.trim() && (
                <div className="search-results-panel">
                  <h3>Search Results</h3>

                  {loadingIncidents ? (
                    <p className="search-empty">Loading incidents...</p>
                  ) : filteredSearchResults.length === 0 ? (
                    <p className="search-empty">
                      No matching incidents found.
                    </p>
                  ) : (
                    filteredSearchResults.slice(0, 8).map((incident) => (
                      <button
                        type="button"
                        className="search-result-item"
                        key={incident._id}
                        onClick={() => {
                          setSearchQuery("");
                          handleNavigation("Incidents");
                        }}
                      >
                        <AlertTriangle size={17} />

                        <span>
                          <strong>
                            {incident.incidentType || "Incident"}
                          </strong>

                          <small>
                            {incident.location || "Location unavailable"} ·{" "}
                            {incident.status || "Pending"}
                          </small>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* NOTIFICATIONS */}
            <div className="notification-wrapper">
              <button
                type="button"
                className="icon-button notification"
                onClick={() =>
                  setShowNotifications((previous) => !previous)
                }
                title="View notifications"
                aria-label="View notifications"
              >
                <Bell size={19} />

                {notifications.length > 0 && (
                  <span className="notification-count">
                    {notifications.length > 99
                      ? "99+"
                      : notifications.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-panel">
                  <div className="notification-panel-header">
                    <h3>Notifications</h3>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      ×
                    </button>
                  </div>

                  <p className="notification-summary">
                    {notifications.length} active incident
                    {notifications.length === 1 ? "" : "s"}
                  </p>

                  {loadingIncidents ? (
                    <p className="notification-empty">
                      Loading notifications...
                    </p>
                  ) : incidentError ? (
                    <p className="notification-empty">
                      Unable to load notifications. Please refresh.
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="notification-empty">
                      No pending or in-progress incidents.
                    </p>
                  ) : (
                    notifications.map((incident) => (
                      <button
                        type="button"
                        className="notification-item"
                        key={incident._id}
                        onClick={() => {
                          setShowNotifications(false);
                          handleNavigation("Incidents");
                        }}
                      >
                        <AlertTriangle size={18} />

                        <span>
                          <strong>
                            {incident.incidentType || "Incident Report"}
                          </strong>

                          <small>
                            {incident.location || "Location unavailable"}
                          </small>

                          <small>{incident.status || "Pending"}</small>
                        </span>
                      </button>
                    ))
                  )}

                  <button
                    type="button"
                    className="notification-refresh"
                    onClick={fetchIncidents}
                    disabled={loadingIncidents}
                  >
                    {loadingIncidents
                      ? "Refreshing..."
                      : "Refresh notifications"}
                  </button>
                </div>
              )}
            </div>

            <div className="top-avatar">{userInitial}</div>
          </div>
        </header>

        {/* ADMIN DASHBOARD */}
        {currentPage === "Dashboard" &&
        currentUser.role === "admin" ? (
          <AdminDashboard
            incidents={incidents}
            loading={loadingIncidents}
            error={incidentError}
            onRefresh={fetchIncidents}
            onNavigate={handleNavigation}
          />
        ) : currentPage === "Dashboard" ? (
          /* USER DASHBOARD */
          <div className="dashboard">
            <section className="welcome-section">
              <div>
                <p className="eyebrow">ROAD SAFETY MONITORING</p>

                <h1>
                  Welcome, {currentUser.name} <span>✦</span>
                </h1>

                <p className="welcome-subtitle">
                  Here's what's happening across your road safety network.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => handleNavigation("Report Incident")}
              >
                <AlertTriangle size={17} />
                Report Incident
              </button>
            </section>

            <section className="stats-grid">
              <StatCard
                title="Total Incidents"
                value={
                  loadingIncidents
                    ? "..."
                    : totalIncidents.toLocaleString("en-IN")
                }
                change="Live data"
                icon={AlertTriangle}
                color="purple"
                positive={true}
              />

              <StatCard
                title="Active Incidents"
                value={
                  loadingIncidents
                    ? "..."
                    : activeIncidents.toLocaleString("en-IN")
                }
                change="Live data"
                icon={Activity}
                color="cyan"
                positive={true}
              />

              <StatCard
                title="Resolved Cases"
                value={
                  loadingIncidents
                    ? "..."
                    : resolvedIncidents.toLocaleString("en-IN")
                }
                change="Live data"
                icon={CheckCircle2}
                color="green"
                positive={true}
              />

              <StatCard
                title="Response Time"
                value="8.4 min"
                change="-14.2%"
                icon={Clock}
                color="orange"
                positive={false}
              />
            </section>

            <section className="charts-grid">
              <div className="panel incident-chart">
                <div className="panel-header">
                  <div>
                    <h3>Incident Overview</h3>
                    <p>Sample weekly incident activity and resolution</p>
                  </div>

                  <select defaultValue="7days">
                    <option value="7days">Last 7 days</option>
                    <option value="30days">Last 30 days</option>
                  </select>
                </div>

                <div className="chart-legend">
                  <span>
                    <i className="legend-purple" /> Incidents
                  </span>
                  <span>
                    <i className="legend-cyan" /> Resolved
                  </span>
                </div>

                <div className="area-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <defs>
                        <linearGradient
                          id="purpleFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#8B5CF6"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="100%"
                            stopColor="#8B5CF6"
                            stopOpacity={0}
                          />
                        </linearGradient>

                        <linearGradient
                          id="cyanFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#22D3EE"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="100%"
                            stopColor="#22D3EE"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        stroke="#292B4B"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="day"
                        stroke="#777A9C"
                        tickLine={false}
                        axisLine={false}
                      />

                      <YAxis
                        stroke="#777A9C"
                        tickLine={false}
                        axisLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#191B3C",
                          border: "1px solid #34365C",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="incidents"
                        stroke="#8B5CF6"
                        strokeWidth={3}
                        fill="url(#purpleFill)"
                      />

                      <Area
                        type="monotone"
                        dataKey="resolved"
                        stroke="#22D3EE"
                        strokeWidth={2}
                        fill="url(#cyanFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel severity-panel">
                <div className="panel-header">
                  <div>
                    <h3>Incident Severity</h3>
                    <p>Sample distribution by priority</p>
                  </div>

                  <button className="more-button">•••</button>
                </div>

                <div className="donut-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={severityData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={67}
                        outerRadius={91}
                        paddingAngle={5}
                        stroke="none"
                      >
                        {severityData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          background: "#191B3C",
                          border: "1px solid #34365C",
                          borderRadius: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="donut-center">
                    <strong>100%</strong>
                    <span>Sample data</span>
                  </div>
                </div>

                <div className="severity-legend">
                  {severityData.map((item) => (
                    <div className="severity-item" key={item.name}>
                      <span>
                        <i style={{ background: item.color }} />
                        {item.name}
                      </span>

                      <strong>{item.value}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel incidents-panel">
                <div className="panel-header">
                  <div>
                    <h3>Recent Incidents</h3>
                    <p>Latest reports retrieved from MongoDB</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={fetchIncidents}
                    disabled={loadingIncidents}
                  >
                    Refresh <ArrowUpRight size={15} />
                  </button>
                </div>

                {incidentError && (
                  <p style={{ color: "#EF4444", padding: "12px" }}>
                    {incidentError}
                  </p>
                )}

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>INCIDENT</th>
                        <th>LOCATION</th>
                        <th>SEVERITY</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loadingIncidents ? (
                        <tr>
                          <td
                            colSpan="4"
                            style={{ textAlign: "center", padding: "25px" }}
                          >
                            Loading incidents...
                          </td>
                        </tr>
                      ) : incidents.length === 0 ? (
                        <tr>
                          <td
                            colSpan="4"
                            style={{ textAlign: "center", padding: "25px" }}
                          >
                            No incident reports found. Submit your first report!
                          </td>
                        </tr>
                      ) : (
                        incidents.slice(0, 5).map((incident) => (
                          <tr key={incident._id}>
                            <td>
                              <div className="incident-name">
                                <div className="incident-symbol">
                                  <Siren size={17} />
                                </div>

                                <div>
                                  <strong>{incident.incidentType}</strong>
                                  <span>
                                    RG-
                                    {String(incident._id)
                                      .slice(-6)
                                      .toUpperCase()}
                                    {" · "}
                                    {formatIncidentDate(
                                      incident.date,
                                      incident.time
                                    )}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className="location-cell">
                                <MapPin size={13} />
                                {incident.location}
                              </span>
                            </td>

                            <td>
                              <span className="severity-badge">
                                Not assessed
                              </span>
                            </td>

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
              </div>

              <div className="panel ai-panel">
                <div className="ai-panel-heading">
                  <div className="ai-icon">
                    <BrainCircuit size={22} />
                  </div>

                  <span className="ai-live">
                    <i /> LIVE AI
                  </span>
                </div>

                <h3>AI Intelligence</h3>

                <p className="ai-description">
                  Artificial intelligence is helping identify and prioritize
                  road safety risks.
                </p>

                <div className="ai-metric">
                  <div>
                    <span>Reports Received</span>
                    <strong>{totalIncidents}</strong>
                  </div>

                  <div className="ai-metric-icon">
                    <Camera size={19} />
                  </div>
                </div>

                <div className="ai-metric">
                  <div>
                    <span>Active Reports</span>
                    <strong>{activeIncidents}</strong>
                  </div>

                  <div className="ai-metric-icon">
                    <Activity size={19} />
                  </div>
                </div>

                <div className="ai-footer">
                  <span>
                    <ShieldCheck size={15} />
                    Report monitoring enabled
                  </span>

                  <ChevronRight size={17} />
                </div>
              </div>
            </section>

            <footer className="footer">
              <span>
                © 2026 RoadGuard AI. Intelligent Road Safety Platform.
              </span>

              <span>
                <span className="status-dot" /> All systems operational
              </span>
            </footer>
          </div>
        ) : currentPage === "Live Map" ? (
          /* LIVE MAP PAGE */
          <LiveMap
            incidents={incidents}
            loading={loadingIncidents}
            error={incidentError}
            onRefresh={fetchIncidents}
            onCreateIncident={() => handleNavigation("Report Incident")}
          />
        ) : currentPage === "Incidents" ? (
          /* INCIDENTS PAGE */
          <Incidents onIncidentUpdated={fetchIncidents} />
        ) : currentPage === "Report Incident" ? (
          /* REPORT INCIDENT PAGE */
          <div className="dashboard">
            <div style={{ marginBottom: "24px" }}>
              <button
                className="primary-button"
                onClick={() => handleNavigation("Dashboard")}
              >
                <ArrowUpRight
                  size={17}
                  style={{ transform: "rotate(-135deg)" }}
                />
                Back to Dashboard
              </button>
            </div>

            <IncidentReport />
          </div>
        ) : currentPage === "Responders" &&
          currentUser.role === "admin" ? (
          /* RESPONDERS PAGE - ADMIN ONLY */
          <ResponderManagement />
        ) : currentPage === "Reports" ? (
          /* REPORTS PAGE */
          <div className="dashboard">
            <section className="welcome-section">
              <div>
                <p className="eyebrow">ROAD SAFETY ANALYTICS</p>
                <h1>Reports & Analytics</h1>
                <p className="welcome-subtitle">
                  Overview of road safety incidents and severity.
                </p>
              </div>
            </section>

            <section className="stats-grid">
              <StatCard
                title="Total Incidents"
                value={
                  loadingIncidents
                    ? "..."
                    : totalIncidents.toLocaleString("en-IN")
                }
                change="Live data"
                icon={AlertTriangle}
                color="purple"
                positive={true}
              />

              <StatCard
                title="Active Incidents"
                value={
                  loadingIncidents
                    ? "..."
                    : activeIncidents.toLocaleString("en-IN")
                }
                change="Live data"
                icon={Activity}
                color="cyan"
                positive={true}
              />

              <StatCard
                title="Resolved Incidents"
                value={
                  loadingIncidents
                    ? "..."
                    : resolvedIncidents.toLocaleString("en-IN")
                }
                change="Live data"
                icon={CheckCircle2}
                color="green"
                positive={true}
              />

              <StatCard
                title="Average Response Time"
                value="8.4 min"
                change="Sample value"
                icon={Clock}
                color="orange"
                positive={true}
              />
            </section>

            <section className="charts-grid">
              <div className="panel incident-chart">
                <div className="panel-header">
                  <div>
                    <h3>Incident Overview</h3>
                    <p>Weekly incident activity</p>
                  </div>
                </div>

                <div className="chart-legend">
                  <span>
                    <i className="legend-purple" /> Incidents
                  </span>
                  <span>
                    <i className="legend-cyan" /> Resolved
                  </span>
                </div>

                <div className="area-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <CartesianGrid
                        stroke="#292B4B"
                        strokeDasharray="4 4"
                        vertical={false}
                      />
                      <XAxis dataKey="day" stroke="#777A9C" />
                      <YAxis stroke="#777A9C" />
                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="incidents"
                        stroke="#8B5CF6"
                        fill="#8B5CF6"
                        fillOpacity={0.2}
                      />

                      <Area
                        type="monotone"
                        dataKey="resolved"
                        stroke="#22D3EE"
                        fill="#22D3EE"
                        fillOpacity={0.15}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel severity-panel">
                <div className="panel-header">
                  <div>
                    <h3>Incident Severity</h3>
                    <p>Sample severity distribution</p>
                  </div>
                </div>

                <div className="donut-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={severityData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                      >
                        {severityData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="donut-center">
                    <strong>100%</strong>
                    <span>Sample data</span>
                  </div>
                </div>

                <div className="severity-legend">
                  {severityData.map((item) => (
                    <div className="severity-item" key={item.name}>
                      <span>
                        <i style={{ background: item.color }} />
                        {item.name}
                      </span>
                      <strong>{item.value}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <footer className="footer">
              <span>
                © 2026 RoadGuard AI. Intelligent Road Safety Platform.
              </span>
              <span>
                <span className="status-dot" /> All systems operational
              </span>
            </footer>
          </div>
        ) : currentPage === "AI Intelligence" ? (
          /* AI INTELLIGENCE PAGE */
          <AITest />
        ) : currentPage === "Settings" ? (
          /* SETTINGS PAGE */
          <Settings currentUser={currentUser} />
        ) : (
          /* OTHER PAGES */
          <div className="dashboard">
            <h2>{currentPage}</h2>
            <p>This section is coming soon.</p>

            <button
              className="primary-button"
              onClick={() => handleNavigation("Dashboard")}
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
