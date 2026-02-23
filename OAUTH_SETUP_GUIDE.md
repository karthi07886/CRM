# OAuth Setup Guide for Insight360 CRM

## Quick Fix - Add Credentials to .env File

The error "invalid_client - The OAuth client was not found" means your Google OAuth credentials are not properly configured.

### Step 1: Add Credentials to server/.env

Open `insight360-enterprise-crm/server/.env` and add:

```
PORT=5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
SESSION_SECRET=mysecretkey
JWT_SECRET=your_jwt_secret
```

### Step 2: Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Go to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Application type: **Web application**
6. Add authorized JavaScript origins:
   - `http://localhost:3000`
   - `http://localhost:5000`
7. Add authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback`
8. Copy the **Client ID** and **Client Secret**
9. Paste them into your `.env` file

### Step 3: Restart Backend

```
bash
cd insight360-enterprise-crm/server
npm run dev
```

### Step 4: Test

1. Open http://localhost:3000
2. Click the Google login button
3. Complete the OAuth flow
4. Should redirect to http://localhost:3000/dashboard

---

## Current Configuration Status

### Backend (server/src/index.ts)
- ✅ CORS enabled for http://localhost:3000
- ✅ express-session enabled
- ✅ passport.initialize() and passport.session() enabled

### Passport Config (server/src/config/passport.ts)
- ✅ Google Strategy configured with callback URL: http://localhost:5000/auth/google/callback
- ✅ LinkedIn Strategy configured with callback URL: http://localhost:5000/auth/linkedin/callback

### Auth Routes (server/src/routes/auth.ts)
- ✅ GET /auth/google - Initiates Google OAuth
- ✅ GET /auth/google/callback - Handles callback, redirects to http://localhost:3000/dashboard
- ✅ GET /auth/linkedin - Initiates LinkedIn OAuth
- ✅ GET /auth/linkedin/callback - Handles callback, redirects to http://localhost:3000/dashboard

### Frontend (components/CRMLogin.tsx)
- ✅ Google button redirects to http://localhost:5000/auth/google
- ✅ LinkedIn button redirects to http://localhost:5000/auth/linkedin

---

## Troubleshooting

### Error: "invalid_client - The OAuth client was not found"

**Cause:** Google OAuth client ID is missing or incorrect in the .env file.

**Solution:**
1. Verify your .env file has valid credentials
2. Make sure there are no extra spaces or quotes
3. Restart the backend after updating .env

### Error: "redirect_uri_mismatch"

**Cause:** The redirect URI in Google Cloud Console doesn't match.

**Solution:**
In Google Cloud Console, ensure the authorized redirect URI is exactly:
```
http://localhost:5000/auth/google/callback
```

### Debug Tips

When you start the backend, you should see:
```
===========================================
OAuth Configuration Status:
Google Client ID: xxxxxxxx... (or NOT SET)
Google Client Secret exists: true/false
===========================================
✅ Google OAuth strategy configured
```

If you see "NOT SET" for Google Client ID, the credentials are not loaded properly.
