/**
 * Main App Component with Routing
 * 
 * Sets up all routes and authentication flow
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute, RoleBasedRoute, PublicRoute } from './components/ProtectedRoutes';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { UserDashboard } from './pages/UserDashboard';
import { CounselorDashboard } from './pages/CounselorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

// Styles
import './styles/Auth.css';
import './styles/Dashboard.css';

function App() {
  useEffect(() => {
    console.log('🚀 App mounted');
    console.log('Firebase API Key:', process.env.REACT_APP_FIREBASE_API_KEY?.substring(0, 10) + '...');
    console.log('Firebase Project ID:', process.env.REACT_APP_FIREBASE_PROJECT_ID);
  }, []);

  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* PUBLIC ROUTES - Only accessible when not logged in */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* PRIVATE ROUTES - Require authentication */}

          {/* USER DASHBOARD - Only accessible by users/students */}
          <Route
            path="/dashboard/user"
            element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['user']}>
                  <UserDashboard />
                </RoleBasedRoute>
              </PrivateRoute>
            }
          />

          {/* COUNSELOR DASHBOARD - Only accessible by counselors */}
          <Route
            path="/dashboard/counselor"
            element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['counselor']}>
                  <CounselorDashboard />
                </RoleBasedRoute>
              </PrivateRoute>
            }
          />

          {/* ADMIN DASHBOARD - Only accessible by admins */}
          <Route
            path="/dashboard/admin"
            element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleBasedRoute>
              </PrivateRoute>
            }
          />

          {/* ROOT ROUTE - Redirects based on login status */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* CATCH-ALL - 404 Page */}
          <Route
            path="*"
            element={
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <h2>404 - Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
              </div>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
