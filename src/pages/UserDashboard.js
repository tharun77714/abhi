/**
 * User (Student) Dashboard
 * 
 * Students can:
 * - View career resources
 * - Schedule counseling sessions
 * - View their profile and interests
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';
import { useNavigate } from 'react-router-dom';

export const UserDashboard = () => {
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
        <h1>Student Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {getUserName()}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-section">
          <h2>Your Career Journey</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="icon">📚</div>
              <h3>Career Resources</h3>
              <p>Explore various career paths and resources</p>
            </div>

            <div className="feature-card">
              <div className="icon">👩‍💼</div>
              <h3>Book Counseling</h3>
              <p>Schedule sessions with career counselors</p>
            </div>

            <div className="feature-card">
              <div className="icon">🎯</div>
              <h3>My Goals</h3>
              <p>Track and manage your career goals</p>
            </div>

            <div className="feature-card">
              <div className="icon">📊</div>
              <h3>Progress</h3>
              <p>View your growth and achievements</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Quick Stats</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>0</h3>
              <p>Counseling Sessions</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Resources Viewed</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Goals Set</p>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Profile Information</h2>
          <div className="profile-info">
            <p><strong>Name:</strong> {user?.displayName}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> Student</p>
            <p><strong>Member Since:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
          </div>
        </section>
      </main>
    </div>
  );
};
