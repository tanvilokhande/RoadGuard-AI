
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  RefreshCw,
  Plus,
  X,
  Navigation,
  ShieldCheck,
  LocateFixed,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import "./LiveMap.css";

const DEFAULT_CENTER = [20.5937, 78.9629];
const API_URL = "http://localhost:5000/api/incidents";

// Incident marker icons
function createIncidentIcon(status) {
  const colors = {
    Pending: "#EF4444",
    "In Progress": "#F59E0B",
    Resolved: "#22C55E",
  };

  const color = colors[status] || "#8B5CF6";

  return L.divIcon({
    className: "roadguard-marker-wrapper",
    html: `
      <div class="roadguard-marker" style="--marker-color:${color}">
        <span></span>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

// Blue marker for user's current GPS location
const userLocationIcon = L.divIcon({
  className: "roadguard-user-marker-wrapper",
  html: `
    <div class="roadguard-user-marker">
      <span></span>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

// Move map when an incident or user location is selected
function MapFocus({ selectedLocation, userLocation, focusUser }) {
  const map = useMap();

  useEffect(() => {
    if (selectedLocation) {
      map.flyTo(selectedLocation, 16, { duration: 1.2 });
    } else if (focusUser && userLocation) {
      map.flyTo(userLocation, 16, { duration: 1.2 });
    }
  }, [selectedLocation, userLocation, focusUser, map]);

  return null;
}

function formatDate(date, time) {
  if (!date) return time || "Date unavailable";

  const formatted = new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return time ? `${formatted} · ${time}` : formatted;
}

function LiveMap({
  incidents = [],
  loading = false,
  error = "",
  onRefresh,
  onCreateIncident,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedIncident, setSelectedIncident] = useState(null);

  const [coordinates, setCoordinates] = useState({});
  const [geocoding, setGeocoding] = useState(false);
  const [mapError, setMapError] = useState("");

  // User's live GPS location
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState(
    "Requesting location permission..."
  );
  const [focusUser, setFocusUser] = useState(false);

  // Get and continuously update user's location
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus("Geolocation is not supported by this browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setUserLocation(location);
        setLocationStatus("Your live location is active.");
      },
      (error) => {
        if (error.code === 1) {
          setLocationStatus(
            "Location permission denied. Allow location access in your browser."
          );
        } else if (error.code === 2) {
          setLocationStatus("Your current location is unavailable.");
        } else {
          setLocationStatus("Unable to retrieve your location.");
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  // Find incident coordinates using saved GPS coordinates
  // or look up the incident address with OpenStreetMap.
  useEffect(() => {
    let cancelled = false;

    async function loadCoordinates() {
      setGeocoding(true);
      setMapError("");

      const results = {};

      for (const incident of incidents) {
        if (cancelled) return;

        const id = incident._id;

        const rawLatitude =
          incident.latitude ?? incident.lat;

        const rawLongitude =
          incident.longitude ?? incident.lng ?? incident.lon;

        const latitude = Number(rawLatitude);
        const longitude = Number(rawLongitude);

        // Use saved coordinates if available
        if (
          rawLatitude != null &&
          rawLongitude != null &&
          Number.isFinite(latitude) &&
          Number.isFinite(longitude) &&
          latitude >= -90 &&
          latitude <= 90 &&
          longitude >= -180 &&
          longitude <= 180
        ) {
          results[id] = [latitude, longitude];
          continue;
        }

        const address = incident.location?.trim();

        if (!address) continue;

        try {
          // Public Nominatim service: keep requests spaced out.
          await new Promise((resolve) => setTimeout(resolve, 1100));

          if (cancelled) return;

          const url =
            "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
            encodeURIComponent(address);

          const response = await fetch(url, {
            headers: {
              Accept: "application/json",
            },
          });

          if (!response.ok) continue;

          const data = await response.json();

          if (data?.length) {
            const lat = Number(data[0].lat);
            const lon = Number(data[0].lon);

            if (Number.isFinite(lat) && Number.isFinite(lon)) {
              results[id] = [lat, lon];
            }
          }
        } catch (lookupError) {
          console.error("Incident location lookup failed:", lookupError);
        }
      }

      if (!cancelled) {
        setCoordinates(results);
        setGeocoding(false);

        if (incidents.length > 0 && Object.keys(results).length === 0) {
          setMapError(
            "No incident locations could be plotted. Enter a complete address, area, city and state in the incident report."
          );
        } else if (
          incidents.length > 0 &&
          Object.keys(results).length < incidents.length
        ) {
          setMapError(
            "Some incident locations could not be found. Please check those incident addresses."
          );
        }
      }
    }

    loadCoordinates();

    return () => {
      cancelled = true;
    };
  }, [incidents]);

  // Search and status filters
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const status = incident.status || "Pending";

      const matchesFilter =
        filter === "All" || status === filter;

      const searchableText = [
        incident.incidentType,
        incident.location,
        incident.reporterName,
        incident.description,
        status,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        searchableText.includes(search.toLowerCase())
      );
    });
  }, [incidents, filter, search]);

  const activeCount = incidents.filter(
    (item) =>
      item.status === "Pending" ||
      item.status === "In Progress"
  ).length;

  const pendingCount = incidents.filter(
    (item) => (item.status || "Pending") === "Pending"
  ).length;

  const resolvedCount = incidents.filter(
    (item) => item.status === "Resolved"
  ).length;

  const plottedIncidents = filteredIncidents.filter(
    (item) => coordinates[item._id]
  );

  const selectedLocation = selectedIncident
    ? coordinates[selectedIncident._id]
    : null;

  const selectIncident = (incident) => {
    setSelectedIncident(incident);
    setFocusUser(false);
  };

  const goToMyLocation = () => {
    if (!userLocation) {
      setLocationStatus(
        "Your location is not available yet. Allow location permission and try again."
      );
      return;
    }

    setSelectedIncident(null);
    setFocusUser(true);
  };

  return (
    <div className="livemap-page">
      {/* Page heading */}
      <div className="livemap-heading">
        <div>
          <p className="livemap-eyebrow">
            ROADGUARD AI / EMERGENCY RESPONSE
          </p>

          <h1>Live Emergency Map</h1>

          <p>
            Monitor reported road accidents, hazards and your current location.
          </p>
        </div>

        <div className="livemap-heading-actions">
          <button
            className="livemap-refresh"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="livemap-create"
            onClick={onCreateIncident}
          >
            <Plus size={17} />
            Report Incident
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="livemap-stats">
        <div className="livemap-stat">
          <span className="livemap-stat-icon purple">
            <AlertTriangle size={20} />
          </span>
          <div>
            <span>Total Incidents</span>
            <strong>{incidents.length}</strong>
          </div>
        </div>

        <div className="livemap-stat">
          <span className="livemap-stat-icon cyan">
            <Activity size={20} />
          </span>
          <div>
            <span>Ongoing</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="livemap-stat">
          <span className="livemap-stat-icon orange">
            <Clock size={20} />
          </span>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="livemap-stat">
          <span className="livemap-stat-icon green">
            <CheckCircle2 size={20} />
          </span>
          <div>
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
          </div>
        </div>
      </div>

      {/* Map and incident list */}
      <div className="livemap-workspace">
        <section className="livemap-map-panel">
          <div className="livemap-map-toolbar">
            <div>
              <span className="livemap-online-dot" />
              <strong>Live Incident Locations</strong>
            </div>

            <span className="livemap-map-count">
              {plottedIncidents.length} locations
            </span>
          </div>

          <div className="livemap-map">
            <MapContainer
              center={DEFAULT_CENTER}
              zoom={5}
              scrollWheelZoom={true}
              className="roadguard-leaflet-map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapFocus
                selectedLocation={selectedLocation}
                userLocation={userLocation}
                focusUser={focusUser}
              />

              {/* Incident markers */}
              {plottedIncidents.map((incident) => (
                <Marker
                  key={incident._id}
                  position={coordinates[incident._id]}
                  icon={createIncidentIcon(
                    incident.status || "Pending"
                  )}
                  eventHandlers={{
                    click: () => selectIncident(incident),
                  }}
                >
                  <Popup>
                    <div className="map-popup">
                      <strong>{incident.incidentType}</strong>
                      <span>{incident.location}</span>
                      <span>{incident.status || "Pending"}</span>
                      <button onClick={() => selectIncident(incident)}>
                        View details
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* User's current location */}
              {userLocation && (
                <Marker
                  position={userLocation}
                  icon={userLocationIcon}
                  zIndexOffset={1000}
                >
                  <Popup>
                    <div className="map-popup">
                      <strong>Your Current Location</strong>
                      <span>Live GPS position</span>
                      <span>
                        {userLocation[0].toFixed(5)},{" "}
                        {userLocation[1].toFixed(5)}
                      </span>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>

            {/* My location button */}
            <button
              type="button"
              onClick={goToMyLocation}
              title="Show my current location"
              disabled={!userLocation}
              style={{
                position: "absolute",
                zIndex: 1000,
                top: "14px",
                right: "14px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 15px",
                borderRadius: "10px",
                border: "1px solid #45476b",
                background: "#191b3c",
                color: "#ffffff",
                cursor: userLocation ? "pointer" : "not-allowed",
                opacity: userLocation ? 1 : 0.6,
                boxShadow: "0 3px 12px rgba(0,0,0,0.3)",
              }}
            >
              <LocateFixed size={17} />
              My Location
            </button>
          </div>

          <div className="livemap-map-footer">
            <span>
              <i className="legend-dot red" /> Pending
            </span>

            <span>
              <i className="legend-dot orange" /> In Progress
            </span>

            <span>
              <i className="legend-dot green" /> Resolved
            </span>

            <span style={{ color: "#60A5FA" }}>
              <i
                className="legend-dot"
                style={{ background: "#3B82F6" }}
              />{" "}
              Your Location
            </span>

            <span className="livemap-geocode-status">
              {geocoding
                ? "Locating incidents..."
                : "Incident lookup complete"}
            </span>
          </div>

          <div
            style={{
              padding: "10px 16px",
              fontSize: "12px",
              color: userLocation ? "#4ADE80" : "#FBBF24",
              borderTop: "1px solid #292B4B",
            }}
          >
            <Navigation
              size={14}
              style={{
                display: "inline",
                verticalAlign: "middle",
                marginRight: "7px",
              }}
            />
            {locationStatus}
          </div>
        </section>

        {/* Incident sidebar */}
        <aside className="livemap-side-panel">
          <div className="livemap-side-heading">
            <div>
              <h2>Incident Reports</h2>
              <p>{filteredIncidents.length} reports found</p>
            </div>

            <span className="livemap-side-icon">
              <ShieldCheck size={19} />
            </span>
          </div>

          <div className="livemap-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search incidents or locations..."
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="livemap-filters">
            {["All", "Pending", "In Progress", "Resolved"].map(
              (item) => (
                <button
                  key={item}
                  className={filter === item ? "selected" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              )
            )}
          </div>

          {error && (
            <p className="livemap-error">{error}</p>
          )}

          {mapError && (
            <p className="livemap-location-note">{mapError}</p>
          )}

          <div className="livemap-incident-list">
            {loading ? (
              <div className="livemap-empty">
                Loading incidents...
              </div>
            ) : filteredIncidents.length === 0 ? (
              <div className="livemap-empty">
                <AlertTriangle size={28} />
                <strong>No incidents found</strong>
                <span>Try changing your search or filter.</span>
              </div>
            ) : (
              filteredIncidents.map((incident) => (
                <button
                  type="button"
                  key={incident._id}
                  className={`livemap-incident-card ${
                    selectedIncident?._id === incident._id
                      ? "active"
                      : ""
                  }`}
                  onClick={() => selectIncident(incident)}
                >
                  <div className="livemap-card-top">
                    <span className="livemap-card-type">
                      <AlertTriangle size={15} />
                      {incident.incidentType || "Road Incident"}
                    </span>

                    <span
                      className={`livemap-status ${
                        (incident.status || "Pending")
                          .toLowerCase()
                          .replace(" ", "-")
                      }`}
                    >
                      {incident.status || "Pending"}
                    </span>
                  </div>

                  <div className="livemap-card-location">
                    <MapPin size={14} />
                    {incident.location || "Location unavailable"}
                  </div>

                  <p className="livemap-card-description">
                    {incident.description || "No description provided."}
                  </p>

                  <div className="livemap-card-bottom">
                    <span>
                      {formatDate(incident.date, incident.time)}
                    </span>

                    <span>
                      {coordinates[incident._id]
                        ? "View on map →"
                        : "Location not plotted"}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Selected incident details */}
          {selectedIncident && (
            <div className="livemap-details">
              <div className="livemap-details-heading">
                <div>
                  <span>SELECTED INCIDENT</span>
                  <h3>{selectedIncident.incidentType}</h3>
                </div>

                <button
                  onClick={() => setSelectedIncident(null)}
                  aria-label="Close details"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="livemap-detail-row">
                <span>Reporter</span>
                <strong>
                  {selectedIncident.reporterName || "Not provided"}
                </strong>
              </div>

              <div className="livemap-detail-row">
                <span>Location</span>
                <strong>
                  {selectedIncident.location || "Not provided"}
                </strong>
              </div>

              <div className="livemap-detail-row">
                <span>Date & Time</span>
                <strong>
                  {formatDate(
                    selectedIncident.date,
                    selectedIncident.time
                  )}
                </strong>
              </div>

              <div className="livemap-detail-row">
                <span>Status</span>
                <strong>
                  {selectedIncident.status || "Pending"}
                </strong>
              </div>

              <div className="livemap-detail-description">
                <span>Description</span>
                <p>
                  {selectedIncident.description || "No description provided."}
                </p>
              </div>

              {selectedIncident.image && (
                <img
                  className="livemap-detail-image"
                  src={
                    selectedIncident.image.startsWith("http")
                      ? selectedIncident.image
                      : `${API_URL.replace(
                          "/api/incidents",
                          ""
                        )}/${selectedIncident.image.replace(/^\/+/, "")}`
                  }
                  alt="Incident"
                />
              )}

              {selectedLocation && (
                <div className="livemap-coordinates">
                  <Navigation size={14} />
                  {selectedLocation[0].toFixed(5)},{" "}
                  {selectedLocation[1].toFixed(5)}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      <div className="livemap-disclaimer">
        <MapPin size={14} />
        Your GPS location is visible only after browser permission is granted.
        Incident points depend on accurate incident addresses or saved GPS coordinates.
        Always verify emergency locations.
      </div>
    </div>
  );
}

export default LiveMap;
