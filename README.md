# Culina — Shared Meal Planner

This repository contains a starter full-stack app for "Culina": an AI-powered collaborative meal planner.

Structure:
- client/ — React app (Tailwind, framer-motion, react-beautiful-dnd)
- server/ — Express API route for AI recipe generation
- docs/ — Firestore data model and assumptions

## Quick Start

**Note:** If `npm install` fails with network timeouts, you need stable internet connectivity. Try:
- Check your network connection
- Use a different network or mobile hotspot
- Clear npm cache: `npm cache clean --force`
- Try again: `npm install --fetch-timeout=120000`

### 1. Environment Setup

**Client** (Firebase + Vite):
```bash
cd client
cp .env.example .env.local
# Edit .env.local and add your Firebase config (VITE_FIREBASE_*)
```

**Server** (API + MongoDB):
```bash
cd server
cp .env.example .env
# Edit .env and add:
# - GEMINI_API_KEY (optional - uses mock if empty)
# - MONGODB_URI (optional - e.g., mongodb://localhost:27017/culina)
```

### 2. Install Dependencies

```bash
# Client
cd client
npm install

# Server
cd ../server
npm install
```

### 3. Run the App

**Start server:**
```bash
cd server
npm start
# Server runs on http://localhost:4000
```

**Start client (in another terminal):**
```bash
cd client
npm run dev
# Client runs on http://localhost:5173
# API calls to /api/* are proxied to server
```

### 4. View Static Preview (No Install Required)

If you can't install dependencies, open this in your browser:
```
file:///home/navgurukul/react/client/static-preview.html
```

## Features Implemented

- ✅ Firestore data models (households, users, recipes)
- ✅ React components with drag-and-drop meal planning
- ✅ Smart pantry with expiration warnings
- ✅ AI recipe generation (Gemini API)
- ✅ Transaction-based Firestore updates
- ✅ Animated undo toasts with optimistic UI
- ✅ MongoDB connection support (optional)

Note: Replace the Firebase config values and the GEMINI_API_KEY before calling the AI route.
