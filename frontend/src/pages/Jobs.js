import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    location: "",
    company: "",
  });

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });

      const response = await axios.get(`/api/jobs?${queryParams}`);
      setJobs(response.data.jobs);
      setError("");
    } catch (error) {
      setError("Failed to fetch jobs");
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      type: "",
      location: "",
      company: "",
    });
  };

  if (loading) return <div className="loading">Loading jobs...</div>;

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <h1>Available Jobs</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="jobs-filters">
        <input
          type="text"
          name="search"
          placeholder="Search jobs..."
          className="form-input"
          value={filters.search}
          onChange={handleFilterChange}
          style={{ flex: 1 }}
        />

        <select
          name="type"
          className="form-select"
          value={filters.type}
          onChange={handleFilterChange}
        >
          <option value="">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Freelance">Freelance</option>
          <option value="Internship">Internship</option>
        </select>

        <input
          type="text"
          name="location"
          placeholder="Location"
          className="form-input"
          value={filters.location}
          onChange={handleFilterChange}
        />

        <input
          type="text"
          name="company"
          placeholder="Company"
          className="form-input"
          value={filters.company}
          onChange={handleFilterChange}
        />

        <button onClick={clearFilters} className="btn btn-secondary">
          Clear Filters
        </button>
      </div>

      <div className="jobs-grid">
        {jobs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
            No jobs found matching your criteria.
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="job-card">
              <h3 className="job-title">{job.title}</h3>
              <p className="job-company">{job.company}</p>

              <div className="job-meta">
                <span className="job-tag">{job.type}</span>
                <span className="job-tag">{job.location}</span>
                {job.salary && <span className="job-tag">{job.salary}</span>}
              </div>

              <p className="job-description">
                {job.description.length > 150
                  ? `${job.description.substring(0, 150)}...`
                  : job.description}
              </p>

              <div className="job-actions">
                <Link to={`/jobs/${job._id}`} className="btn btn-primary">
                  View Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Jobs;
