# 🔐 Authentication System Documentation

## Overview
The CSV Runner Dashboard now includes a complete JWT-based authentication system with user-specific dashboards. Each user can only see their own uploaded data.

---

## Features Implemented

### ✅ **Authentication System**
- JWT (JSON Web Token) based authentication
- Secure password hashing with bcrypt
- Token stored in localStorage
- Protected API routes
- User-specific data isolation

### ✅ **User Management**
- User registration with validation
- Secure login/logout
- User profile management
- Email uniqueness validation
- Password strength requirements (min 6 characters)

### ✅ **Pages Created**
1. **`/login`** - Login page with email/password
2. **`/register`** - Registration page with name, email, password
3. **`/dashboard`** - Protected dashboard (requires authentication)
4. **`/`** - Home page (redirects to login or dashboard)

### ✅ **API Endpoints**

#### Authentication
- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - Login user
- **GET** `/api/auth/me` - Get current user (protected)

#### Data Management (All Protected)
- **POST** `/api/upload` - Upload CSV (saves with userId)
- **GET** `/api/records` - Get user's records
- **GET** `/api/metrics` - Get user's metrics

---

## File Structure

```
csv-runner-dashboard/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts       # Login endpoint
│   │   │   ├── register/route.ts    # Registration endpoint
│   │   │   └── me/route.ts          # Get current user
│   │   ├── upload/route.ts          # Upload CSV (protected)
│   │   ├── records/route.ts         # Get records (protected)
│   │   └── metrics/route.ts         # Get metrics (protected)
│   ├── login/page.tsx               # Login UI
│   ├── register/page.tsx            # Registration UI
│   ├── dashboard/page.tsx           # Protected dashboard
│   ├── layout.tsx                   # Root layout with AuthProvider
│   └── page.tsx                     # Home (redirect)
├── components/
│   ├── Dashboard.tsx                # Dashboard component (updated)
│   └── CSVUpload.tsx                # CSV upload (updated)
├── contexts/
│   └── AuthContext.tsx              # Authentication context
├── lib/
│   ├── auth.ts                      # JWT utilities
│   ├── auth-middleware.ts           # Auth middleware
│   └── db-users.ts                  # User database operations
├── models/
│   └── RunRecord.ts                 # Updated with userId field
└── data/
    └── users.json                   # User data storage (created automatically)
```

---

## How It Works

### 1. **User Registration Flow**
```
User fills form → POST /api/auth/register
                → Validate input
                → Hash password
                → Create user in users.json
                → Generate JWT token
                → Return token + user data
                → Save token to localStorage
                → Redirect to /dashboard
```

### 2. **Login Flow**
```
User enters credentials → POST /api/auth/login
                        → Find user by email
                        → Verify password
                        → Generate JWT token
                        → Return token + user data
                        → Save token to localStorage
                        → Redirect to /dashboard
```

### 3. **Protected Routes Flow**
```
User accesses /dashboard → Check localStorage for token
                         → If no token → Redirect to /login
                         → If token exists → Verify with GET /api/auth/me
                         → If valid → Show dashboard
                         → If invalid → Clear token, redirect to /login
```

### 4. **Data Isolation**
```
User uploads CSV → POST /api/upload (with Authorization header)
                → Verify JWT token
                → Extract userId from token
                → Save records with userId
                → Only return this user's data

User fetches data → GET /api/records (with Authorization header)
                  → Verify JWT token
                  → Extract userId from token
                  → Filter records by userId
                  → Return only this user's data
```

---

## Usage Guide

### **First Time Setup**

1. **Set Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set a secure JWT secret:
   ```env
   JWT_SECRET=your-random-secret-key-here
   MONGODB_URI=mongodb://localhost:27017/runner-dashboard
   ```

2. **Install Dependencies** (already done)
   ```bash
   npm install jsonwebtoken bcryptjs @types/jsonwebtoken @types/bcryptjs
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

### **Creating Your First User**

1. Navigate to `http://localhost:3000`
2. You'll be redirected to `/login`
3. Click **"Sign up"** link
4. Fill in the registration form:
   - Full Name
   - Email
   - Password (min 6 characters)
   - Confirm Password
5. Click **"Create Account"**
6. You'll be logged in automatically and redirected to `/dashboard`

### **Logging In**

1. Go to `http://localhost:3000/login`
2. Enter your email and password
3. Click **"Sign In"**
4. You'll be redirected to your dashboard

### **Using the Dashboard**

Once logged in:
- Upload your CSV files (they'll be associated with your user account)
- View your running data and analytics
- Your data is completely isolated from other users
- Click **"Logout"** button (top right) to sign out

---

## Security Features

### ✅ **Password Security**
- Passwords are hashed using bcrypt (salt rounds: 10)
- Never stored in plain text
- Minimum 6 characters required

### ✅ **Token Security**
- JWT tokens expire after 7 days
- Tokens contain userId and email (no sensitive data)
- Tokens are validated on every protected route
- Stored in localStorage (client-side)

### ✅ **API Protection**
- All data routes require authentication
- Invalid tokens return 401 Unauthorized
- Users can only access their own data

### ✅ **Data Isolation**
- Each RunRecord has a `userId` field
- Database queries filter by userId
- No way to access other users' data

---

## Authentication Context API

The `AuthContext` provides these methods and properties:

```typescript
interface AuthContextType {
  user: User | null;              // Current logged-in user
  token: string | null;           // JWT token
  login: (email, password) => Promise<void>;
  register: (email, password, name) => Promise<void>;
  logout: () => void;
  isLoading: boolean;            // True during initial load
}
```

### **Using in Components**

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, logout } = useAuth();
  
  return (
    <div>
      <p>Welcome, {user?.name}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

---

## Testing the Authentication

### **Test User Registration**
```bash
# Via curl
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### **Test Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### **Test Protected Route**
```bash
# Replace YOUR_TOKEN with token from login response
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Database Structure

### **users.json**
```json
[
  {
    "id": "user_1234567890_abc123",
    "email": "user@example.com",
    "password": "$2a$10$hashed_password_here",
    "name": "John Doe",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
]
```

### **MongoDB RunRecord Schema**
```typescript
{
  userId: String,      // NEW: Links to user
  date: Date,
  person: String,
  miles: Number,
  createdAt: Date
}
```

---

## Common Issues & Solutions

### **Issue: "Unauthorized" when accessing dashboard**
**Solution:** Token expired or invalid. Logout and login again.

### **Issue: "User already exists"**
**Solution:** Email already registered. Use login instead or different email.

### **Issue: Can't see uploaded data**
**Solution:** Make sure you're logged in. Data is user-specific.

### **Issue: Token not being sent to API**
**Solution:** Check that token exists in localStorage: `localStorage.getItem('token')`

---

## Next Steps & Enhancements

### **Recommended Additions:**

1. **Email Verification**
   - Send verification email on registration
   - Confirm email before allowing login

2. **Password Reset**
   - Forgot password functionality
   - Email-based password reset

3. **Refresh Tokens**
   - Implement refresh token mechanism
   - Auto-refresh expired tokens

4. **OAuth Integration**
   - Google Sign-In
   - GitHub Sign-In

5. **Session Management**
   - Track active sessions
   - Force logout from all devices

6. **Two-Factor Authentication**
   - TOTP (Time-based One-Time Password)
   - SMS verification

7. **User Profiles**
   - Edit name, email
   - Profile pictures
   - Preferences

8. **Admin Panel**
   - Manage users
   - View system statistics
   - User moderation

---

## Security Best Practices

### **In Production:**

1. **Use HTTPS** - Always serve over SSL/TLS
2. **Strong JWT Secret** - Use a long, random string
3. **Environment Variables** - Never commit `.env` file
4. **Token Expiration** - Adjust based on security needs
5. **Rate Limiting** - Prevent brute force attacks
6. **CORS Configuration** - Restrict allowed origins
7. **Input Validation** - Sanitize all user input
8. **SQL Injection Protection** - Use parameterized queries (MongoDB safer by default)
9. **XSS Protection** - Escape output, use CSP headers
10. **Cookie Security** - Consider using httpOnly cookies instead of localStorage

---

## API Response Examples

### **Successful Login**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_1234567890_abc123",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### **Failed Login**
```json
{
  "error": "Invalid credentials"
}
```

### **Successful Registration**
```json
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_1234567890_abc123",
    "email": "newuser@example.com",
    "name": "New User",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

## Summary

You now have a fully functional authentication system with:
- ✅ User registration and login
- ✅ JWT-based authentication
- ✅ Protected API routes
- ✅ User-specific dashboards
- ✅ Data isolation per user
- ✅ Beautiful login/register UI
- ✅ Automatic redirects
- ✅ Secure password hashing
- ✅ Token validation

Each user has their own private space to upload and analyze their running data! 🏃‍♂️🎉
