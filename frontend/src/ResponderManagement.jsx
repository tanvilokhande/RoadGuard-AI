
import React, { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  CheckCircle2,
  RefreshCw,
  Clock,
  ShieldCheck,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/responders";

function ResponderManagement() {
  const [pendingResponders, setPendingResponders] = useState([]);
  const [approvedResponders, setApprovedResponders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getToken = () => sessionStorage.getItem("roadguardToken");

  const fetchResponders = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again as an administrator.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [pendingResponse, approvedResponse] = await Promise.all([
        fetch(`${API_URL}/pending`, { headers }),
        fetch(`${API_URL}/approved`, { headers }),
      ]);

      const pendingData = await pendingResponse.json();
      const approvedData = await approvedResponse.json();

      if (!pendingResponse.ok) {
        throw new Error(
          pendingData.message || "Could not load pending responders."
        );
      }

      if (!approvedResponse.ok) {
        throw new Error(
          approvedData.message || "Could not load approved responders."
        );
      }

      setPendingResponders(pendingData.responders || []);
      setApprovedResponders(approvedData.responders || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResponders();
  }, []);

  const handleApprove = async (id) => {
    setApprovingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/${id}/approve`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not approve responder.");
      }

      setMessage("Responder approved successfully!");

      await fetchResponders();
    } catch (err) {
      setError(err.message || "Approval failed.");
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="responder-page">

      {/* PAGE HEADER */}
      <div className="responder-header">
        <div>
          <h1>Responder Management</h1>
          <p>
            Review applications and manage your approved emergency response teams.
          </p>
        </div>

        <button
          className="responder-refresh-btn"
          onClick={fetchResponders}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* SUCCESS AND ERROR MESSAGES */}
      {message && (
        <div className="responder-success">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="responder-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="responder-loading">
          <RefreshCw size={22} />
          <p>Loading responder information...</p>
        </div>
      ) : (
        <>
          {/* PENDING APPLICATIONS */}
          <section className="responder-card">

            <div className="responder-card-header">
              <div className="responder-heading-icon pending-icon">
                <Clock size={22} />
              </div>

              <div>
                <h2>Pending Responder Applications</h2>
                <p>Review and approve new responder registrations.</p>
              </div>

              <span className="responder-count pending-count">
                {pendingResponders.length}
              </span>
            </div>

            {pendingResponders.length === 0 ? (
              <div className="responder-empty">
                <Clock size={30} />
                <h3>No Pending Applications</h3>
                <p>There are currently no responder registrations waiting for approval.</p>
              </div>
            ) : (
              <div className="responder-table-wrapper">
                <table className="responder-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Responder Team</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pendingResponders.map((responder) => (
                      <tr key={responder._id}>
                        <td className="responder-name">
                          {responder.name}
                        </td>

                        <td>{responder.email}</td>

                        <td>
                          {responder.responderType || "Not specified"}
                        </td>

                        <td>
                          <button
                            className="responder-approve-btn"
                            onClick={() => handleApprove(responder._id)}
                            disabled={approvingId === responder._id}
                          >
                            <CheckCircle2 size={16} />
                            {approvingId === responder._id
                              ? "Approving..."
                              : "Approve"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* APPROVED RESPONDERS */}
          <section className="responder-card">

            <div className="responder-card-header">
              <div className="responder-heading-icon approved-icon">
                <ShieldCheck size={22} />
              </div>

              <div>
                <h2>Approved Response Teams</h2>
                <p>View all registered and approved emergency responders.</p>
              </div>

              <span className="responder-count approved-count">
                {approvedResponders.length}
              </span>
            </div>

            {approvedResponders.length === 0 ? (
              <div className="responder-empty">
                <Users size={30} />
                <h3>No Approved Responders</h3>
                <p>Approved responder accounts will appear here.</p>
              </div>
            ) : (
              <div className="responder-table-wrapper">
                <table className="responder-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Responder Team</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {approvedResponders.map((responder) => (
                      <tr key={responder._id}>
                        <td className="responder-name">
                          {responder.name}
                        </td>

                        <td>{responder.email}</td>

                        <td>{responder.responderType || "Not specified"}</td>

                        <td>
                          <span className="responder-status">
                            <CheckCircle2 size={14} />
                            Approved
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default ResponderManagement;
