/**
 * Register Page
 * 
 * Allows users to sign up with email, password, and role selection
 * Step 1: Select role
 * Step 2: Enter details and confirm
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/authService';
import '../styles/Auth.css';

export const Register = () => {
  const [step, setStep] = useState(1); // 1: Select role, 2: Enter details
  const [selectedRole, setSelectedRole] = useState('');
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  /**
   * Step 1: Handle role selection
   */
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep(2);
  };

  /**
   * Step 2: Handle form input changes
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  /**
   * Step 2: Handle form submission
   */
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.displayName.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!formData.email) {
      setError('Please enter your email');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      // Prepare role-specific data
      const additionalData = {
        registeredAt: new Date().toISOString(),
      };

      // Add role-specific fields
      if (selectedRole === 'counselor') {
        additionalData.expertise = [];
        additionalData.bio = '';
        additionalData.availability = 'available';
      } else if (selectedRole === 'user') {
        additionalData.interests = [];
        additionalData.skills = [];
        additionalData.careerGoals = '';
      } else if (selectedRole === 'admin') {
        additionalData.permissions = ['manage_users', 'manage_resources', 'view_analytics'];
      }

      await registerUser(
        formData.email,
        formData.password,
        selectedRole,
        formData.displayName,
        additionalData
      );

      // Redirect to login
      navigate('/login', {
        state: { message: `${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} account created successfully! Please log in.` },
      });
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Career Guidance Platform</h2>
        <h3>Create Account</h3>

        {error && <div className="error-message">{error}</div>}

        {/* STEP 1: Role Selection */}
        {step === 1 && (
          <div className="role-selection">
            <p className="step-title">Select your role:</p>

            <div className="role-buttons">
              {/* Student/User Role */}
              <button
                className="role-card user-role"
                onClick={() => handleRoleSelect('user')}
              >
                <div className="role-icon">👨‍🎓</div>
                <h4>Student</h4>
                <p>Looking for career guidance and mentorship</p>
              </button>

              {/* Counselor Role */}
              <button
                className="role-card counselor-role"
                onClick={() => handleRoleSelect('counselor')}
              >
                <div className="role-icon">👩‍💼</div>
                <h4>Career Counselor</h4>
                <p>Provide guidance to students</p>
              </button>

              {/* Admin Role */}
              <button
                className="role-card admin-role"
                onClick={() => handleRoleSelect('admin')}
              >
                <div className="role-icon">⚙️</div>
                <h4>Administrator</h4>
                <p>Manage platform resources</p>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Registration Form */}
        {step === 2 && (
          <form onSubmit={handleRegister}>
            <p className="step-title">
              Registering as: <strong>{selectedRole.toUpperCase()}</strong>
            </p>

            <div className="form-group">
              <label htmlFor="displayName">Full Name</label>
              <input
                id="displayName"
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                placeholder="John Doe"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="your@email.com"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                required
                disabled={loading}
              />
              <small>Minimum 6 characters</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>

            <div className="button-group">
              <button
                type="button"
                className="back-btn"
                onClick={() => {
                  setStep(1);
                  setSelectedRole('');
                  setError('');
                }}
                disabled={loading}
              >
                Back
              </button>
              <button
                type="submit"
                className="submit-btn"
                disabled={loading}
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
    </div>
  );
};
