# Architecture & System Design

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Web Browser)                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              APP.JS (Main Component)                    │    │
│  │  • Sets up React Router                                 │    │
│  │  • Wraps app with AuthProvider                          │    │
│  │  • Defines all routes                                   │    │
│  └──────────────────────┬──────────────────────────────────┘    │
│                         │                                         │
│     ┌───────────────────┼───────────────────┐                   │
│     │                   │                   │                   │
│  ┌──▼──┐          ┌─────▼─────┐      ┌─────▼─────┐             │
│  │Login│          │  Register  │      │ Dashboards│             │
│  │Page │          │    Page    │      │ (3 roles) │             │
│  └─────┘          └────────────┘      └───────────┘             │
│     │                   │                   │                   │
│     └───────────────────┼───────────────────┘                   │
│                         │                                         │
│                  ┌──────▼────────┐                               │
│                  │  AuthContext  │                               │
│                  │  (Global      │                               │
│                  │   State)      │                               │
│                  └──────┬────────┘                               │
│                         │                                         │
│        ┌────────────────┼────────────────┐                      │
│        │                                 │                      │
│   ┌────▼──────────┐          ┌──────────▼────┐                │
│   │ AuthService   │          │  ProtectedRoute│                │
│   │ Functions     │          │  Components    │                │
│   └────┬──────────┘          └────────────────┘                │
│        │                                                         │
└────────┼─────────────────────────────────────────────────────┘   │
         │                                                          │
         │ (API Calls via Firebase SDK)                             │
         │                                                          │
┌────────▼──────────────────────────────────────────────────────┐   │
│            FIREBASE BACKEND (Google Cloud)                     │   │
├────────────────────────────────────────────────────────────────┤   │
│                                                                 │   │
│  ┌────────────────────┐         ┌─────────────────────┐       │   │
│  │ Firebase Auth      │         │ Firestore Database  │       │   │
│  │ • Email/Password   │         │ • Users Collection  │       │   │
│  │ • User Sessions    │         │ • Career Resources  │       │   │
│  │ • Auth Tokens      │         │ • Sessions          │       │   │
│  └────────────────────┘         │ • Counselors        │       │   │
│                                 └─────────────────────┘       │   │
│                                                                 │   │
└────────────────────────────────────────────────────────────────┘   │
```

---

## 🔐 Authentication & Authorization Flow

### 1. Registration Flow

```
User clicks "Register"
    │
    ▼
User selects role (Student/Counselor/Admin)
    │
    ▼
Fills in email, password, name
    │
    ▼
authService.registerUser()
    │
    ├─► Firebase Authentication
    │   • Creates user account
    │   • Generates UID
    │   ├─ Success: Returns user credentials
    │   └─ Failure: Throws error (email exists, weak password, etc.)
    │
    ├─► updateProfile() with displayName
    │
    └─► Firestore: Creates user document
        {
          uid: "abc123",
          email: "user@example.com",
          displayName: "John Student",
          role: "user",          ← KEY FIELD: Determines access level
          createdAt: "2024-01-15T10:30:00Z",
          profileComplete: false,
          interests: [],         ← Role-specific fields
          skills: []
        }
    │
    ▼
Success message + Redirect to Login
```

### 2. Login Flow

```
User enters email & password
    │
    ▼
authService.loginUser()
    │
    ├─► Firebase Authentication
    │   • Verifies credentials
    │   ├─ Success: Returns auth token
    │   └─ Failure: Throws error (invalid credentials)
    │
    └─► Fetch from Firestore: users/{uid}
        • Retrieves user document
        • Gets ROLE from user document
    │
    ▼
AuthContext updates:
├─ user = { uid, email, displayName, ... }
├─ userRole = "user" (or "counselor" or "admin")
└─ loading = false
    │
    ▼
useEffect in ProtectedRoute checks role
    │
    ├─ User logged in? ─No─► Redirect to /login
    └─ Yes
        │
        ├─ Role matches allowed roles? ─No─► Show "Access Denied"
        └─ Yes
            │
            ▼
        Show appropriate dashboard
```

### 3. Authorization (Role-Based Access)

```
User navigates to /dashboard/admin
    │
    ▼
RoleBasedRoute component
    │
    ├─ Get userRole from AuthContext
    │
    ├─ Check if userRole in allowedRoles
    │
    ├─ userRole = "user", allowedRoles = ["admin"]
    │   └─ NO MATCH ─► Show "Access Denied" page
    │
    └─ userRole = "admin", allowedRoles = ["admin"]
        └─ MATCH ─► Render AdminDashboard
```

---

## 📊 Data Model & Firestore Structure

### Users Collection

```
firestore/
└── users/
    └── {uid}/
        ├── uid: "firebase_uid"
        ├── email: "user@example.com"
        ├── displayName: "John Doe"
        ├── role: "user"  ← Determines which dashboard to show
        ├── createdAt: Timestamp
        ├── updatedAt: Timestamp
        ├── profileComplete: boolean
        │
        ├─ If role == "user"
        │  ├── interests: ["CS", "Business"]
        │  ├── skills: ["Communication", "Problem-solving"]
        │  └── careerGoals: "Become a software engineer"
        │
        ├─ If role == "counselor"
        │  ├── expertise: ["Tech", "Healthcare"]
        │  ├── bio: "10 years of career counseling"
        │  └── availability: "available"
        │
        └─ If role == "admin"
           └── permissions: ["manage_users", "manage_resources"]
```

### Additional Collections (Future)

```
firestore/
├── users/ (above)
├── careerResources/
│   └── {docId}/
│       ├── title: "Data Science Career Path"
│       ├── description: "..."
│       ├── category: "Technology"
│       └── createdBy: "{uid}"
├── sessions/
│   └── {sessionId}/
│       ├── studentId: "{uid}"
│       ├── counselorId: "{uid}"
│       ├── scheduledTime: Timestamp
│       ├── status: "scheduled|completed|cancelled"
│       └── notes: "..."
└── counselors/
    └── {uid}/
        ├── name: "Jane Smith"
        ├── expertise: ["Tech", "Healthcare"]
        ├── availability: {...}
        └── rating: 4.5
```

---

## 🔄 Component Hierarchy

```
App.js
│
├─ Router
│  │
│  ├─ Routes
│  │  │
│  │  ├─ /login → PublicRoute → Login.js
│  │  │
│  │  ├─ /register → PublicRoute → Register.js
│  │  │
│  │  ├─ /dashboard/user
│  │  │  └─ PrivateRoute
│  │  │     └─ RoleBasedRoute(allowedRoles=['user'])
│  │  │        └─ UserDashboard.js
│  │  │
│  │  ├─ /dashboard/counselor
│  │  │  └─ PrivateRoute
│  │  │     └─ RoleBasedRoute(allowedRoles=['counselor'])
│  │  │        └─ CounselorDashboard.js
│  │  │
│  │  └─ /dashboard/admin
│  │     └─ PrivateRoute
│  │        └─ RoleBasedRoute(allowedRoles=['admin'])
│  │           └─ AdminDashboard.js
│  │
│  └─ AuthProvider
│     │
│     ├─ Listens to onAuthStateChanged
│     ├─ Fetches user role from Firestore
│     └─ Provides useAuth hook to all components
```

---

## 🔗 Data Flow Diagram

### Registration Example

```
User Form Input
  ├─ email: "john@example.com"
  ├─ password: "password123"
  ├─ role: "user"
  └─ displayName: "John Student"
        │
        ▼
  registerUser() in authService.js
        │
        ├─► createUserWithEmailAndPassword(auth, email, password)
        │   └─► Firebase Auth Server
        │       └─► Stores hashed password
        │           Returns: { uid: "abc123", email, ... }
        │
        ├─► updateProfile(user, { displayName })
        │   └─► Sets display name in Firebase Auth
        │
        ├─► setDoc(doc(db, 'users', uid), userData)
        │   └─► Firestore Database
        │       └─► Creates document at: /users/abc123
        │           {
        │             uid: "abc123",
        │             email: "john@example.com",
        │             displayName: "John Student",
        │             role: "user",
        │             createdAt: "2024-01-15T...",
        │             interests: [],
        │             skills: [],
        │             careerGoals: ""
        │           }
        │
        └─► Returns userData to React
                │
                ▼
          Show success message
                │
                ▼
          Navigate to /login
```

### Login Example

```
User Form Input
  ├─ email: "john@example.com"
  └─ password: "password123"
        │
        ▼
  loginUser() in authService.js
        │
        ├─► signInWithEmailAndPassword(auth, email, password)
        │   └─► Firebase Auth Server
        │       └─► Verifies password hash
        │           Returns: { uid: "abc123", email, ... }
        │
        ├─► getDoc(doc(db, 'users', uid))
        │   └─► Firestore Database
        │       └─► Retrieves: {
        │           uid: "abc123",
        │           role: "user",  ← KEY DATA
        │           displayName: "John Student",
        │           ...
        │         }
        │
        └─► Returns userData to React
                │
                ├─ AuthContext.setUser(userData)
                ├─ AuthContext.setUserRole("user")
                └─ AuthContext.setLoading(false)
                        │
                        ▼
                  onAuthStateChanged hook triggered
                        │
                        ▼
                  ProtectedRoute checks:
                  ├─ Is user logged in? YES
                  └─ Is user role in allowedRoles? YES
                        │
                        ▼
                  Render UserDashboard
```

---

## 🛡️ Security Layers

### 1. Firebase Authentication
- Passwords hashed and stored securely
- Email verification available
- Password reset functionality
- Two-factor authentication (optional)

### 2. Firestore Security Rules
```javascript
// Each user can only read/write their own document
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;
}

// Only admins can modify resources
match /careerResources/{document=**} {
  allow write: if request.auth.token.isAdmin == true;
}
```

### 3. Frontend Role Checking
- RoleBasedRoute prevents UI from showing restricted pages
- useAuth hook allows checking role in components

### 4. Backend Rules
- Firestore rules enforce role-based access
- No direct database access without authentication

---

## 🚀 Deployment Architecture

```
Local Development
├─ React App (localhost:3000)
├─ Firebase Emulator (localhost:8080)
└─ Firebase Credentials (.env file)

Production
├─ React App (Vercel/Firebase Hosting)
├─ Firebase Project (Google Cloud)
└─ Firebase Credentials (.env in Vercel/Firebase)
```

---

## 📱 Component Communication

### State Management Flow

```
App.js
  │
  └─► AuthProvider
      │
      ├─► onAuthStateChanged (Firebase listener)
      │   └─► Updates: user, userRole, loading
      │
      └─► useAuth Hook
          └─► Provides to all components:
              ├─ user
              ├─ userRole
              ├─ loading
              ├─ isAuthenticated()
              ├─ hasRole()
              └─ hasAnyRole()

Any Component
  │
  └─► const { user, userRole } = useAuth()
      └─► Can access global auth state
```

### Function Call Flow

```
Login.js (Component)
  │
  └─► loginUser(email, password) from authService.js
      │
      ├─► signInWithEmailAndPassword (Firebase SDK)
      │   └─► Firebase Authentication Server
      │
      ├─► getDoc() (Firestore)
      │   └─► Firestore Database
      │
      └─► Return userData
            │
            └─► AuthContext updates
                  │
                  └─► All components using useAuth() re-render
                      with new user data
```

---

## 🔄 Session Management

```
User Logs In
  │
  ├─► Firebase Auth creates session token
  │   └─► Stored in browser's local storage
  │
  ├─► AuthContext stores user in state
  │
  └─► User navigates site
      ├─ Closes browser
      │ └─ Session token persists in localStorage
      │
      └─ Reopens browser
        └─ onAuthStateChanged checks localStorage
           └─ User automatically logged in!

User Logs Out
  │
  ├─► logoutUser() from authService.js
  │   └─► signOut(auth)
  │       ├─► Firebase removes session
  │       └─► Clears localStorage
  │
  └─► AuthContext clears user data
      └─► Redirects to /login
```

---

## 📈 Scalability Considerations

### Current Limits
- Firestore: 50,000 documents free tier
- Authentication: Unlimited users
- Storage: 5 GB free

### Future Optimizations
- Add pagination for large user lists
- Implement caching strategies
- Add real-time listeners for active sessions
- Use Cloud Functions for complex operations

---

This architecture ensures:
✅ Secure authentication and authorization
✅ Role-based access control
✅ Scalable data management
✅ Good performance and user experience
✅ Easy to maintain and extend
