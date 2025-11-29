/**
 * Counselor Dashboard
 * 
 * Counselors can:
 * - View their profile and expertise
 * - Manage counseling sessions with students
 * - View student details
 * - Track their availability
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';
import { useNavigate } from 'react-router-dom';

export const CounselorDashboard = () => {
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
        <h1>Counselor Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {getUserName()}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-section">
          <h2>Your Practice</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="icon">📅</div>
              <h3>Manage Sessions</h3>
              <p>View and manage your counseling sessions</p>
            </div>

            <div className="feature-card">
              <div className="icon">👥</div>
              <h3>My Students</h3>
              <p>View profiles of students you're helping</p>
            </div>

            <div className="feature-card">
              <div className="icon">⚙️</div>
              <h3>Set Availability</h3>
              <p>Manage your availability and schedule</p>
            </div>

            <div className="feature-card">
              <div className="icon">📈</div>
              <h3>Analytics</h3>
              <p>View your counseling impact and stats</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Quick Stats</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>0</h3>
              <p>Active Sessions</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Students</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Total Sessions</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Professional Profile</h2>
          <div className="profile-info">
            <p><strong>Name:</strong> {user?.displayName}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> Career Counselor</p>
            <p><strong>Status:</strong> Active</p>
            <p><strong>Member Since:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
          </div>
        </section>
      </main>
    </div>
  );
};
