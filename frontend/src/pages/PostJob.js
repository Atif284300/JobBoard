import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const PostJob = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    type: "",
    location: "",
    description: "",
    requirements: "",
    salary: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axios.post("/api/jobs", formData);
      setSuccess(true);

      // Redirect after success
      setTimeout(() => {
        navigate("/my-jobs");
      }, 2000);
    } catch (error) {
      const message = error.response?.data?.message || "Failed to post job";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="form-container">
        <div className="alert alert-success">
          Job posted successfully! Redirecting to your jobs...
        </div>
      </div>
    );
  }

  return (
    <div className="form-container" style={{ maxWidth: "700px" }}>
      <h2>Post a New Job</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="title">
            Job Title:
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-input"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="e.g. Senior Software Engineer"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="company">
            Company:
          </label>
          <input
            type="text"
            id="company"
            name="company"
            className="form-input"
            value={formData.company}
            onChange={handleChange}
            required
            placeholder="e.g. Tech Corp Inc."
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="type">
            Job Type:
          </label>
          <select
            id="type"
            name="type"
            className="form-select"
            value={formData.type}
            onChange={handleChange}
            required
          >
            <option value="">Select job type</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Freelance">Freelance</option>
            <option value="Internship">Internship</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="location">
            Location:
          </label>
          <input
            type="text"
            id="location"
            name="location"
            className="form-input"
            value={formData.location}
            onChange={handleChange}
            required
            placeholder="e.g. New York, NY or Remote"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="salary">
            Salary (Optional):
          </label>
          <input
            type="text"
            id="salary"
            name="salary"
            className="form-input"
            value={formData.salary}
            onChange={handleChange}
            placeholder="e.g. $80,000 - $120,000 or Competitive"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">
            Job Description:
          </label>
          <textarea
            id="description"
            name="description"
            className="form-textarea"
            rows="6"
            value={formData.description}
            onChange={handleChange}
            required
            placeholder="Describe the role, responsibilities, and what the candidate will be doing..."
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="requirements">
            Requirements:
          </label>
          <textarea
            id="requirements"
            name="requirements"
            className="form-textarea"
            rows="6"
            value={formData.requirements}
            onChange={handleChange}
            required
            placeholder="List the required skills, experience, education, etc..."
          />
        </div>

        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            type="button"
            onClick={() => navigate("/jobs")}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ flex: 1 }}
          >
            {loading ? "Posting Job..." : "Post Job"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
