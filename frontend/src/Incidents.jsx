
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  MapPin,
  CalendarDays,
  Clock3,
  Image as ImageIcon,
} from "lucide-react";
import "./Incidents.css";

const API_URL = "http://localhost:5000/api/incidents";

function Incidents({ onIncidentUpdated }) {
  // Get logged-in user
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("roadguardUser")
      );
    } catch {
      return null;
    }
  });

  const isAdmin = currentUser?.role === "admin";

  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Fetch incidents from MongoDB
  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load incidents."
        );
      }

      setIncidents(data.incidents || []);
    } catch (err) {
      setError(
        err.message || "Could not connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  // Update incident status - Admin only
  const updateStatus = async (id, status) => {
    if (!isAdmin) {
      alert("Only administrators can update incident status.");
      return;
    }

    try {
      setUpdatingStatus(true);

      const token = sessionStorage.getItem("roadguardToken");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not update status."
        );
      }

      // Update incident list
      setIncidents((previous) =>
        previous.map((incident) =>
          incident._id === id ? data.incident : incident
        )
      );

      // Update details modal
      setSelectedIncident(data.incident);

      // Refresh Dashboard
      if (onIncidentUpdated) {
        await onIncidentUpdated();
      }

      alert("Incident status updated successfully!");
    } catch (err) {
      alert(
        err.message || "Failed to update incident status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Search and filter
  const filteredIncidents = incidents.filter((incident) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (incident.incidentType || "")
        .toLowerCase()
        .includes(searchText) ||
      (incident.location || "")
        .toLowerCase()
        .includes(searchText) ||
      (incident.reporterName || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      incident.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date + "T00:00:00");

    return Number.isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <div className="incidents-page">
      <div className="incidents-heading">
        <div>
          <span className="incidents-eyebrow">
            ROAD SAFETY MANAGEMENT
          </span>

          <h1>All Incidents</h1>

          <p>
            View, search and manage reported road incidents.
          </p>
        </div>

        <button
          className="incidents-refresh"
          onClick={fetchIncidents}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Incident Summary */}
      <div className="incident-summary">
        <div className="incident-summary-card">
          <span>Total Incidents</span>
          <strong>{incidents.length}</strong>
        </div>

        <div className="incident-summary-card">
          <span>Pending</span>
          <strong>
            {incidents.filter(
              (item) => item.status === "Pending"
            ).length}
          </strong>
        </div>

        <div className="incident-summary-card">
          <span>In Progress</span>
          <strong>
            {incidents.filter(
              (item) => item.status === "In Progress"
            ).length}
          </strong>
        </div>

        <div className="incident-summary-card">
          <span>Resolved</span>
          <strong>
            {incidents.filter(
              (item) => item.status === "Resolved"
            ).length}
          </strong>
        </div>
      </div>

      {/* Incident Table */}
      <div className="incidents-table-card">
        <div className="incidents-table-heading">
          <div>
            <h2>Incident Reports</h2>
            <p>
              Manage all reports submitted to RoadGuard AI.
            </p>
          </div>

          <div className="incident-filters">
            <div className="incident-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search incidents..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="incidents-message">
            Loading incidents...
          </div>
        ) : error ? (
          <div className="incidents-message error">
            {error}
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="incidents-message">
            No incidents found.
          </div>
        ) : (
          <div className="incidents-table-wrapper">
            <table className="incidents-table">
              <thead>
                <tr>
                  <th>REPORT ID</th>
                  <th>INCIDENT TYPE</th>
                  <th>LOCATION</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map((incident) => (
                  <tr key={incident._id}>
                    <td>
                      #{incident._id.slice(-6).toUpperCase()}
                    </td>

                    <td>{incident.incidentType}</td>

                    <td>{incident.location}</td>

                    <td>{formatDate(incident.date)}</td>

                    <td>
                      <span
                        className={`incident-status ${(
                          incident.status || "Pending"
                        )
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {incident.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="incident-view-button"
                        onClick={() =>
                          setSelectedIncident(incident)
                        }
                        title="View incident details"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <div
          className="incident-modal-overlay"
          onClick={() => {
            if (!updatingStatus) {
              setSelectedIncident(null);
            }
          }}
        >
          <div
            className="incident-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="incident-modal-header">
              <div>
                <span>INCIDENT DETAILS</span>

                <h2>
                  #{selectedIncident._id.slice(-6).toUpperCase()}
                </h2>
              </div>

              <button
                className="incident-close"
                disabled={updatingStatus}
                onClick={() => setSelectedIncident(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="incident-details">
              <div>
                <span>Reporter Name</span>
                <strong>
                  {selectedIncident.reporterName}
                </strong>
              </div>

              <div>
                <span>Incident Type</span>
                <strong>
                  {selectedIncident.incidentType}
                </strong>
              </div>

              <div>
                <span>
                  <MapPin size={14} /> Location
                </span>

                <strong>{selectedIncident.location}</strong>
              </div>

              <div>
                <span>
                  <CalendarDays size={14} /> Date
                </span>

                <strong>
                  {formatDate(selectedIncident.date)}
                </strong>
              </div>

              <div>
                <span>
                  <Clock3 size={14} /> Time
                </span>

                <strong>{selectedIncident.time}</strong>
              </div>

              <div className="incident-description">
                <span>Description</span>
                <p>{selectedIncident.description}</p>
              </div>

              {/* Incident Image */}
              <div className="incident-description">
                <span>Incident Image</span>

                {selectedIncident.image ? (
                  <img
                    className="incident-detail-image"
                    src={`http://localhost:5000${selectedIncident.image}`}
                    alt="Reported incident"
                  />
                ) : (
                  <p>
                    <ImageIcon size={15} />
                    No image uploaded.
                  </p>
                )}
              </div>

              {/* Admin-only Status Control */}
              {isAdmin && (
                <div className="incident-status-control">
                  <label htmlFor="incident-status">
                    Update Status
                  </label>

                  <select
                    id="incident-status"
                    value={
                      selectedIncident.status || "Pending"
                    }
                    disabled={updatingStatus}
                    onChange={(event) =>
                      updateStatus(
                        selectedIncident._id,
                        event.target.value
                      )
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">
                      In Progress
                    </option>
                    <option value="Resolved">Resolved</option>
                  </select>

                  {updatingStatus && (
                    <small>
                      Updating incident status...
                    </small>
                  )}
                </div>
              )}

              {!isAdmin && (
                <p>
                  Current status:{" "}
                  <strong>
                    {selectedIncident.status || "Pending"}
                  </strong>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Incidents;
