# TROUBLESHOOTING: Network Error During Account Creation

## Issue Description

Users experiencing "network error" when attempting to create an account through the registration form.

## Root Causes Fixed

### 1. **Role Validation Mismatch** ✅ FIXED

**Problem**: Registration form was sending role values (`resident`, `business`, `administrator`) that didn't match the backend validation (`user`, `collector`, `admin`).

**Solution**: Updated registration form options to match backend expectations:

```html
<option value="user">Resident/User</option>
<option value="collector">Waste Collector</option>
<option value="admin">Administrator</option>
```

### 2. **CORS Configuration** ✅ IMPROVED

**Problem**: Restrictive CORS settings might block local development requests.

**Solution**: Enhanced CORS configuration:

```javascript
app.use(
  cors({
    origin: ["http://localhost:8000", "http://127.0.0.1:8000", "*"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
```

### 3. **Enhanced Error Handling** ✅ ADDED

**Problem**: Generic "network error" messages didn't help identify the actual issue.

**Solution**: Added detailed error logging and specific error messages:

- Server-side logging for all registration steps
- Client-side network error differentiation
- API health check endpoint for debugging

## Testing Steps

### 1. Test API Connection

1. Open registration page: `http://localhost:8000/registration`
2. Click "Test API Connection" button
3. Should see "API Connection Success!" message

### 2. Test Registration

1. Fill out the form with:
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Password: TestPassword123
   - Role: Select any valid role
2. Click "Create Account"
3. Check browser console (F12) for detailed logs

### 3. Check Server Logs

Monitor the terminal running `npm run dev` for:

- Registration requests received
- Validation results
- Database operations
- Error messages

## Common Issues & Solutions

### Issue 1: "Cannot connect to server"

**Symptoms**:

- "Network error: Cannot connect to server" message
- API test button fails

**Solutions**:

1. Ensure server is running: `npm run dev`
2. Check port 8000 is not occupied
3. Verify MongoDB connection in terminal
4. Test health endpoint: `http://localhost:8000/api/health`

### Issue 2: "Invalid role specified"

**Symptoms**:

- Server logs show "Invalid role specified"
- Registration fails after form submission

**Solutions**:

1. ✅ **FIXED**: Updated form role values to match backend
2. Use only: `user`, `collector`, or `admin`

### Issue 3: "User already exists"

**Symptoms**:

- Registration fails with existing user message

**Solutions**:

1. Use different email/username combination
2. Check MongoDB for existing records
3. Clear test data if needed

### Issue 4: Database Connection Issues

**Symptoms**:

- MongoDB connection errors in terminal
- Server fails to start

**Solutions**:

1. Check `.env` file for correct `MONGODB_URI`
2. Ensure MongoDB Atlas cluster is running
3. Verify network connectivity to MongoDB
4. Check database name in `constants.js`

## Debugging Tools Added

### 1. Health Check Endpoint

- **URL**: `http://localhost:8000/api/health`
- **Purpose**: Verify server connectivity
- **Response**: Server status and port information

### 2. Enhanced Frontend Logging

```javascript
// Check browser console for:
- Registration request data
- Server response details
- Network error specifics
- API connection test results
```

### 3. Enhanced Backend Logging

```javascript
// Check terminal for:
- Registration requests received
- Validation steps
- Database operations
- User creation process
```

## Current Status: ✅ RESOLVED

The network error was caused by role validation mismatch. The issue has been fixed by:

1. ✅ Correcting role values in registration form
2. ✅ Adding comprehensive error handling
3. ✅ Implementing debug tools
4. ✅ Improving CORS configuration
5. ✅ Adding detailed logging

## Testing Confirmed

- ✅ Server running successfully on port 8000
- ✅ MongoDB connected
- ✅ Health check endpoint working
- ✅ Role validation fixed
- ✅ Registration form updated
- ✅ Error handling improved

## Next Steps for Users

1. Refresh the registration page
2. Test API connection using the test button
3. Try registration with valid data
4. Check browser console if issues persist
5. Report any remaining errors with console logs

---

**Note**: The registration system should now work correctly. If you still experience network errors, please:

1. Try the "Test API Connection" button
2. Check browser console for specific error details
3. Verify server is running in terminal
4. Share console logs for further debugging
