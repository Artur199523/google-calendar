# Calendar Sync Backend

Node.js + TypeScript + Express + MongoDB backend for two-way Google Calendar synchronization.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. Generate encryption key:
```bash
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Run development server:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

## Environment Variables

Required variables in `.env`:
- `MONGO_URI` - MongoDB connection string
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GOOGLE_REDIRECT_URI` - OAuth redirect URI
- `WEBHOOK_URL` - HTTPS URL for webhooks (use ngrok for dev)
- `JWT_SECRET` - Secret for JWT tokens
- `ENCRYPTION_KEY` - 32-character hex key for token encryption

## API Docs

See main [README.md](../README.md) for API endpoint documentation.

## Project Structure

```
src/
├── config/         # Database & Google API setup
├── models/         # Mongoose schemas
├── services/       # Business logic
├── controllers/    # Route handlers
├── routes/         # API routes
├── middleware/     # Auth & error handling
├── utils/          # Helper functions
└── server.ts       # Main entry point
```

## Scripts

- `npm run dev` - Development with hot reload
- `npm run build` - Compile TypeScript
- `npm start` - Run production build
- `npm run lint` - Run ESLint
