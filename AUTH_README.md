# GARBIGO - Smart Waste Management System

## Authentication System Setup

### Overview

The GARBIGO platform now includes a complete authentication system with user registration, login, and role-based access control.

### Features Implemented

#### 1. User Registration

- **URL**: `http://localhost:8000/registration`
- **Features**:
  - Form validation with real-time feedback
  - Password strength indicator
  - Role selection (User, Collector, Admin)
  - Automatic username generation from first/last name
  - Email validation
  - Password confirmation
  - Connected to MongoDB database

#### 2. User Login

- **URL**: `http://localhost:8000/login`
- **Features**:
  - Login with email or username
  - Role-based authentication
  - JWT token generation
  - Secure cookie storage
  - Role-based redirection after login
  - Password visibility toggle

#### 3. Dashboard

- **URL**: `http://localhost:8000/dashboard`
- **Features**:
  - Protected route (requires authentication)
  - User-specific welcome message
  - Quick access to all platform features
  - Statistics display
  - Secure logout functionality

### Database Schema

#### User Model

```javascript
{
  username: String (unique, required, 3+ chars)
  email: String (unique, required, valid email)
  password: String (required, 8+ chars, hashed)
  role: String (enum: ["user", "collector", "admin"], default: "user")
  profilePicture: String (URL, optional)
  coverImage: String (URL, optional)
  isActive: Boolean (default: true)
  refreshToken: String (for JWT refresh)
  createdAt: Date
  updatedAt: Date
}
```

### API Endpoints

#### Authentication Routes

- `POST /api/v1/users/register` - User registration
- `POST /api/v1/users/login` - User login
- `POST /api/v1/users/logout` - User logout (protected)

### Security Features

- Password hashing with bcrypt
- JWT access and refresh tokens
- HTTP-only secure cookies
- Role-based access control
- Input validation and sanitization
- Error handling middleware

### How to Test

#### 1. Start the Server

```bash
npm run dev
```

#### 2. Register a New User

1. Navigate to `http://localhost:8000/registration`
2. Fill in the registration form:
   - First Name: Your first name
   - Last Name: Your last name
   - Email: Valid email address
   - Password: At least 8 characters
   - Confirm Password: Same as password
   - Role: Select User, Collector, or Admin
3. Click "Create Account"
4. Upon success, you'll be redirected to login

#### 3. Login

1. Navigate to `http://localhost:8000/login`
2. Select your role
3. Enter email/username and password
4. Click "Sign In"
5. Upon success, you'll be redirected to the dashboard

#### 4. Access Dashboard

- After login, you'll be redirected to the dashboard
- The dashboard shows your username and provides access to all features
- You can logout using the logout button

### Environment Variables

Make sure your `.env` file contains:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
ACCESS_TOKEN_SECRET=your-secret-key
REFRESH_TOKEN_SECRET=your-refresh-secret-key
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=7d
PORT=8000
```

### File Structure

```
src/
├── controllers/
│   └── user.controller.js          # Authentication logic
├── middlewares/
│   ├── auth.middleware.js          # JWT verification
│   └── validation.middleware.js    # Input validation
├── models/
│   └── user.models.js              # User schema
├── routes/
│   └── user.routes.js              # Authentication routes
├── utils/
│   ├── ApiError.js                 # Error handling
│   ├── ApiResponse.js              # Response formatting
│   └── asyncHandler.js             # Async wrapper
├── app.js                          # Express app setup
└── index.js                        # Server entry point

public/
├── login.html                      # Login page
├── registration.html               # Registration page
├── dashboard.html                  # User dashboard
├── index.html                      # Homepage
└── styles/                         # CSS files
```

### Troubleshooting

#### Common Issues

1. **Database Connection Error**: Check MONGODB_URI in .env file
2. **JWT Token Error**: Verify ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET
3. **CORS Issues**: Ensure CORS_ORIGIN is set correctly
4. **Port Conflicts**: Change PORT in .env if 8000 is occupied

#### Testing Registration/Login

1. Use Chrome DevTools Network tab to monitor API calls
2. Check browser console for JavaScript errors
3. Check server logs for backend errors
4. Verify MongoDB connection and data persistence

### Next Steps

- Add email verification
- Implement forgot password functionality
- Add user profile management
- Implement admin dashboard
- Add collector-specific features
- Enhance security with rate limiting

---

**Note**: The authentication system is now fully functional and connected to the database. Users can register, login, and access the dashboard with role-based permissions.
