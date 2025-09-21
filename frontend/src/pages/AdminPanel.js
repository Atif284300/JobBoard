import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState("jobs");
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (activeTab === "jobs") {
      fetchAllJobs();
    } else {
      fetchAllApplications();
    }
  }, [activeTab]);

  const fetchAllJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/jobs");
      setJobs(response.data.jobs);
    } catch (error) {
      setError("Failed to fetch jobs");
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/applications/all");
      setApplications(response.data);
    } catch (error) {
      setError("Failed to fetch applications");
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      await axios.delete(`/api/jobs/${jobId}`);
      setJobs(jobs.filter((job) => job._id !== jobId));
    } catch (error) {
      alert("Failed to delete job");
      console.error("Error deleting job:", error);
    }
  };

  const updateJobStatus = async (jobId, status) => {
    try {
      const response = await axios.put(`/api/jobs/${jobId}`, { status });
      setJobs(
        jobs.map((job) => (job._id === jobId ? { ...job, status } : job))
      );
    } catch (error) {
      alert("Failed to update job status");
      console.error("Error updating job status:", error);
    }
  };

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      await axios.put(`/api/applications/${applicationId}/status`, { status });
      setApplications(
        applications.map((app) =>
          app._id === applicationId ? { ...app, status } : app
        )
      );
    } catch (error) {
      alert("Failed to update application status");
      console.error("Error updating application status:", error);
    }
  };

  if (loading) return <div className="loading">Loading admin data...</div>;

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <h1>Admin Panel</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ marginBottom: "2rem" }}>
        <button
          onClick={() => setActiveTab("jobs")}
          className={`btn ${
            activeTab === "jobs" ? "btn-primary" : "btn-secondary"
          }`}
          style={{ marginRight: "1rem" }}
        >
          Manage Jobs ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`btn ${
            activeTab === "applications" ? "btn-primary" : "btn-secondary"
          }`}
        >
          Manage Applications ({applications.length})
        </button>
      </div>

      {activeTab === "jobs" && (
        <div>
          <h2>All Jobs</h2>
          <div className="table-container" style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Posted By</th>
                  <th>Status</th>
                  <th>Posted Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td>
                      <strong>{job.title}</strong>
                    </td>
                    <td>{job.company}</td>
                    <td>
                      <span className="job-tag">{job.type}</span>
                    </td>
                    <td>{job.location}</td>
                    <td>{job.postedBy?.name || "Unknown"}</td>
                    <td>
                      <select
                        value={job.status}
                        onChange={(e) =>
                          updateJobStatus(job._id, e.target.value)
                        }
                        className="form-select"
                        style={{ fontSize: "0.8rem", padding: "0.25rem" }}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </td>
                    <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Link
                          to={`/jobs/${job._id}`}
                          className="btn btn-secondary"
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.5rem",
                          }}
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDeleteJob(job._id)}
                          className="btn btn-danger"
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.5rem",
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "applications" && (
        <div>
          <h2>All Applications</h2>
          <div className="table-container" style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Email</th>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td>
                      <strong>{application.applicant?.name}</strong>
                    </td>
                    <td>{application.applicant?.email}</td>
                    <td>{application.job?.title}</td>
                    <td>{application.job?.company}</td>
                    <td>
                      <select
                        value={application.status}
                        onChange={(e) =>
                          updateApplicationStatus(
                            application._id,
                            e.target.value
                          )
                        }
                        className="form-select"
                        style={{ fontSize: "0.8rem", padding: "0.25rem" }}
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td>
                      {new Date(application.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Link
                          to={`/jobs/${application.job?._id}`}
                          className="btn btn-secondary"
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.5rem",
                          }}
                        >
                          View Job
                        </Link>
                        {application.resumeFile && (
                          <a
                            href={`http://localhost:5000/${application.resumeFile}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                            style={{
                              fontSize: "0.75rem",
                              padding: "0.25rem 0.5rem",
                            }}
                          >
                            Resume
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
        <h3>Admin Statistics:</h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          <div
            style={{
              textAlign: "center",
              padding: "1rem",
              backgroundColor: "white",
              borderRadius: "4px",
            }}
          >
            <h4>{jobs.length}</h4>
            <p>Total Jobs</p>
          </div>
          <div
            style={{
              textAlign: "center",
              padding: "1rem",
              backgroundColor: "white",
              borderRadius: "4px",
            }}
          >
            <h4>{jobs.filter((j) => j.status === "active").length}</h4>
            <p>Active Jobs</p>
          </div>
          <div
            style={{
              textAlign: "center",
              padding: "1rem",
              backgroundColor: "white",
              borderRadius: "4px",
            }}
          >
            <h4>{applications.length}</h4>
            <p>Total Applications</p>
          </div>
          <div
            style={{
              textAlign: "center",
              padding: "1rem",
              backgroundColor: "white",
              borderRadius: "4px",
            }}
          >
            <h4>{applications.filter((a) => a.status === "pending").length}</h4>
            <p>Pending Applications</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
