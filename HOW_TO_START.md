# HOW TO START KARTAVYAMITHRA

## Prerequisites
- Node.js v18+ installed
- npm v9+ installed
- Git installed

---

## Step 1: Open Project in VS Code

```bash
cd C:\Users\GURUBHARGAVI\OneDrive\Desktop\KartavyaMithra
code .
```

---

## Step 2: Install Backend Dependencies

**Open Terminal 1:**
```bash
cd server
npm install
```

**Expected output:** `added 12 packages in 2s`

---

## Step 3: Install Frontend Dependencies

**Open Terminal 2:**
```bash
cd client
npm install
```

**Expected output:** `added 45 packages in 5s`

---

## Step 4: Start Backend Server

**In Terminal 1 (server folder):**
```bash
npm start
```

**Expected output:**
```
No Firebase config detected. Initializing database in LOCAL MOCK mode.
===================================================
 KartavyaMithra Backend Server running on port 5000
===================================================
```

**Verify:** Open browser → `http://localhost:5000/health`
Should show: `{"status":"healthy","databaseMode":"mock-local"}`

---

## Step 5: Start Frontend Server

**In Terminal 2 (client folder):**
```bash
npm run dev
```

**Expected output:**
```
VITE v5.x.x  ready in 2s

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## Step 6: Open Application

**Browser:** `http://localhost:5173`

You should see the KartavyaMithra homepage.

---

## Common Issues & Fixes

### Issue: "Port 5000 already in use"
**Fix:**
```bash
# Windows - Find process using port 5000
netstat -ano | findstr :5000 | findstr LISTENING

# Kill the process (replace PID with actual number)
taskkill /F /PID <PID>
```

### Issue: "npm run dev not found"
**Fix:** Make sure you're in the correct folder:
```bash
# For backend
cd server
npm start

# For frontend
cd client
npm run dev
```

### Issue: "Module not found"
**Fix:** Reinstall dependencies:
```bash
# Backend
cd server
rm -rf node_modules package-lock.json
npm install

# Frontend
cd client
rm -rf node_modules package-lock.json
npm install
```

---

## Quick Reference

| Command | Folder | Purpose |
|---------|--------|---------|
| `npm start` | `server/` | Start backend (production mode) |
| `npm run dev` | `server/` | Start backend with auto-reload |
| `npm run dev` | `client/` | Start frontend dev server |
| `npm install` | `server/` | Install backend packages |
| `npm install` | `client/` | Install frontend packages |

---

## Project URLs

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/health
- **API Base:** http://localhost:5000/api

---

## Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| volunteer@gmail.com | any | User |
| leader@kartavya.org | any | Community Leader |
| ngo@impact.org | any | NGO |

**Note:** Password is pre-hashed in db.json. Use the login API directly or register a new account.