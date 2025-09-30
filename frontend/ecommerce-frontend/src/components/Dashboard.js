import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminPanel from './AdminPanel';

const Dashboard = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionTimeLeft, setSessionTimeLeft] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  useEffect(() => {
    fetchUserData();
    
    // Update session timer every minute
    const sessionTimer = setInterval(updateSessionTimer, 60000);
    updateSessionTimer(); // Initial call
    
    return () => clearInterval(sessionTimer);
  }, []);

  const updateSessionTimer = () => {
    const loginTime = localStorage.getItem('loginTime');
    if (loginTime) {
      const currentTime = Date.now();
      const elapsedTime = currentTime - parseInt(loginTime);
      const remainingTime = (3 * 60 * 60 * 1000) - elapsedTime; // 3 hours - elapsed time
      
      if (remainingTime > 0) {
        const hours = Math.floor(remainingTime / (1000 * 60 * 60));
        const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
        setSessionTimeLeft(`${hours}h ${minutes}m`);
      } else {
        setSessionTimeLeft('Session expired');
      }
    }
  };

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
      // If token is invalid, redirect to login
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('loginTime');
        window.location.href = '/login';
      }
    } finally {
      setLoading(false);
    }
  };

  const handleManualLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      onLogout();
    }
  };

  const getRoleBadgeClass = (role) => {
    return role === 'admin' ? 'badge bg-danger' : 'badge bg-primary';
  };

  if (loading) {
    return (
      <div className="text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading dashboard...</p>
      </div>
    );
  }

  // If admin panel is shown, display only the admin panel
  if (showAdminPanel && user?.role === 'admin') {
    return (
      <div>
        <div className="mb-3">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowAdminPanel(false)}
          >
            ← Back to Dashboard
          </button>
        </div>
        <AdminPanel />
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="mb-0">
                Welcome to Your Dashboard 
                <span className={getRoleBadgeClass(user?.role)} style={{marginLeft: '10px'}}>
                  {user?.role?.toUpperCase()}
                </span>
              </h4>
              <div className="d-flex align-items-center">
                {/* <small className="text-muted me-3">
                  Session expires in: <strong>{sessionTimeLeft}</strong>
                </small> */}
                {/* <button 
                  className="btn btn-outline-danger btn-sm"
                  onClick={handleManualLogout}
                >
                  Logout
                </button> */}
              </div>
            </div>
            <div className="card-body">
              {user ? (
                <div>
                  <div className="alert alert-success">
                    <h5>Hello, {user.name}!</h5>
                    <p className="mb-0">
                      You have successfully logged into your account as a <strong>{user.role}</strong>.
                    </p>
                  </div>
                  
                  <div className="row">
                    <div className="col-md-6">
                      <h6>Account Information:</h6>
                      <table className="table table-borderless">
                        <tbody>
                          <tr>
                            <td><strong>Name:</strong></td>
                            <td>{user.name}</td>
                          </tr>
                          <tr>
                            <td><strong>Email:</strong></td>
                            <td>{user.email}</td>
                          </tr>
                          <tr>
                            <td><strong>Role:</strong></td>
                            <td>
                              <span className={getRoleBadgeClass(user.role)}>
                                {user.role?.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td><strong>Contact Number:</strong></td>
                            <td>{user.contact_number}</td>
                          </tr>
                          <tr>
                            <td><strong>Home Address:</strong></td>
                            <td>{user.home_address}</td>
                          </tr>
                          <tr>
                            <td><strong>Member Since:</strong></td>
                            <td>{new Date(user.created_at).toLocaleDateString()}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="col-md-6">
                      <h6>Session Information:</h6>
                      <div className="alert alert-info">
                        <p><strong>Session Time Remaining:</strong> {sessionTimeLeft}</p>
                        <p><strong>Auto-logout:</strong> After 3 hours of inactivity</p>
                        <small className="text-muted">
                          You will be automatically logged out when your session expires.
                        </small>
                      </div>
                      
                      {/* Admin Quick Actions */}
                      {user.role === 'admin' && (
                        <div className="mt-3">
                          <h6>Admin Quick Actions:</h6>
                          <div className="d-grid gap-2">
                            <button 
                              className="btn btn-primary"
                              onClick={() => setShowAdminPanel(true)}
                            >
                              Open Admin Management Panel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="alert alert-danger">
                  Unable to load user information.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;