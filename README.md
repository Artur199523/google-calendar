# Calendar Sync - Two-Way Google Calendar Synchronization

A production-ready, full-stack application that enables **bidirectional synchronization** between a custom MongoDB-based calendar and Google Calendar using OAuth2, webhooks, and delta sync.

## 🌟 Features

- ✅ **Two-Way Sync**: Changes made in either the app or Google Calendar automatically sync
- � **Workspace Cockpit**: Integrated Google Meet environment with live session timers and attendee management
- �🔄 **Real-Time Updates**: Google Calendar webhook notifications trigger instant syncs
- 🚀 **Delta Sync**: Efficient incremental sync using Google's `syncToken` API
- 🔒 **Secure OAuth2**: Industry-standard Google OAuth2 authentication with smart permission recovery
- 🛡️ **Loop Prevention**: Intelligent metadata tracking prevents infinite sync loops
- � **Gallery Grid**: Modern, card-based event view with responsive wrapping and status accents
- ➕ **Smart Creation**: Modal-based event creation with synchronized Google Meet link generation
- 🔁 **Recurring Events**: Support for recurrence rules (RRULE)
- 🌍 **Timezone Support**: Proper timezone handling using custom timezone utilities
- 👥 **Attendee Management**: Real-time status tracking for invited attendees
- 🔐 **Token Encryption**: OAuth tokens encrypted at rest via AES-256-GCM
- 🎨 **Tailwind UI**: High-end, responsive design powered by Tailwind CSS v3

## 🏗️ Architecture

### Tech Stack

**Backend:**
- Node.js + TypeScript
- Express.js
- MongoDB (Mongoose ODM)
- Google Calendar API (googleapis)
- JWT Authentication
- OAuth2

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS v3 (Utility-first styling)
- Vite (Fast build tool)
- Axios (Secure HTTP client)
- date-fns (Date logic)
- react-datepicker

## 📁 Project Structure

```
Calendar/
├── backend/
│   ├── src/
│   │   ├── config/         # Database & Google API configuration
│   │   ├── models/         # MongoDB models (User, Event, SyncToken)
│   │   ├── services/       # Business logic (auth, sync, webhook, event)
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth & error handling
│   │   ├── utils/          # Encryption, timezone, helpers
│   │   └── server.ts       # Main server file
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/     # React components
    │   ├── services/       # API client
    │   ├── types/          # TypeScript types
    │   ├── App.tsx
    │   └── index.tsx
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** (local or Atlas)
- **Google Cloud Project** with Calendar API enabled
- **ngrok** (for development webhooks)

### 1. Google Calendar API Setup

Follow the detailed guide in [`google_setup_guide.md`](google_setup_guide.md) to:
1. Create a Google Cloud project
2. Enable Google Calendar API
3. Create OAuth2 credentials
4. Configure redirect URIs

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env and add your credentials:
# - MONGO_URI
# - GOOGLE_CLIENT_ID
# - GOOGLE_CLIENT_SECRET
# - GOOGLE_REDIRECT_URI
# - JWT_SECRET
# - ENCRYPTION_KEY
# - WEBHOOK_URL (use ngrok for dev)
```

**Generate encryption key:**
```bash
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

**Start ngrok (for webhooks in development):**
```bash
ngrok http 5000
# Copy the HTTPS URL and add to .env as WEBHOOK_URL
```

**Run the backend:**
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

### 4. First Run

1. Open `http://localhost:3000` in your browser
2. Click **"Sign in with Google"**
3. Authorize the application
4. You'll be redirected to the **Workspace Cockpit** dashboard
5. Your Google Calendar events will sync and appear in a **Gallery Grid**
6. Use the **Grant Access** button if you missed checking "Calendar" permissions in Google

## 📡 API Endpoints

### Authentication
- `GET /auth/google` - Initiate OAuth flow
- `GET /auth/google/callback` - OAuth callback
- `POST /auth/logout` - Logout and revoke tokens

### Events
All event endpoints require `Authorization: Bearer <token>` header

- `POST /api/events` - Create event
- `GET /api/events` - Get all events (supports filters)
- `GET /api/events/:id` - Get single event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Webhooks
- `POST /webhooks/google` - Receive Google Calendar notifications

## 🔄 How Sync Works

### Initial Sync
When a user first authenticates:
1. Backend exchanges OAuth code for tokens
2. Performs full sync of all Google Calendar events
3. Stores `syncToken` for future delta syncs
4. Subscribes to webhook notifications

### Delta Sync
When changes occur in Google Calendar:
1. Google sends webhook notification
2. Backend requests changes since last `syncToken`
3. Only changed events are fetched and processed
4. New `syncToken` is stored

### Local Changes
When events are created/updated locally:
1. Event is saved to MongoDB with `lastModifiedBy: 'local'`
2. Change is pushed to Google Calendar
3. Google event ID is stored in MongoDB

### Loop Prevention
- Each event tracks `lastModifiedBy` (`local` or `google`)
- Before syncing to Google, check if `lastModifiedBy === 'local'`
- Webhook changes skip recently modified local events (5s cooldown)

## 🛠️ Development

### Backend Scripts
```bash
npm run dev       # Development with hot reload
npm run build     # Compile TypeScript
npm start         # Production server
npm run lint      # Run ESLint
```

### Frontend Scripts
```bash
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

## 🔐 Security

- ✅ OAuth tokens encrypted with AES-256-CBC
- ✅ JWT authentication for frontend-backend communication
- ✅ Helmet.js for security headers
- ✅ Rate limiting on API endpoints
- ✅ CORS configured for frontend origin
- ✅ Environment variables for secrets

## 🌐 Production Deployment

### Backend
1. Set up MongoDB Atlas or hosted MongoDB
2. Deploy to Heroku/AWS/Google Cloud/DigitalOcean
3. Ensure HTTPS is enabled
4. Update `WEBHOOK_URL` to production domain
5. Add production redirect URI to Google OAuth credentials

### Frontend
1. Build for production: `npm run build`
2. Deploy to Vercel/Netlify/AWS S3
3. Update `VITE_API_URL` to production backend URL
4. Update `FRONTEND_URL` in backend `.env`

## 🐛 Troubleshooting

### "Error 400: redirect_uri_mismatch"
- Ensure `GOOGLE_REDIRECT_URI` in `.env` matches OAuth credentials exactly

### Webhooks not working
- Check ngrok is running and HTTPS URL is in `.env`
- Verify `WEBHOOK_URL` is accessible from internet

### Token expired errors
- Backend automatically refreshes tokens
- Check MongoDB for valid `refreshToken`

### Sync not happening
- Check webhook subscription in MongoDB (`webhookChannelId`)
- Manually trigger sync by clicking "Refresh" button

## 📚 Resources

- [Google Calendar API Documentation](https://developers.google.com/calendar/api/guides/overview)
- [OAuth2 for Web Server Apps](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Push Notifications](https://developers.google.com/calendar/api/guides/push)
- [Sync Tokens](https://developers.google.com/calendar/api/guides/sync)

## 📄 License

MIT

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

## ✨ Author

Built with ❤️ using Node.js, TypeScript, React, and Google Calendar API
