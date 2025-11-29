/**
 * Authentication Context
 * 
 * Provides authentication state and methods to entire app.
 * This context wraps the app and makes user data accessible anywhere.
 * 
 * Usage:
 *   const { user, loading, userRole, logout } = useAuth();
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { getDoc, doc } from 'firebase/firestore';

// Create the auth context
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * Wraps your app to provide authentication context
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Current user object from Firebase Auth
  const [userRole, setUserRole] = useState(null); // User role: 'user', 'counselor', 'admin'
  const [loading, setLoading] = useState(true); // Loading state while checking auth
  const [error, setError] = useState(null); // Error messages

  /**
   * Listen for authentication state changes
   * This runs once when component mounts
   */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    console.log('AuthContext mounting - setting up auth listener');
    
    // Fallback timeout - set loading to false after 3 seconds if auth never responds
    const timeout = setTimeout(() => {
      console.warn('Auth listener timeout - forcing loading to false');
      if (loading) {
        setLoading(false);
      }
    }, 3000);
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(timeout);
      console.log('Auth state changed:', firebaseUser?.email || 'No user');
      
      try {
        if (firebaseUser) {
          console.log('User logged in:', firebaseUser.email);
          
          // User is logged in - fetch their profile from Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          
          try {
            const userSnapshot = await getDoc(userDocRef);
            
            if (userSnapshot.exists()) {
              const userData = userSnapshot.data();
              console.log('User data from Firestore:', userData);
              
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
                ...userData,
              });
              
              setUserRole(userData.role || 'user');
            } else {
              console.log('No user document in Firestore, using defaults');
              
              // User document doesn't exist yet - set basic user info
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
              });
              setUserRole('user'); // Default role
            }
          } catch (firestoreError) {
            console.error('Firestore error:', firestoreError);
            // Firestore error - still set the user with default role
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
            });
            setUserRole('user');
          }
          
          setError(null);
        } else {
          console.log('User logged out');
          // User is logged out
          setUser(null);
          setUserRole(null);
        }
      } catch (err) {
        console.error('Error in onAuthStateChanged:', err);
        setError(err.message);
        setUser(null);
        setUserRole(null);
      } finally {
        console.log('Setting loading to false');
        setLoading(false);
      }
    });

    // Cleanup: unsubscribe from listener when component unmounts
    return () => {
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  /**
   * Check if user has a specific role
   */
  const hasRole = (role) => {
    return userRole === role;
  };

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = (roles) => {
    return roles.includes(userRole);
  };

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = () => {
    return user !== null;
  };

  /**
   * Get current user email
   */
  const getUserEmail = () => {
    return user?.email || null;
  };

  /**
   * Get current user display name
   */
  const getUserName = () => {
    return user?.displayName || 'User';
  };

  // Context value object
  const contextValue = {
    user, // Current user object
    userRole, // User role
    loading, // Is auth state loading?
    error, // Any errors
    isAuthenticated, // Function to check if user is logged in
    hasRole, // Function to check specific role
    hasAnyRole, // Function to check multiple roles
    getUserEmail, // Get user's email
    getUserName, // Get user's display name
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom Hook: useAuth
 * Use this hook in any component to access auth context
 * 
 * Example:
 *   const { user, userRole, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
