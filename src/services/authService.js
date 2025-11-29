/**
 * Authentication Service
 * 
 * Handles all authentication operations:
 * - User registration with role selection
 * - User login
 * - User logout
 * - User role management
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

/**
 * Register a new user with a specific role
 * @param {string} email - User email
 * @param {string} password - User password (min 6 characters)
 * @param {string} role - User role: 'user', 'counselor', or 'admin'
 * @param {string} displayName - User's full name
 * @param {object} additionalData - Additional profile info
 * @returns {Promise} User object with role information
 */
export const registerUser = async (
  email,
  password,
  role,
  displayName,
  additionalData = {}
) => {
  try {
    // Validate role
    const validRoles = ['user', 'counselor', 'admin'];
    if (!validRoles.includes(role)) {
      throw new Error('Invalid role. Must be user, counselor, or admin');
    }

    // Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = userCredential.user;

    // Update user profile with display name
    await updateProfile(user, {
      displayName: displayName,
    });

    // Create user document in Firestore with role and metadata
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: displayName,
      role: role, // This determines user type
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      profileComplete: false,
      ...additionalData, // Additional fields based on role
    };

    // Save user data to Firestore
    await setDoc(doc(db, 'users', user.uid), userData);

    console.log(`${role.charAt(0).toUpperCase() + role.slice(1)} registered successfully`);
    return userData;
  } catch (error) {
    console.error('Registration error:', error.message);
    throw error;
  }
};

/**
 * Login user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise} User object with role and profile data
 */
export const loginUser = async (email, password) => {
  try {
    // Sign in with Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch user role and additional data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (!userDoc.exists()) {
      throw new Error('User profile not found in database');
    }

    const userData = userDoc.data();
    console.log(`${userData.role.charAt(0).toUpperCase() + userData.role.slice(1)} logged in successfully`);

    return userData;
  } catch (error) {
    console.error('Login error:', error.message);
    throw error;
  }
};

/**
 * Logout current user
 * @returns {Promise}
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);
    console.log('User logged out successfully');
  } catch (error) {
    console.error('Logout error:', error.message);
    throw error;
  }
};

/**
 * Get current user role from Firestore
 * @param {string} uid - User ID
 * @returns {Promise} User role
 */
export const getUserRole = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data().role;
    }
    throw new Error('User not found');
  } catch (error) {
    console.error('Error fetching user role:', error.message);
    throw error;
  }
};

/**
 * Get full user profile data
 * @param {string} uid - User ID
 * @returns {Promise} User profile data
 */
export const getUserProfile = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data();
    }
    throw new Error('User profile not found');
  } catch (error) {
    console.error('Error fetching user profile:', error.message);
    throw error;
  }
};

/**
 * Update user profile
 * @param {string} uid - User ID
 * @param {object} updateData - Fields to update
 * @returns {Promise}
 */
export const updateUserProfile = async (uid, updateData) => {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updateData,
      updatedAt: new Date().toISOString(),
    });
    console.log('Profile updated successfully');
  } catch (error) {
    console.error('Error updating profile:', error.message);
    throw error;
  }
};

/**
 * Verify if user is admin
 * @param {string} uid - User ID
 * @returns {Promise} Boolean
 */
export const isAdmin = async (uid) => {
  try {
    const role = await getUserRole(uid);
    return role === 'admin';
  } catch (error) {
    return false;
  }
};
