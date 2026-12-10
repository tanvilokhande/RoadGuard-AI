
import { useState } from "react";
import {
  UserRound,
  Bell,
  ShieldCheck,
  BrainCircuit,
  MapPin,
  Info,
  Save,
} from "lucide-react";

const defaultSettings = {
  phone: "",
  emergencyContact: "",
  emergencyPhone: "",
  incidentAlerts: true,
  responderAlerts: true,
  emailNotifications: false,
  aiAlerts: true,
  hazardDetection: true,
  locationSharing: false,
  serviceArea: "",
};

function Settings({ currentUser }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("roadguardSettings");
      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [message, setMessage] = useState("");

  const updateSetting = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
    setMessage("");
  };

  const saveSettings = (event) => {
    event.preventDefault();

    localStorage.setItem(
      "roadguardSettings",
      JSON.stringify(settings)
    );

    setMessage("Your settings have been saved successfully.");
  };

  return (
    <div className="dashboard settings-page">
      <div className="settings-heading">
        <div>
          <p className="eyebrow">ROADGUARD AI PREFERENCES</p>
          <h1>Settings</h1>
          <p className="welcome-subtitle">
            Manage your account and road safety preferences.
          </p>
        </div>
      </div>

      {message && (
        <div className="settings-success">
          <ShieldCheck size={18} />
          {message}
        </div>
      )}

      <form onSubmit={saveSettings}>
        <section className="settings-card">
          <div className="settings-card-heading">
            <UserRound />
            <div>
              <h3>Profile Information</h3>
              <p>Your registered account details</p>
            </div>
          </div>

          <div className="settings-grid">
            <div className="settings-field">
              <label>Full Name</label>
              <input
                value={currentUser?.name || ""}
                readOnly
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>
              <input
                value={currentUser?.email || ""}
                readOnly
              />
            </div>

            <div className="settings-field">
              <label>Account Role</label>
              <input
                value={currentUser?.role || "User"}
                readOnly
              />
            </div>

            <div className="settings-field">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={settings.phone}
                onChange={(e) =>
                  updateSetting("phone", e.target.value)
                }
              />
            </div>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <Bell />
            <div>
              <h3>Notifications</h3>
              <p>Choose which alerts you want to receive</p>
            </div>
          </div>

          <label className="settings-toggle">
            <span>
              <strong>New incident alerts</strong>
              <small>Get notified about newly reported incidents.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.incidentAlerts}
              onChange={(e) =>
                updateSetting("incidentAlerts", e.target.checked)
              }
            />
          </label>

          <label className="settings-toggle">
            <span>
              <strong>Responder updates</strong>
              <small>Receive updates about emergency response activity.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.responderAlerts}
              onChange={(e) =>
                updateSetting("responderAlerts", e.target.checked)
              }
            />
          </label>

          <label className="settings-toggle">
            <span>
              <strong>Email notifications preference</strong>
              <small>Save your preference for future email integration.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) =>
                updateSetting("emailNotifications", e.target.checked)
              }
            />
          </label>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <ShieldCheck />
            <div>
              <h3>Emergency & Safety</h3>
              <p>Keep emergency contact information available</p>
            </div>
          </div>

          <div className="settings-grid">
            <div className="settings-field">
              <label>Emergency Contact Name</label>
              <input
                placeholder="Enter contact name"
                value={settings.emergencyContact}
                onChange={(e) =>
                  updateSetting("emergencyContact", e.target.value)
                }
              />
            </div>

            <div className="settings-field">
              <label>Emergency Contact Number</label>
              <input
                type="tel"
                placeholder="Enter contact number"
                value={settings.emergencyPhone}
                onChange={(e) =>
                  updateSetting("emergencyPhone", e.target.value)
                }
              />
            </div>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <BrainCircuit />
            <div>
              <h3>AI Preferences</h3>
              <p>Manage your preferred AI alert settings</p>
            </div>
          </div>

          <label className="settings-toggle">
            <span>
              <strong>AI hazard alerts</strong>
              <small>Save your preference for AI-generated hazard alerts.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.aiAlerts}
              onChange={(e) =>
                updateSetting("aiAlerts", e.target.checked)
              }
            />
          </label>

          <label className="settings-toggle">
            <span>
              <strong>Image hazard detection preference</strong>
              <small>Enable your preference for image-based detection.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.hazardDetection}
              onChange={(e) =>
                updateSetting("hazardDetection", e.target.checked)
              }
            />
          </label>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <MapPin />
            <div>
              <h3>Location Preferences</h3>
              <p>Manage your preferred road safety service area</p>
            </div>
          </div>

          <div className="settings-field">
            <label>Preferred Service Area</label>
            <input
              placeholder="Enter city or area"
              value={settings.serviceArea}
              onChange={(e) =>
                updateSetting("serviceArea", e.target.value)
              }
            />
          </div>

          <label className="settings-toggle">
            <span>
              <strong>Location sharing preference</strong>
              <small>Save whether you prefer to share your location.</small>
            </span>
            <input
              type="checkbox"
              checked={settings.locationSharing}
              onChange={(e) =>
                updateSetting("locationSharing", e.target.checked)
              }
            />
          </label>
        </section>

        <section className="settings-card settings-about">
          <div className="settings-card-heading">
            <Info />
            <div>
              <h3>About RoadGuard AI</h3>
              <p>AI Road Accident and Hazards Reporting System</p>
            </div>
          </div>
          <p>RoadGuard AI – Intelligent Road Safety Platform.</p>
          <p>Version 1.0.0</p>
        </section>

        <div className="settings-save-area">
          <button type="submit" className="primary-button">
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
