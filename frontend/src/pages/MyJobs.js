import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const response = await axios.get("/api/jobs/user/my-jobs");
      setJobs(response.data);

      // Fetch applications for each job
      for (const job of response.data) {
        fetchJobApplications(job._id);
      }
    } catch (error) {
      setError("Failed to fetch your jobs");
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobApplications = async (jobId) => {
    try {
      const response = await axios.get(`/api/applications/job/${jobId}`);
      setApplications((prev) => ({
        ...prev,
        [jobId]: response.data,
      }));
    } catch (error) {
      console.error("Error fetching applications:", error);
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

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      await axios.put(`/api/applications/${applicationId}/status`, { status });

      // Refresh applications for all jobs
      jobs.forEach((job) => fetchJobApplications(job._id));
    } catch (error) {
      alert("Failed to update application status");
      console.error("Error updating status:", error);
    }
  };

  if (loading) return <div className="loading">Loading your jobs...</div>;

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <h1>My Posted Jobs</h1>
        <Link to="/post-job" className="btn btn-primary">
          Post New Job
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {jobs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
          <p>You haven't posted any jobs yet.</p>
          <Link to="/post-job" className="btn btn-primary">
            Post Your First Job
          </Link>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map((job) => (
            <div key={job._id} className="job-card">
              <div style={{ marginBottom: "1rem" }}>
                <h3 className="job-title">{job.title}</h3>
                <p className="job-company">{job.company}</p>

                <div className="job-meta">
                  <span className="job-tag">{job.type}</span>
                  <span className="job-tag">{job.location}</span>
                  <span className={`status-badge status-${job.status}`}>
                    {job.status}
                  </span>
                </div>
              </div>

              <p className="job-description">
                {job.description.length > 100
                  ? `${job.description.substring(0, 100)}...`
                  : job.description}
              </p>

              <div style={{ margin: "1rem 0" }}>
                <p>
                  <strong>
                    Applications: {applications[job._id]?.length || 0}
                  </strong>
                </p>
                <p>
                  <small>
                    Posted: {new Date(job.createdAt).toLocaleDateString()}
                  </small>
                </p>
              </div>

              <div className="job-actions">
                <Link to={`/jobs/${job._id}`} className="btn btn-secondary">
                  View Details
                </Link>
                <button
                  onClick={() => handleDeleteJob(job._id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>

              {applications[job._id] && applications[job._id].length > 0 && (
                <div
                  style={{
                    marginTop: "1rem",
                    borderTop: "1px solid #eee",
                    paddingTop: "1rem",
                  }}
                >
                  <h4>Recent Applications:</h4>
                  {applications[job._id].slice(0, 3).map((app) => (
                    <div
                      key={app._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.5rem",
                        backgroundColor: "#f8f9fa",
                        marginBottom: "0.5rem",
                        borderRadius: "4px",
                      }}
                    >
                      <div>
                        <strong>{app.applicant.name}</strong>
                        <br />
                        <small>{app.applicant.email}</small>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <span className={`status-badge status-${app.status}`}>
                          {app.status}
                        </span>
                        {app.status === "pending" && (
                          <>
                            <button
                              onClick={() =>
                                updateApplicationStatus(app._id, "accepted")
                              }
                              className="btn btn-success"
                              style={{
                                padding: "0.25rem 0.5rem",
                                fontSize: "0.75rem",
                              }}
                            >
                              Accept
                            </button>
                            <button
                              onClick={() =>
                                updateApplicationStatus(app._id, "rejected")
                              }
                              className="btn btn-danger"
                              style={{
                                padding: "0.25rem 0.5rem",
                                fontSize: "0.75rem",
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  {applications[job._id].length > 3 && (
                    <p>
                      <small>
                        And {applications[job._id].length - 3} more
                        applications...
                      </small>
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyJobs;
