import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Navbar = ({ isAuthenticated, onLogout }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserData();
    }
  }, [isAuthenticated]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8000/api/user', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      onLogout();
      setUser(null);
    }
  };

  const getRoleBadgeClass = (role) => {
    return role === 'admin' ? 'badge bg-danger' : 'badge bg-success';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="fa fa-store me-2"></i>
          Ecommerce Store
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            {isAuthenticated && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/products">
                    <i className="fa fa-home me-1"></i>
                    Products
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/dashboard">
                    <i className="fa fa-tachometer-alt me-1"></i>
                    Dashboard
                  </Link>
                </li>
              </>
            )}
          </ul>

          <div className="navbar-nav ms-auto">
            {isAuthenticated ? (
              <div className="d-flex align-items-center">
                {user && (
                  <div className="me-3 text-white">
                    <span className="me-2">Welcome, <strong>{user.name}</strong></span>
                    <span className={getRoleBadgeClass(user.role)}>
                      {user.role?.toUpperCase()}
                    </span>
                  </div>
                )}
                <button 
                  className="btn btn-outline-light btn-sm" 
                  onClick={handleLogout}
                >
                  <i className="fa fa-sign-out-alt me-1"></i>
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link className="nav-link text-white me-3" to="/login">
                  <i className="fa fa-sign-in-alt me-1"></i>
                  Login
                </Link>
                <Link className="nav-link text-white" to="/register">
                  <i className="fa fa-user-plus me-1"></i>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;