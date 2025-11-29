## Quick Reference: Firebase Authentication Implementation

### 📊 User Roles & Access

| Role | Can Access | Special Features |
|------|-----------|------------------|
| **User (Student)** | User Dashboard | View resources, Book sessions, Track goals |
| **Counselor** | Counselor Dashboard | Manage sessions, View students, Set availability |
| **Admin** | Admin Dashboard | Manage all users, Resources, Analytics, Settings |

---

### 🔄 Authentication Flow

```
1. User arrives at app
        ↓
2. AuthProvider listens to Firebase auth state
        ↓
3. User not logged in → Show Login/Register
        ↓
4. User registers → Creates account + user document in Firestore
        ↓
5. User logs in → Firebase verifies + fetches role from Firestore
        ↓
6. AuthContext updates globally
        ↓
7. Routes check role using RoleBasedRoute
        ↓
8. User redirected to appropriate dashboard
```

---

### 🛠️ Key Functions

#### In authService.js:

```javascript
// Register new user
registerUser(email, password, role, displayName, additionalData)

// Login existing user
loginUser(email, password)

// Logout current user
logoutUser()

// Get user's role
getUserRole(uid)

// Get full profile
getUserProfile(uid)

// Update profile
updateUserProfile(uid, updateData)

// Check if admin
isAdmin(uid)
```

#### In AuthContext.js (via useAuth hook):

```javascript
const {
  user,                  // Current user object
  userRole,             // User's role
  loading,              // Is auth loading?
  error,                // Any errors
  isAuthenticated(),    // Check if logged in
  hasRole(role),        // Check specific role
  hasAnyRole([roles]),  // Check multiple roles
  getUserEmail(),       // Get email
  getUserName()         // Get name
} = useAuth();
```

---

### 🛡️ Route Protection

```javascript
// Protected - requires login
<PrivateRoute>
  <SomeComponent />
</PrivateRoute>

// Protected - requires specific role
<RoleBasedRoute allowedRoles={['admin']}>
  <AdminPanel />
</RoleBasedRoute>

// Public - only for non-logged-in users
<PublicRoute>
  <LoginPage />
</PublicRoute>
```

---

### 📦 Using in Components

```javascript
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';

export const MyComponent = () => {
  const { user, userRole, hasRole } = useAuth();

  if (hasRole('admin')) {
    return <AdminView />;
  }

  return (
    <div>
      <h1>Hello, {user.displayName}</h1>
      <p>Your role: {userRole}</p>
    </div>
  );
};
```

---

### 🗂️ Firestore Data Structure

```javascript
// users collection structure
{
  uid: "firebase_uid_here",
  email: "user@example.com",
  displayName: "John Doe",
  role: "user", // or "counselor" or "admin"
  createdAt: "2024-01-15T10:30:00Z",
  updatedAt: "2024-01-15T10:30:00Z",
  profileComplete: false,
  
  // For students
  interests: [],
  skills: [],
  careerGoals: "",
  
  // For counselors
  expertise: [],
  bio: "",
  availability: "available",
  
  // For admins
  permissions: ["manage_users", "manage_resources", "view_analytics"]
}
```

---

### 🚀 Deployment Checklist

- [ ] Update firebase.js with production credentials
- [ ] Set Firestore security rules to production mode
- [ ] Enable CORS if using backend API
- [ ] Test all three roles thoroughly
- [ ] Set up Firebase email verification
- [ ] Enable password reset functionality
- [ ] Add error logging (Sentry, Firebase Crashlytics)
- [ ] Test on mobile devices
- [ ] Set up CI/CD pipeline
- [ ] Deploy to Firebase Hosting or Vercel

---

### 🔧 Common Tasks

**Add new role:**
1. Update `validRoles` array in authService.js
2. Create new Dashboard component
3. Add route in App.js with RoleBasedRoute
4. Add role-specific data fields in registerUser()

**Add user fields:**
1. Update Firestore user document structure
2. Update AuthContext to include new fields
3. Use updateUserProfile() to save changes

**Restrict admin access:**
1. Use RoleBasedRoute with `allowedRoles={['admin']}`
2. Check in Firestore rules if needed

---

### 📱 Environment Variables (.env)

If you want to use environment variables (recommended):

```
REACT_APP_FIREBASE_API_KEY=xxx
REACT_APP_FIREBASE_AUTH_DOMAIN=xxx
REACT_APP_FIREBASE_PROJECT_ID=xxx
REACT_APP_FIREBASE_STORAGE_BUCKET=xxx
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=xxx
REACT_APP_FIREBASE_APP_ID=xxx
```

Then update firebase.js:
```javascript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  // ... rest of config
};
```

---

**Version: 1.0 | Last Updated: January 2024**
