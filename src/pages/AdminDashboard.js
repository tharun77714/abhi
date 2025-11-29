/**
 * Admin Dashboard
 * 
 * Admin can:
 * - Manage all users (view, edit, delete)
 * - Manage career resources
 * - View platform analytics
 * - Manage counselors
 * - Handle platform settings
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const { user, getUserName } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {getUserName()}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-section">
          <h2>Platform Management</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="icon">👥</div>
              <h3>Manage Users</h3>
              <p>View, edit, and manage all platform users</p>
            </div>

            <div className="feature-card">
              <div className="icon">📚</div>
              <h3>Career Resources</h3>
              <p>Create and manage career resources</p>
            </div>

            <div className="feature-card">
              <div className="icon">👨‍💼</div>
              <h3>Counselors</h3>
              <p>Manage counselor profiles and verification</p>
            </div>

            <div className="feature-card">
              <div className="icon">📊</div>
              <h3>Analytics</h3>
              <p>View platform usage and analytics</p>
            </div>

            <div className="feature-card">
              <div className="icon">⚙️</div>
              <h3>Settings</h3>
              <p>Configure platform settings and rules</p>
            </div>

            <div className="feature-card">
              <div className="icon">🔒</div>
              <h3>Security</h3>
              <p>Manage security and access controls</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Platform Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>0</h3>
              <p>Total Users</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Active Counselors</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Resources</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Sessions</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Admin Information</h2>
          <div className="profile-info">
            <p><strong>Admin Name:</strong> {user?.displayName}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> Administrator</p>
            <p><strong>Member Since:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
            <p><strong>Permissions:</strong> Full Access</p>
          </div>
        </section>
      </main>
    </div>
  );
};
