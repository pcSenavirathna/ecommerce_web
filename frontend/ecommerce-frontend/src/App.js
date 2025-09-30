import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Navbar from './components/Navbar';
import DashProduct from './components/DashProducts';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(
    localStorage.getItem('token') ? true : false
  );

  // Auto-logout after 3 hours (3 * 60 * 60 * 1000 = 10800000 ms)
  const AUTO_LOGOUT_TIME = 3 * 60 * 60 * 1000; // 3 hours in milliseconds
  let logoutTimer = null;

  React.useEffect(() => {
    // Check if user should be automatically logged out
    const loginTime = localStorage.getItem('loginTime');
    const token = localStorage.getItem('token');

    if (token && loginTime) {
      const currentTime = Date.now();
      const elapsedTime = currentTime - parseInt(loginTime);

      if (elapsedTime >= AUTO_LOGOUT_TIME) {
        // Auto logout if 3 hours have passed
        handleLogout();
      } else {
        // Set timer for remaining time
        const remainingTime = AUTO_LOGOUT_TIME - elapsedTime;
        setAutoLogoutTimer(remainingTime);
      }
    }

    // Clean up timer on component unmount
    return () => {
      if (logoutTimer) {
        clearTimeout(logoutTimer);
      }
    };
  }, []);

  const setAutoLogoutTimer = (time) => {
    if (logoutTimer) {
      clearTimeout(logoutTimer);
    }

    logoutTimer = setTimeout(() => {
      alert('Your session has expired. You will be logged out automatically.');
      handleLogout();
    }, time);
  };

  const handleLogin = (token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('loginTime', Date.now().toString());
    setIsAuthenticated(true);

    // Set auto-logout timer for 3 hours
    setAutoLogoutTimer(AUTO_LOGOUT_TIME);
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // Call logout API to invalidate token on server
        await fetch('http://localhost:8000/api/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      // Clear local storage and state regardless of API call result
      localStorage.removeItem('token');
      localStorage.removeItem('loginTime');
      setIsAuthenticated(false);

      // Clear logout timer
      if (logoutTimer) {
        clearTimeout(logoutTimer);
        logoutTimer = null;
      }
    }
  };

  return (
    <Router>
      <div className="App">
        <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
        <div className="container mt-4">
          <Routes>
            <Route
              path="/login"
              element={
                isAuthenticated ?
                  <Navigate to="/products" /> :
                  <Login onLogin={handleLogin} />
              }
            />
            <Route
              path="/register"
              element={
                isAuthenticated ?
                  <Navigate to="/products" /> :
                  <Register />
              }
            />
            <Route
              path="/dashboard"
              element={
                isAuthenticated ?
                  <Dashboard onLogout={handleLogout} /> :
                  <Navigate to="/login" />
              }
            />
            <Route
              path="/products"
              element={
                isAuthenticated ?
                  <DashProduct onLogout={handleLogout} /> :
                  <Navigate to="/login" />
              }
            />
            <Route
              path="/"
              element={<Navigate to={isAuthenticated ? "/products" : "/login"} />}
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
