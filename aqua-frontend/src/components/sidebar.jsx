import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear login information
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');

    // Navigate to Login page
    navigate('/login');
  };

  return (
    <div className="sidebar">

      {/* Sidebar Header */}
      <div className="sidebar-header">
        <h2>AquaLedger 360</h2>
        <p>Shrimp Store Manager</p>
      </div>

      {/* Sidebar Navigation */}
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="nav-item">
          Dashboard
        </NavLink>

        <NavLink to="/customers" className="nav-item">
          Customers
        </NavLink>

        <NavLink to="/products" className="nav-item">
          Products & Stock
        </NavLink>

        <NavLink to="/sale" className="nav-item">
          New Sale
        </NavLink>

        <NavLink to="/payments" className="nav-item">
          Payments
        </NavLink>

        <NavLink to="/expenses" className="nav-item">
          Expenses
        </NavLink>

        <NavLink to="/reports" className="nav-item">
          Reports
        </NavLink>
      </nav>

      {/* Logout Button */}
      <div className="sidebar-logout">
        <button onClick={handleLogout} className="logout-btn">
          🚪 Logout
        </button>
      </div>

    </div>
  );
};

export default Sidebar;