import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/jobs");
  };

  return (
    <nav className="navbar">
      <Link to="/jobs" className="navbar-brand">
        Job Portal
      </Link>

      <ul className="navbar-nav">
        <li>
          <Link to="/jobs" className="nav-link">
            All Jobs
          </Link>
        </li>

        {isAuthenticated ? (
          <>
            <li>
              <Link to="/post-job" className="nav-link">
                Post Job
              </Link>
            </li>
            <li>
              <Link to="/my-jobs" className="nav-link">
                My Jobs
              </Link>
            </li>
            <li>
              <Link to="/my-applications" className="nav-link">
                My Applications
              </Link>
            </li>
            {isAdmin && (
              <li>
                <Link to="/admin" className="nav-link">
                  Admin Panel
                </Link>
              </li>
            )}
            <li>
              <span className="nav-link">Welcome, {user?.name}</span>
            </li>
            <li>
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/login" className="nav-link">
                Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="nav-link">
                Register
              </Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
