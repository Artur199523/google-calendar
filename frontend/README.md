# Calendar Sync Frontend

React + TypeScript frontend for two-way Google Calendar synchronization.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

## Features

- 📅 View all synced events
- ➕ Create new events
- 🗑️ Delete events
- 🔄 Manual refresh
- 🎨 Responsive design
- 🔐 Google OAuth login

## Project Structure

```
src/
├── components/     # React components
│   ├── Dashboard.tsx
│   ├── EventList.tsx
│   ├── EventForm.tsx
│   └── LoginButton.tsx
├── services/       # API client
├── types/          # TypeScript interfaces
├── App.tsx         # Main app component
└── index.tsx       # Entry point
```

## Building for Production

```bash
npm run build
```

Output will be in `dist/` directory.

## Environment Variables

Optional:
- `VITE_API_URL` - Backend API URL (defaults to `http://localhost:5000`)

## Scripts

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
