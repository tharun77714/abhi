# Career Guidance Platform - Firebase Authentication Setup

## 🎯 Project Overview

This is a complete web application with **role-based authentication** for:
- **Students (Users)** - Access career resources and counseling
- **Career Counselors** - Provide guidance to students
- **Administrators** - Manage platform resources

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Firebase Setup](#firebase-setup)
3. [Installation](#installation)
4. [Project Structure](#project-structure)
5. [How Authentication Works](#how-authentication-works)
6. [API Integration](#api-integration)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

Before starting, ensure you have:
- Node.js (v14 or higher) - [Download](https://nodejs.org/)
- npm (comes with Node.js)
- Firebase account - [Create free account](https://firebase.google.com/)
- Basic knowledge of React and JavaScript
- A code editor (VS Code recommended)

---

## 🔥 Firebase Setup - Step by Step

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"** or **"Add project"**
3. Enter project name: `career-guidance-platform`
4. Accept the terms and click **Continue**
5. Disable Google Analytics (optional) and click **Create project**
6. Wait for project creation to complete

### Step 2: Enable Firebase Authentication

1. In Firebase Console, go to **Authentication** (left sidebar)
2. Click **Get Started** or **Create sign-in method**
3. Select **Email/Password** provider
4. Enable **Email/Password** option
5. Click **Save**

### Step 3: Create Firestore Database

1. Go to **Firestore Database** (left sidebar)
2. Click **Create database**
3. Choose **Start in test mode** (change to production rules later)
4. Select your database location (nearest to you)
5. Click **Create**

### Step 4: Get Firebase Config

1. Go to **Project Settings** (gear icon, top right)
2. Click **Your apps** section
3. Click **Create app** if you don't have one, select **Web** icon
4. Register app with name: `career-guidance-app`
5. You'll see a `firebaseConfig` object:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

6. Copy this configuration

### Step 5: Update Firebase Configuration

1. Open `src/services/firebase.js`
2. Replace the `firebaseConfig` object with your values:

```javascript
const firebaseConfig = {
  apiKey: 'YOUR_ACTUAL_API_KEY',
  authDomain: 'your-project.firebaseapp.com',
  projectId: 'your-project-id',
  storageBucket: 'your-project.appspot.com',
  messagingSenderId: 'your-messaging-sender-id',
  appId: 'your-app-id',
};
```

### Step 6: Set Firestore Security Rules

1. Go to **Firestore Database** > **Rules** tab
2. Replace with these rules:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Public collections (readable by all authenticated users)
    match /careerResources/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.isAdmin == true;
    }

    match /counselors/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.token.isAdmin == true;
    }
  }
}
```

3. Click **Publish**

---

## 📦 Installation

### Step 1: Clone or Setup Project

```bash
# Navigate to your project directory
cd c:\Users\Kotha\Desktop\abhinash

# Install dependencies
npm install
```

### Step 2: Verify Files

Check that all these files exist:
```
src/
├── services/
│   ├── firebase.js
│   └── authService.js
├── context/
│   └── AuthContext.js
├── components/
│   └── ProtectedRoutes.js
├── pages/
│   ├── Login.js
│   ├── Register.js
│   ├── UserDashboard.js
│   ├── CounselorDashboard.js
│   └── AdminDashboard.js
├── styles/
│   ├── Auth.css
│   └── Dashboard.css
├── App.js
└── index.js
public/
└── index.html
package.json
```

### Step 3: Start the Application

```bash
npm start
```

Your app will open at `http://localhost:3000`

---

## 📁 Project Structure

```
career-guidance-platform/
│
├── public/
│   └── index.html              # HTML entry point
│
├── src/
│   ├── services/
│   │   ├── firebase.js         # Firebase SDK initialization
│   │   └── authService.js      # Authentication functions
│   │
│   ├── context/
│   │   └── AuthContext.js      # Global auth state (Provider & Hook)
│   │
│   ├── components/
│   │   └── ProtectedRoutes.js  # Route protection components
│   │
│   ├── pages/
│   │   ├── Login.js            # Login page
│   │   ├── Register.js         # Registration with role selection
│   │   ├── UserDashboard.js    # Student dashboard
│   │   ├── CounselorDashboard.js # Counselor dashboard
│   │   └── AdminDashboard.js   # Admin dashboard
│   │
│   ├── styles/
│   │   ├── Auth.css            # Login/Register styling
│   │   └── Dashboard.css       # Dashboard styling
│   │
│   ├── App.js                  # Main app with routing
│   └── index.js                # React entry point
│
└── package.json                # Project dependencies
```

---

## 🔐 How Authentication Works

### Authentication Flow Diagram

```
┌─────────────────────────────────────────┐
│  User visits /login or /register        │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  AuthProvider checks Firebase auth      │
│  (onAuthStateChanged listener)          │
└─────────────┬───────────────────────────┘
              │
              ▼
        ┌─────────────┐
        │   Logged    │
        │   in?       │
        └────┬────┬───┘
            Yes   No
             │     │
             ▼     ▼
          Fetch   Redirect
          Role    to /login
             │
             ▼
      ┌─────────────────┐
      │  Route Check    │
      │  (Protected)    │
      └────┬────┬───┬───┘
          │    │   └──────────────► Access Denied
          │    └───────────────────► Access Denied
          ▼
    ┌──────────────────┐
    │  Role Check      │
    │  (Role-based)    │
    └────┬────┬────┬───┘
        │    │    └──────────────► Access Denied
        │    └────────────────────► User Dashboard
        ▼
    ┌─────────────┐
    │  Counselor  │
    │  Dashboard  │
    └─────────────┘
```

### Key Components

#### 1. **firebase.js** - Firebase Initialization
```javascript
// Initializes Firebase SDK
// Sets up Auth and Firestore
// Configures persistence (remembers login)
```

#### 2. **authService.js** - Authentication Functions
- `registerUser()` - Create new user with role
- `loginUser()` - Sign in existing user
- `logoutUser()` - Sign out user
- `getUserRole()` - Get user's role from Firestore
- `getUserProfile()` - Get full user data
- `updateUserProfile()` - Update user information

#### 3. **AuthContext.js** - Global State Management
```javascript
// useAuth() hook provides:
// - user: Current user object
// - userRole: User's role ('user', 'counselor', 'admin')
// - loading: Is auth still loading?
// - isAuthenticated(): Check if logged in
// - hasRole(): Check specific role
// - hasAnyRole(): Check multiple roles
```

#### 4. **ProtectedRoutes.js** - Route Protection
- `<PrivateRoute>` - Requires authentication
- `<RoleBasedRoute>` - Requires specific role
- `<PublicRoute>` - Only for non-authenticated users

#### 5. **App.js** - Routing Configuration
```javascript
// Routes:
// /login - Public (login page)
// /register - Public (registration page)
// /dashboard/user - Private, User role only
// /dashboard/counselor - Private, Counselor role only
// /dashboard/admin - Private, Admin role only
```

---

## 🧪 Testing

### Test Account Creation

1. **Register as Student:**
   - Go to http://localhost:3000/register
   - Select "Student" role
   - Fill in details:
     - Name: John Student
     - Email: student@example.com
     - Password: password123

2. **Register as Counselor:**
   - Repeat with role "Career Counselor"
   - Email: counselor@example.com

3. **Register as Admin:**
   - Repeat with role "Administrator"
   - Email: admin@example.com

### Test Login & Navigation

1. **Login as Student:**
   - Email: student@example.com
   - Password: password123
   - Should redirect to `/dashboard/user`

2. **Login as Counselor:**
   - Email: counselor@example.com
   - Password: password123
   - Should redirect to `/dashboard/counselor`

3. **Login as Admin:**
   - Email: admin@example.com
   - Password: password123
   - Should redirect to `/dashboard/admin`

### Test Access Control

1. **Try accessing counselor dashboard as student:**
   - URL: http://localhost:3000/dashboard/counselor
   - Should show "Access Denied" message

2. **Logout and verify:**
   - Click logout button
   - Should redirect to /login
   - Can verify in Firebase Console > Authentication

---

## 📡 API Integration

### Current Setup

The app currently stores data in **Firestore Database** with this structure:

```
users/
├── [uid]/
│   ├── uid: string
│   ├── email: string
│   ├── displayName: string
│   ├── role: 'user' | 'counselor' | 'admin'
│   ├── createdAt: timestamp
│   ├── updatedAt: timestamp
│   ├── profileComplete: boolean
│   └── [role-specific fields]
```

### Adding Custom API Endpoints

To integrate with a backend API (Node.js, Python, etc.):

1. **Create API service file:**
   ```javascript
   // src/services/api.js
   export const fetchCareerResources = async () => {
     const response = await fetch('https://your-api.com/api/resources');
     return response.json();
   };
   ```

2. **Use in components:**
   ```javascript
   useEffect(() => {
     fetchCareerResources().then(data => setResources(data));
   }, []);
   ```

---

## 🚀 Next Steps

### To Expand This Application:

1. **Add User Profile Pages**
   - Edit profile information
   - Upload profile pictures
   - Set preferences

2. **Implement Counseling Sessions**
   - Create session booking system
   - Video call integration (Zoom, Jitsi)
   - Session history

3. **Add Career Resources**
   - Create resource management for admins
   - Career path recommendations
   - Skill assessments

4. **User Management (Admin)**
   - View all users
   - Assign counselors
   - Track engagement metrics

5. **Notifications**
   - Email notifications (Firebase Functions)
   - In-app notifications
   - Reminders for sessions

6. **Analytics**
   - User engagement tracking
   - Session statistics
   - Platform usage analytics

---

## ❌ Troubleshooting

### Issue: "Firebase config not found"
**Solution:** Make sure `firebase.js` has your actual Firebase credentials.

### Issue: "User profile not found"
**Solution:** Check that Firestore database exists and has proper rules.

### Issue: "Access Denied on dashboard"
**Solution:** Verify user role in Firebase Console > Firestore > users collection.

### Issue: Page reloads stuck on loading
**Solution:** Check browser console for errors. Ensure Firebase SDK is properly initialized.

### Issue: Can't register or login
**Solution:**
1. Check Firebase Authentication is enabled
2. Verify email/password rules allow user registration
3. Check password is at least 6 characters

### Check Firebase Console

1. Go to Firebase Console
2. Check **Authentication** tab:
   - Should see your registered users
   - Verify their email and creation date

3. Check **Firestore** tab:
   - Navigate to `users` collection
   - See all user documents
   - Verify role field is set correctly

---

## 📚 Resources

- [Firebase Docs](https://firebase.google.com/docs)
- [React Router Docs](https://reactrouter.com/)
- [React Context API](https://react.dev/reference/react/useContext)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/start)

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Firebase Console logs
3. Check browser console (F12 > Console tab)
4. Review the code comments for explanations

---

**Happy coding! 🚀**
