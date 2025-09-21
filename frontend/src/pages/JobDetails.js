import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [applicationError, setApplicationError] = useState("");

  const [applicationData, setApplicationData] = useState({
    resume: null,
    coverLetter: "",
  });

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const response = await axios.get(`/api/jobs/${id}`);
      setJob(response.data);
    } catch (error) {
      setError("Failed to fetch job details");
      console.error("Error fetching job:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setApplicationData({
      ...applicationData,
      resume: e.target.files[0],
    });
  };

  const handleInputChange = (e) => {
    setApplicationData({
      ...applicationData,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!applicationData.resume) {
      setApplicationError("Please upload your resume");
      return;
    }

    setApplicationLoading(true);
    setApplicationError("");

    try {
      const formData = new FormData();
      formData.append("resume", applicationData.resume);
      formData.append("coverLetter", applicationData.coverLetter);

      await axios.post(`/api/applications/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setApplicationSuccess(true);
      setApplicationData({ resume: null, coverLetter: "" });

      // Reset file input
      const fileInput = document.getElementById("resume");
      if (fileInput) fileInput.value = "";
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to submit application";
      setApplicationError(message);
    } finally {
      setApplicationLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading job details...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!job) return <div className="alert alert-error">Job not found</div>;

  const canApply = isAuthenticated && user?._id !== job.postedBy?._id;

  return (
    <div className="form-container" style={{ maxWidth: "800px" }}>
      <div className="job-details">
        <h1>{job.title}</h1>
        <h2 style={{ color: "#666", marginBottom: "1rem" }}>{job.company}</h2>

        <div className="job-meta" style={{ marginBottom: "2rem" }}>
          <span className="job-tag">{job.type}</span>
          <span className="job-tag">{job.location}</span>
          {job.salary && <span className="job-tag">{job.salary}</span>}
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <h3>Job Description</h3>
          <p style={{ lineHeight: "1.6", color: "#555" }}>{job.description}</p>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <h3>Requirements</h3>
          <p style={{ lineHeight: "1.6", color: "#555" }}>{job.requirements}</p>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          <p>
            <strong>Posted by:</strong> {job.postedBy?.name}
          </p>
          <p>
            <strong>Posted on:</strong>{" "}
            {new Date(job.createdAt).toLocaleDateString()}
          </p>
        </div>

        {applicationSuccess && (
          <div className="alert alert-success">
            Application submitted successfully! We'll review your application
            and get back to you.
          </div>
        )}

        {canApply && (
          <div
            style={{
              marginTop: "2rem",
              padding: "2rem",
              backgroundColor: "#f8f9fa",
              borderRadius: "8px",
            }}
          >
            <h3>Apply for this job</h3>

            {applicationError && (
              <div className="alert alert-error">{applicationError}</div>
            )}

            <form onSubmit={handleApplicationSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="resume">
                  Resume (PDF, DOC, DOCX):
                </label>
                <input
                  type="file"
                  id="resume"
                  name="resume"
                  className="form-input"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="coverLetter">
                  Cover Letter (Optional):
                </label>
                <textarea
                  id="coverLetter"
                  name="coverLetter"
                  className="form-textarea"
                  rows="5"
                  placeholder="Tell us why you're a great fit for this position..."
                  value={applicationData.coverLetter}
                  onChange={handleInputChange}
                />
              </div>

              <button
                type="submit"
                className="btn btn-success"
                disabled={applicationLoading}
              >
                {applicationLoading ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>
        )}

        {!isAuthenticated && (
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <p>
              Please <a href="/login">login</a> to apply for this job.
            </p>
          </div>
        )}

        {isAuthenticated && user?._id === job.postedBy?._id && (
          <div className="alert alert-success">This is your job posting.</div>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
