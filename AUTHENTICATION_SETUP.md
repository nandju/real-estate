# Authentication Setup Guide

## Environment Variables Required

Create a `.env.local` file in the root directory with the following variables:

```env
# NextAuth Configuration
NEXTAUTH_SECRET=your-super-secret-key-here-minimum-32-characters
NEXTAUTH_URL=http://localhost:3000

# MongoDB Connection (already configured)
MONGODB_URI=mongodb+srv://nlbmd17_db_user:GG44iRGQlTJBBaGp@real.kfelkwn.mongodb.net/?retryWrites=true&w=majority&appName=real
```

## Authentication System Overview

### ✅ **Already Implemented Features**

1. **NextAuth.js v5 Configuration**
   - Credentials provider for email/password authentication
   - JWT session strategy with 30-day expiration
   - Custom callbacks for user data management

2. **User Registration API** (`/api/auth/register`)
   - Password hashing with bcryptjs (12 salt rounds)
   - Email validation and uniqueness checking
   - Role-based user creation (user, agent, admin)

3. **Authentication Pages**
   - Sign In: `/auth/signin`
   - Sign Up: `/auth/signup`
   - Responsive design with Tailwind CSS

4. **Session Management**
   - SessionProvider wrapper in layout
   - Protected routes and API endpoints
   - User profile management API

### 🔧 **How to Test Authentication**

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Create a new account:**
   - Navigate to `/auth/signup`
   - Fill in name, email, password
   - Choose account type (User or Agent)

3. **Sign in:**
   - Navigate to `/auth/signin`
   - Use your registered credentials

4. **Access protected features:**
   - Dashboard: `/dashboard`
   - Add Property: `/properties/add`
   - Property Details with enquiry system

### 🛡️ **Security Features**

- **Password Security**: bcryptjs with 12 salt rounds
- **JWT Tokens**: Secure session management
- **Input Validation**: Server-side validation for all inputs
- **Protected Routes**: Authentication required for sensitive operations
- **Role-based Access**: Different permissions for users, agents, and admins

### 📋 **User Roles**

1. **User**: Can view properties and send enquiries
2. **Agent**: Can add/manage properties and respond to enquiries
3. **Admin**: Full system access (future implementation)

### 🔍 **Troubleshooting**

If authentication isn't working:

1. **Check Environment Variables:**
   - Ensure `.env.local` exists with NEXTAUTH_SECRET
   - Verify MongoDB connection string

2. **Clear Browser Data:**
   - Clear cookies and local storage
   - Try incognito/private browsing

3. **Check Console Errors:**
   - Open browser developer tools
   - Look for authentication-related errors

4. **Verify Database Connection:**
   - Check if MongoDB Atlas is accessible
   - Verify user collection exists

### 🚀 **Next Steps**

The authentication system is fully functional. You can:

1. Register new users
2. Sign in/out
3. Access protected routes
4. Manage user sessions
5. Create and manage properties
6. Send and receive enquiries

All authentication flows are working with the current NextAuth v5 configuration.
