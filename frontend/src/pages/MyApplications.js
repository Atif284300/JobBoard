import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyApplications();
  }, []);

  const fetchMyApplications = async () => {
    try {
      const response = await axios.get("/api/applications/my-applications");
      setApplications(response.data);
    } catch (error) {
      setError("Failed to fetch your applications");
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#f39c12";
      case "reviewed":
        return "#3498db";
      case "accepted":
        return "#27ae60";
      case "rejected":
        return "#e74c3c";
      default:
        return "#95a5a6";
    }
  };

  if (loading)
    return <div className="loading">Loading your applications...</div>;

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <h1>My Applications</h1>
        <Link to="/jobs" className="btn btn-primary">
          Browse More Jobs
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {applications.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
          <p>You haven't applied to any jobs yet.</p>
          <Link to="/jobs" className="btn btn-primary">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="table-container" style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Type</th>
                <th>Location</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id}>
                  <td>
                    <strong>{application.job.title}</strong>
                  </td>
                  <td>{application.job.company}</td>
                  <td>
                    <span className="job-tag">{application.job.type}</span>
                  </td>
                  <td>{application.job.location}</td>
                  <td>
                    <span
                      className={`status-badge status-${application.status}`}
                      style={{
                        backgroundColor: getStatusColor(application.status),
                      }}
                    >
                      {application.status}
                    </span>
                  </td>
                  <td>
                    {new Date(application.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <Link
                      to={`/jobs/${application.job._id}`}
                      className="btn btn-secondary"
                      style={{ fontSize: "0.8rem", padding: "0.4rem 0.8rem" }}
                    >
                      View Job
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div
        style={{
          marginTop: "2rem",
          padding: "1rem",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
        }}
      >
        <h3>Application Status Guide:</h3>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="status-badge status-pending">Pending</span>
            <span>Application received, waiting for review</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="status-badge status-reviewed">Reviewed</span>
            <span>Application is being reviewed</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="status-badge status-accepted">Accepted</span>
            <span>Congratulations! You've been selected</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="status-badge status-rejected">Rejected</span>
            <span>Application was not successful this time</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyApplications;
