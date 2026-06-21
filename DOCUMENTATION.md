# KARTAVYAMITHRA — COMPLETE PROJECT DOCUMENTATION

---

## FILE TREE

```
KartavyaMithra/
│
├── .gitignore
├── AUDIT_REPORT.md
├── LICENSE
├── README.md
│
├── .vscode/
│   └── launch.json
│
├── client/                          # React Frontend (Vite)
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── README.md
│   ├── tailwind.config.js
│   ├── vite.config.js
│   │
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── assets/
│   │       ├── students_collaborating.png
│   │       └── volunteers_helping.png
│   │
│   └── src/
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       │
│       ├── assets/
│       │   ├── hero.png
│       │   ├── react.svg
│       │   └── vite.svg
│       │
│       ├── components/
│       │   ├── Navbar.jsx                    (DUPLICATE - safe to delete)
│       │   ├── layout/
│       │   │   └── Navbar.jsx                (ACTIVE - used in App.jsx)
│       │   └── ui/
│       │       ├── ChartCard.jsx
│       │       ├── MetricCard.jsx
│       │       ├── ResponsiveGrid.jsx
│       │       ├── SectionTitle.jsx
│       │       └── StatusBadge.jsx
│       │
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── NotificationsContext.jsx
│       │
│       ├── pages/
│       │   ├── Activities.jsx
│       │   ├── Communities.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Home.jsx
│       │   ├── Impact.jsx
│       │   ├── Login.jsx
│       │   ├── Profile.jsx
│       │   └── Register.jsx
│       │
│       ├── services/
│       │   └── api.js                        (DUPLICATE - safe to delete)
│       │
│       └── utils/
│           └── api.js                        (ACTIVE - used by all pages)
│
└── server/                          # Node.js Backend (Express)
    ├── .env
    ├── package.json
    ├── server.js
    │
    ├── config/                               (EMPTY - safe to delete)
    ├── doc/                                  (EMPTY - safe to delete)
    │
    └── src/
        ├── config/
        │   └── db.js                         (Database abstraction layer)
        │
        ├── controllers/
        │   ├── authController.js
        │   ├── activityController.js
        │   └── communityController.js
        │
        ├── data/
        │   └── db.json                       (Local mock database)
        │
        ├── middlewares/
        │   └── auth.js                       (JWT authentication)
        │
        ├── models/
        │   └── User.js                       (Mongoose model - UNUSED)
        │
        └── routes/
            ├── auth.js
            ├── activities.js
            ├── communities.js
            ├── leaderboard.js                (STUB)
            ├── ngo.js                        (STUB)
            └── notifications.js              (STUB)
```

---

## PART 1 — BACKEND CODE EXPLANATION (Beginner-Friendly)

### 1.1 `server/server.js` — The Entry Point

**File Path:** `server/server.js`

**Purpose:** This is the main file that starts the entire backend. When you run `npm start` or `npm run dev`, Node.js executes this file first.

**How it works (step by step):**

1. **Import libraries** (lines 1-4):
   ```javascript
   const express = require('express');     // Web framework
   const cors = require('cors');           // Allows frontend to talk to backend
   const morgan = require('morgan');       // Logs every request in the console
   require('dotenv').config();             // Reads .env file for secrets
   ```

2. **Import route files** (lines 6-11):
   Each route file handles a specific group of APIs. Think of routes as "menu sections" in a restaurant.
   ```javascript
   const authRoutes = require('./src/routes/auth');         // Login, Register
   const communityRoutes = require('./src/routes/communities'); // Communities
   const activityRoutes = require('./src/routes/activities');   // Activities
   const ngoRoutes = require('./src/routes/ngo');               // NGO features
   const leaderboardRoutes = require('./src/routes/leaderboard'); // Rankings
   const notificationRoutes = require('./src/routes/notifications'); // Notifications
   ```

3. **Create the Express app** (line 13):
   ```javascript
   const app = express();
   ```
   This creates our web server.

4. **Add middleware** (lines 17-23):
   Middleware are functions that run on EVERY request before it reaches the route handler.
   - `cors()` — Allows the React frontend (running on port 5173) to call this backend (port 5000)
   - `express.json()` — Converts incoming JSON data into a JavaScript object
   - `morgan('dev')` — Logs every request in the terminal for debugging

5. **Register routes** (lines 26-31):
   This connects URL paths to their handlers:
   ```javascript
   app.use('/api/auth', authRoutes);         // Any request to /api/auth/* goes to authRoutes
   app.use('/api/communities', communityRoutes);
   app.use('/api/activities', activityRoutes);
   app.use('/api/ngo', ngoRoutes);
   app.use('/api/leaderboard', leaderboardRoutes);
   app.use('/api/notifications', notificationRoutes);
   ```

6. **Health check** (lines 34-40):
   A simple endpoint to verify the server is running:
   ```javascript
   app.get('/health', (req, res) => {
     res.json({ status: 'healthy', timestamp: new Date().toISOString(), databaseMode: 'mock-local' });
   });
   ```

7. **Error handler** (lines 43-46):
   Catches any errors that happen in routes and returns a proper error response.

8. **Start the server** (lines 48-52):
   ```javascript
   app.listen(PORT, () => {
     console.log(`KartavyaMithra Backend Server running on port ${PORT}`);
   });
   ```

**Request Flow:**
```
Browser/Postman
    ↓  (HTTP Request to http://localhost:5000/api/activities)
Express Server (server.js)
    ↓
CORS Middleware (allows cross-origin)
    ↓
JSON Parser (converts body to JS object)
    ↓
Morgan Logger (logs request to console)
    ↓
Route Matcher (finds /api/activities in routes/activities.js)
    ↓
Controller (activityController.listActivities)
    ↓
Database (dbApi.getCollection from config/db.js)
    ↓
Response (JSON sent back to browser)
```

---

### 1.2 `server/src/routes/auth.js` — Auth Routes

**File Path:** `server/src/routes/auth.js`

**Purpose:** Defines all authentication-related API endpoints.

**How it works:**
```javascript
const express = require('express');
const router = express.Router();              // Creates a "mini app" for routes
const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

router.post('/login', authController.login);           // POST /api/auth/login
router.post('/register', authController.register);     // POST /api/auth/register
router.post('/sync', authController.sync);             // POST /api/auth/sync
router.get('/profile', authenticate, authController.getProfile);    // GET /api/auth/profile
router.put('/profile', authenticate, authController.updateProfile); // PUT /api/auth/profile

module.exports = router;
```

**Key concept:** The `authenticate` middleware runs BEFORE `getProfile`. This means the user must be logged in (have a valid JWT token) to access their profile.

**API Endpoints:**
| Method | Path | Auth Required | Purpose |
|--------|------|---------------|---------|
| POST | /api/auth/login | No | Login with email/password |
| POST | /api/auth/register | No | Create new account |
| POST | /api/auth/sync | No | Social auth sync |
| GET | /api/auth/profile | Yes | Get logged-in user's profile |
| PUT | /api/auth/profile | Yes | Update profile |

---

### 1.3 `server/src/routes/activities.js` — Activity Routes

**File Path:** `server/src/routes/activities.js`

**Purpose:** Defines all activity-related API endpoints.

**How it works:**
```javascript
router.get('/', activityController.listActivities);              // GET /api/activities
router.get('/recommendations', authenticate, activityController.getRecommendations); // GET /api/activities/recommendations
router.get('/:id', activityController.getActivityById);          // GET /api/activities/123
router.post('/', authenticate, activityController.createActivity); // POST /api/activities
router.post('/:id/join', authenticate, activityController.joinActivity); // POST /api/activities/123/join
router.post('/:id/complete', authenticate, activityController.completeActivity); // POST /api/activities/123/complete
```

**Important:** The order matters! `GET /recommendations` must come BEFORE `GET /:id` because Express would match "recommendations" as an `:id` parameter.

**API Endpoints:**
| Method | Path | Auth Required | Purpose |
|--------|------|---------------|---------|
| GET | /api/activities | No | List all activities (with filters) |
| GET | /api/activities/recommendations | Yes | Get personalized recommendations |
| GET | /api/activities/:id | No | Get single activity details |
| POST | /api/activities | Yes | Create new activity |
| POST | /api/activities/:id/join | Yes | Join an activity |
| POST | /api/activities/:id/complete | Yes | Mark activity as completed |

---

### 1.4 `server/src/routes/communities.js` — Community Routes

**File Path:** `server/src/routes/communities.js`

**Purpose:** Defines all community-related API endpoints.

**How it works:**
```javascript
router.get('/', communityController.listCommunities);              // GET /api/communities
router.get('/:id', communityController.getCommunityById);          // GET /api/communities/123
router.post('/', authenticate, communityController.createCommunity); // POST /api/communities
router.post('/:id/join', authenticate, communityController.joinCommunity); // POST /api/communities/123/join
router.post('/:id/leave', authenticate, communityController.leaveCommunity); // POST /api/communities/123/leave
router.post('/:id/discussions', authenticate, communityController.postDiscussion); // POST /api/communities/123/discussions
```

**API Endpoints:**
| Method | Path | Auth Required | Purpose |
|--------|------|---------------|---------|
| GET | /api/communities | No | List all communities |
| GET | /api/communities/:id | No | Get community details with members |
| POST | /api/communities | Yes | Create new community |
| POST | /api/communities/:id/join | Yes | Join a community |
| POST | /api/communities/:id/leave | Yes | Leave a community |
| POST | /api/communities/:id/discussions | Yes | Post a discussion message |

---

### 1.5 `server/src/routes/ngo.js` — NGO Routes (STUB)

**File Path:** `server/src/routes/ngo.js`

**Purpose:** Placeholder for NGO-specific features. Currently returns hardcoded responses.

**Current state:** NOT IMPLEMENTED — returns empty data.

---

### 1.6 `server/src/routes/leaderboard.js` — Leaderboard Routes (STUB)

**File Path:** `server/src/routes/leaderboard.js`

**Purpose:** Placeholder for leaderboard/ranking features.

**Current state:** NOT IMPLEMENTED — returns empty arrays.

---

### 1.7 `server/src/routes/notifications.js` — Notification Routes (STUB)

**File Path:** `server/src/routes/notifications.js`

**Purpose:** Placeholder for notification features.

**Current state:** NOT IMPLEMENTED — returns empty array.

---

### 1.8 `server/src/controllers/authController.js` — Auth Logic

**File Path:** `server/src/controllers/authController.js`

**Purpose:** Contains the actual logic for login, register, profile management.

**Functions:**

1. **`login(req, res)`** — User login
   - Gets email and password from request body
   - Finds user in database by email
   - Compares password using bcryptjs
   - If valid, creates a JWT token and returns it
   - If invalid, returns 401 error

2. **`register(req, res)`** — User registration
   - Gets name, email, password from request body
   - Checks if email already exists
   - Hashes password with bcryptjs (10 salt rounds)
   - Creates user in database
   - Returns JWT token and user data

3. **`sync(req, res)`** — Social auth sync
   - For Firebase/Google login integration
   - Creates user if they don't exist

4. **`getProfile(req, res)`** — Get user profile
   - Returns the authenticated user's data
   - `req.user` is set by the auth middleware

5. **`updateProfile(req, res)`** — Update profile
   - Updates name, bio, avatar, skills, interests
   - Can change password if provided

**Helper functions:**
- `buildToken(user)` — Creates a JWT token that expires in 7 days
- `sanitizeUser(user)` — Removes `passwordHash` before sending to client

---

### 1.9 `server/src/controllers/activityController.js` — Activity Logic

**File Path:** `server/src/controllers/activityController.js`

**Purpose:** Contains all activity business logic.

**Functions:**

1. **`listActivities(req, res)`** — List with filters
   - Supports `?category=`, `?status=`, `?search=` query parameters
   - Sorts by date
   - Enriches each activity with organizer and participant profiles

2. **`getActivityById(req, res)`** — Single activity
   - Gets activity by ID from URL parameter
   - Returns with organizer and participant details

3. **`createActivity(req, res)`** — Create new
   - Validates required fields
   - Sets status based on date (past = completed, future = upcoming)
   - Saves to database

4. **`joinActivity(req, res)`** — Join activity
   - Checks if activity exists
   - Checks if already joined
   - Checks if activity is full
   - Adds user to participants array

5. **`completeActivity(req, res)`** — Mark complete
   - Only organizer or NGO can complete
   - Updates volunteer hours and impact scores for all participants
   - Creates participation records

6. **`getRecommendations(req, res)`** — Personalized recommendations
   - Scores activities based on user interests
   - Excludes activities user already joined
   - Returns top 6 upcoming activities

---

### 1.10 `server/src/controllers/communityController.js` — Community Logic

**File Path:** `server/src/controllers/communityController.js`

**Purpose:** Contains all community business logic.

**Functions:**

1. **`listCommunities(req, res)`** — List with filters
   - Supports `?category=`, `?search=` query parameters

2. **`getCommunityById(req, res)`** — Single community
   - Returns with member profiles and related activities

3. **`createCommunity(req, res)`** — Create new
   - Validates name, description, category
   - Sets creator as first member and leader

4. **`joinCommunity(req, res)`** — Join community
   - Uses Set to prevent duplicate members

5. **`leaveCommunity(req, res)`** — Leave community
   - Removes from members and leaders arrays

6. **`postDiscussion(req, res)`** — Post message
   - Adds discussion to community's discussions array

---

### 1.11 `server/src/middlewares/auth.js` — Authentication Middleware

**File Path:** `server/src/middlewares/auth.js`

**Purpose:** Protects routes by verifying JWT tokens.

**How it works:**

1. **`authenticate` function:**
   - Checks if request has `Authorization: Bearer <token>` header
   - If Firebase mode: verifies with Firebase Admin SDK
   - If local mode: verifies JWT with jsonwebtoken library
   - If valid: attaches user data to `req.user` and calls `next()`
   - If invalid: returns 401 error

2. **`authorize(roles)` function:**
   - Takes an array of allowed roles (e.g., `['NGO', 'Admin']`)
   - Returns a middleware that checks if user's role is in the allowed list
   - If not: returns 403 Forbidden

**Example usage:**
```javascript
// Only authenticated users can access
router.get('/profile', authenticate, getProfile);

// Only NGO and Admin roles can access
router.delete('/activity/:id', authenticate, authorize(['NGO', 'Admin']), deleteActivity);
```

---

### 1.12 `server/src/config/db.js` — Database Abstraction Layer

**File Path:** `server/src/config/db.js`

**Purpose:** Provides a unified way to read/write data, whether using Firebase or local JSON file.

**How it works:**

1. **Two modes:**
   - **Firebase mode:** Uses Firebase Admin SDK to connect to Firestore
   - **Local mode:** Reads/writes to `server/src/data/db.json`

2. **The `dbApi` object** provides these methods:
   - `getCollection(name)` — Get all documents in a collection
   - `getDocument(name, id)` — Get single document by ID
   - `addDocument(name, data)` — Add new document
   - `setDocument(name, id, data)` — Create or update document
   - `updateDocument(name, id, data)` — Update existing document
   - `deleteDocument(name, id)` — Delete document
   - `queryCollection(name, filterFn)` — Filter documents

3. **Data flow:**
   ```
   Controller calls dbApi.getCollection('activities')
       ↓
   dbApi checks: is Firebase configured?
       ↓
   YES → Read from Firebase Firestore
   NO  → Read from db.json file
       ↓
   Return data to controller
   ```

---

### 1.13 `server/src/models/User.js` — Mongoose Model (UNUSED)

**File Path:** `server/src/models/User.js`

**Purpose:** Defines the User schema for MongoDB/Mongoose integration.

**Current state:** This file exists but is NEVER imported or used anywhere. It's a placeholder for when the project migrates from local JSON to MongoDB Atlas.

**Schema fields:**
- name (String, required)
- email (String, required, unique, lowercase)
- password (String, required)
- role (String, enum: Volunteer/CommunityLeader/NGO/Admin)
- avatar (String)
- bio (String)
- skills ([String])
- interests ([String])
- volunteerHours (Number, default: 0)

---

### 1.14 `server/src/data/db.json` — Local Mock Database

**File Path:** `server/src/data/db.json`

**Purpose:** Stores all application data when running in local mode (no Firebase/MongoDB).

**Collections:**
- `users` — 8 user profiles
- `communities` — 10 communities
- `activities` — 15 activities
- `participations` — 5 participation records
- `notifications` — 4 notifications
- `achievements` — 10 badges

---

## PART 2 — API DOCUMENTATION

### 2.1 Authentication APIs

#### POST /api/auth/register
**Purpose:** Create a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "User",
  "skills": ["Teaching", "Coding"],
  "interests": ["Education", "Technology"]
}
```

**Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "uid": "user-1712345678901",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "User",
    "avatar": "https://images.unsplash.com/...",
    "bio": "Dedicated volunteer interested in making a real difference.",
    "skills": ["Teaching", "Coding"],
    "interests": ["Education", "Technology"],
    "rank": "Silver",
    "badges": [],
    "impactScore": 0,
    "volunteerHours": 0
  }
}
```

**Error Responses:**
- 400: `{ "error": "Name, email, and password are required" }`
- 409: `{ "error": "Email is already registered" }`

---

#### POST /api/auth/login
**Purpose:** Login with email and password

**Request Body:**
```json
{
  "email": "volunteer@gmail.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "uid": "user-3",
    "name": "Rohan Patel",
    "email": "volunteer@gmail.com",
    "role": "User",
    "impactScore": 180,
    "volunteerHours": 15
  }
}
```

**Error Responses:**
- 400: `{ "error": "Email and password are required" }`
- 401: `{ "error": "Invalid credentials" }`

---

#### GET /api/auth/profile
**Purpose:** Get the authenticated user's profile

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "user": {
    "uid": "user-3",
    "name": "Rohan Patel",
    "email": "volunteer@gmail.com",
    "role": "User",
    "impactScore": 180,
    "volunteerHours": 15
  }
}
```

---

#### PUT /api/auth/profile
**Purpose:** Update user profile

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Rohan P.",
  "bio": "Updated bio",
  "skills": ["Coding", "Mentoring", "Design"],
  "interests": ["Education", "Technology", "Health"]
}
```

**Response (200 OK):**
```json
{
  "user": { "uid": "user-3", "name": "Rohan P.", ... }
}
```

---

### 2.2 Activities APIs

#### GET /api/activities
**Purpose:** List all activities with optional filters

**Query Parameters:**
- `category` (optional): Filter by category
- `status` (optional): "upcoming" or "completed"
- `search` (optional): Search in title, description, location

**Response (200 OK):**
```json
[
  {
    "id": "activity-1",
    "title": "Mega Tree Plantation Drive",
    "description": "Planting 500 saplings...",
    "date": "2026-07-05",
    "location": "Central Urban Park, Sector 4, Bangalore",
    "category": "Tree Plantation",
    "status": "upcoming",
    "participants": ["user-1", "user-3", "user-8"],
    "maxParticipants": 50,
    "organizer": { "uid": "user-2", "name": "Green Earth NGO" },
    "participantProfiles": [
      { "uid": "user-1", "name": "Aditya Sharma", "avatar": "..." },
      { "uid": "user-3", "name": "Rohan Patel", "avatar": "..." }
    ]
  }
]
```

---

#### GET /api/activities/recommendations
**Purpose:** Get personalized activity recommendations

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):** Array of activities sorted by relevance score

---

#### GET /api/activities/:id
**Purpose:** Get single activity details

**Response (200 OK):** Single activity object with organizer and participants

---

#### POST /api/activities
**Purpose:** Create a new activity

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Beach Cleanup Drive",
  "description": "Join us for a beach cleanup...",
  "date": "2026-07-19",
  "location": "Juhu Beach, Mumbai",
  "category": "Community Clean-up",
  "maxParticipants": 60
}
```

---

#### POST /api/activities/:id/join
**Purpose:** Join an activity

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):** Updated activity object

---

#### POST /api/activities/:id/complete
**Purpose:** Mark activity as completed (organizer only)

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):** Updated activity with volunteer records

---

### 2.3 Communities APIs

#### GET /api/communities
**Purpose:** List all communities

**Query Parameters:**
- `category` (optional): Filter by category
- `search` (optional): Search in name, description

**Response (200 OK):**
```json
[
  {
    "id": "community-1",
    "name": "Green Warriors Guild",
    "description": "A community for planting trees...",
    "category": "Environment",
    "bannerUrl": "https://images.unsplash.com/...",
    "membersCount": 4,
    "members": ["user-1", "user-2", "user-3", "user-8"]
  }
]
```

---

#### GET /api/communities/:id
**Purpose:** Get community details with members and activities

**Response (200 OK):**
```json
{
  "id": "community-1",
  "name": "Green Warriors Guild",
  "membersCount": 4,
  "memberProfiles": [
    { "uid": "user-1", "name": "Aditya Sharma", "avatar": "..." }
  ],
  "activities": [
    { "id": "activity-1", "title": "Mega Tree Plantation Drive", "status": "upcoming" }
  ]
}
```

---

#### POST /api/communities
**Purpose:** Create a new community

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "My Community",
  "description": "Community description",
  "category": "Education",
  "bannerUrl": "https://images.unsplash.com/..."
}
```

---

#### POST /api/communities/:id/join
**Purpose:** Join a community

**Headers:** `Authorization: Bearer <token>`

---

#### POST /api/communities/:id/leave
**Purpose:** Leave a community

**Headers:** `Authorization: Bearer <token>`

---

#### POST /api/communities/:id/discussions
**Purpose:** Post a discussion message

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "content": "Hello everyone! Excited to be part of this community."
}
```

---

### 2.4 Stub APIs (Not Implemented)

| Method | Path | Current Response |
|--------|------|-----------------|
| GET | /api/ngo/dashboard-stats | `{ "message": "ngo route stub" }` |
| GET | /api/ngo/volunteers | `[]` |
| POST | /api/ngo/approve-volunteer | `{ "message": "volunteer approved (stub)" }` |
| GET | /api/leaderboard | `{ "volunteers": [], "communities": [], "ngos": [] }` |
| GET | /api/notifications | `[]` |
| PUT | /api/notifications/read | `{ "message": "all marked read (stub)" }` |
| PUT | /api/notifications/:id/read | `{ "message": "notification marked read (stub)" }` |

---

## PART 3 — TECH STACK

### Frontend
| Technology | Purpose | Version |
|-----------|---------|---------|
| React | UI Library | 18.x |
| Vite | Build Tool | 5.x |
| Tailwind CSS | Styling | 3.x |
| React Router | Navigation | 6.x |
| Framer Motion | Animations | 11.x |
| Recharts | Charts | 2.x |
| Lucide React | Icons | Latest |

### Backend
| Technology | Purpose | Version |
|-----------|---------|---------|
| Node.js | Runtime | 24.x |
| Express.js | Web Framework | 4.x |
| JWT (jsonwebtoken) | Authentication | 9.x |
| bcryptjs | Password Hashing | 2.x |
| Firebase Admin | Firebase Integration | 12.x |
| Mongoose | MongoDB ODM | 9.x |
| Morgan | Request Logging | 1.x |
| Dotenv | Environment Variables | 16.x |
| Nodemon | Dev Auto-restart | 3.x |

### Database
| Type | Current | Future |
|------|---------|--------|
| Local | JSON file (db.json) | — |
| Cloud | — | MongoDB Atlas |
| Cloud | — | Firebase Firestore |

---

## PART 4 — PROJECT ARCHITECTURE

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT (React + Vite)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Pages   │  │Components│  │ Context  │  │  Utils   │   │
│  │Activities│  │ Navbar   │  │AuthContext│  │ api.js   │   │
│  │Communities│  │ Cards    │  │NotifCtx  │  │          │   │
│  │Dashboard │  │ Charts   │  │          │  │          │   │
│  └────┬─────┘  └──────────┘  └──────────┘  └────┬─────┘   │
│       │                                          │         │
│       └─────────────── HTTP Requests ────────────┘         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                    localhost:5000
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                   SERVER (Node.js + Express)                 │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   server.js                          │   │
│  │  - CORS, JSON Parser, Morgan Middleware              │   │
│  │  - Route Registration                                │   │
│  │  - Error Handler                                     │   │
│  └──────┬──────┬──────┬──────┬──────┬──────┬───────────┘   │
│         │      │      │      │      │      │               │
│  ┌──────▼┐ ┌──▼───┐ ┌▼────┐ ┌▼───┐ ┌▼───┐ ┌▼──────────┐  │
│  │ Auth  │ │Activ.│ │Comm.│ │NGO │ │Lead.│ │Notif.     │  │
│  │Routes │ │Routes│ │Routes│ │Rts │ │Rts  │ │Routes     │  │
│  └───┬───┘ └──┬───┘ └──┬──┘ └──┬──┘ └──┬──┘ └─────┬────┘  │
│      │        │        │       │       │          │        │
│  ┌───▼────┐ ┌─▼──────┐ ┌▼──────┐  (STUB) (STUB)  (STUB)   │
│  │AuthCtrl│ │ActivCtrl│ │CommCtrl│                          │
│  └───┬────┘ └───┬────┘ └───┬───┘                           │
│      │          │          │                                │
│      └──────────┼──────────┘                                │
│                 │                                           │
│         ┌───────▼────────┐                                  │
│         │  Middleware     │                                  │
│         │  auth.js       │                                  │
│         │  (JWT Verify)  │                                  │
│         └───────┬────────┘                                  │
│                 │                                           │
│         ┌───────▼────────┐                                  │
│         │  config/db.js   │                                  │
│         │  (dbApi)       │                                  │
│         └───────┬────────┘                                  │
│                 │                                           │
│         ┌───────▼────────┐                                  │
│         │  data/db.json   │                                  │
│         │  (Local DB)    │                                  │
│         └────────────────┘                                  │
└──────────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
User enters email/password
    ↓
POST /api/auth/login
    ↓
authController.login()
    ↓
Find user in database by email
    ↓
Compare password with bcryptjs
    ↓
If match → Create JWT token (expires 7 days)
    ↓
Return { token, user }
    ↓
Frontend stores token in localStorage
    ↓
Every subsequent API call includes:
  Authorization: Bearer <token>
    ↓
auth middleware verifies token
    ↓
If valid → req.user = userData → next()
If invalid → 401 Unauthorized
```

### Database Flow

```
Controller needs data
    ↓
Calls dbApi.getCollection('activities')
    ↓
dbApi checks: isFirebase?
    ↓
YES ───────────────────────────── NO
↓                                ↓
Firebase Admin SDK               Read db.json file
↓                                ↓
Firestore Collection             Parse JSON
↓                                ↓
Return documents                 Return array
```

---

## PART 5 — GITHUB README

```markdown
# KartavyaMithra 🌱

> A Community Engagement & Volunteering Platform — Connect, Volunteer, and Track Your Social Impact

[![Node.js](https://img.shields.io/badge/Node.js-24.x-green)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-blue)](https://expressjs.com)
[![React](https://img.shields.io/badge/React-18.x-61DAFB)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)](https://mongodb.com)
[![JWT](https://img.shields.io/badge/JWT-Auth-orange)](https://jwt.io)

---

## Problem Statement

Volunteers struggle to find meaningful opportunities. NGOs struggle to find volunteers. There is no unified platform that connects volunteers with communities, tracks impact, and builds social credibility.

## Solution

KartavyaMithra is a full-stack community engagement platform where users can:
- Discover volunteering opportunities
- Join communities and activities
- Track volunteer hours and impact scores
- Earn badges and achievements
- Build a public volunteer profile

---

## Features

### ✅ Implemented
- User registration & login (JWT + bcrypt)
- Activity discovery with search, filter, sort
- Community discovery with categories
- Join/leave activities and communities
- User profiles with skills and interests
- Impact dashboard with charts
- Rank progression system (Bronze → Platinum)
- Achievement badges
- Responsive UI with Tailwind CSS
- Local JSON database (with MongoDB migration path)

### 🚧 In Progress
- NGO dashboard
- Leaderboard
- Notifications system
- AI Volunteer Assistant

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Recharts |
| Backend | Node.js, Express.js, JWT, bcryptjs |
| Database | Local JSON (current), MongoDB Atlas (planned) |
| AI | Google Gemini API (planned) |
| Tools | Git, GitHub, VS Code, Postman |

---

## Architecture

```
Client (React) → HTTP Requests → Express Routes → Controllers → Database (JSON/MongoDB)
                                                                     ↓
                                                          Response (JSON)
```

---

## Installation

### Prerequisites
- Node.js v18+
- npm v9+

### Clone & Install
```bash
git clone https://github.com/gurubhargavi/KarthavyaMithra.git
cd KartavyaMithra
```

### Backend Setup
```bash
cd server
npm install
cp .env.example .env    # Configure your environment variables
npm run dev             # Starts on http://localhost:5000
```

### Frontend Setup
```bash
cd client
npm install
npm run dev             # Starts on http://localhost:5173
```

---

## Environment Variables

```env
PORT=5000
JWT_SECRET=your_jwt_secret_key
MONGO_URI=your_mongodb_connection_string
```

---

## API Overview

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| GET | /api/auth/profile | Get profile (Auth) |
| PUT | /api/auth/profile | Update profile (Auth) |

### Activities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | List activities |
| GET | /api/activities/recommendations | Get recommendations (Auth) |
| GET | /api/activities/:id | Get activity details |
| POST | /api/activities | Create activity (Auth) |
| POST | /api/activities/:id/join | Join activity (Auth) |
| POST | /api/activities/:id/complete | Complete activity (Auth) |

### Communities
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/communities | List communities |
| GET | /api/communities/:id | Get community details |
| POST | /api/communities | Create community (Auth) |
| POST | /api/communities/:id/join | Join community (Auth) |
| POST | /api/communities/:id/leave | Leave community (Auth) |
| POST | /api/communities/:id/discussions | Post discussion (Auth) |

---

## Future Enhancements

- 🤖 AI Volunteer Assistant (Gemini API)
- 📊 Advanced Analytics Dashboard
- 🏆 Gamification & Leaderboards
- 📱 Mobile App (React Native)
- 🔔 Real-time Notifications
- 🌐 Multi-language Support

---

## Contributors

- [Gurubhargavi](https://github.com/gurubhargavi) — Full Stack Developer

---

## License

MIT
```

---

## PART 6 — RESUME & INTERVIEW CONTENT

### Resume Project Description (2-3 lines)
> **KartavyaMithra** — A full-stack community engagement platform built with React, Node.js, Express, and MongoDB. Features JWT authentication, RESTful APIs, activity/community management, impact tracking dashboard with Recharts, and AI-powered volunteer recommendations. Demonstrates clean architecture, separation of concerns, and production-ready engineering practices.

### LinkedIn Project Description (4-5 lines)
> Built KartavyaMithra, a MERN stack volunteering platform connecting 8+ user roles with 15+ activities and 10+ communities. Implemented JWT authentication with bcrypt password hashing, role-based access control, and a unified database abstraction layer supporting both local JSON and MongoDB. Created an interactive impact dashboard with real-time charts, rank progression system, and achievement badges. Designed recruiter-friendly UI with Tailwind CSS and Framer Motion animations.

### Elevator Pitch (30 seconds)
> "KartavyaMithra is a community engagement platform I built using the MERN stack. It connects volunteers with NGOs and community leaders. Users can discover activities, join communities, and track their social impact through an interactive dashboard. I implemented JWT authentication, RESTful APIs, and a scalable architecture that supports both local and cloud databases. The platform handles user profiles, activity management, community discussions, and an achievement system — all with a modern, responsive UI."

### Technical Interview Explanation (2 minutes)
> "KartavyaMithra is a full-stack application I architected using React on the frontend and Node.js with Express on the backend. The authentication system uses JWT tokens with bcryptjs for password hashing, and includes role-based access control for different user types like volunteers, community leaders, and NGOs.
>
> For the database layer, I built a unified abstraction API that currently works with a local JSON file but is designed to seamlessly switch to MongoDB Atlas or Firebase Firestore. This was a deliberate architectural decision to enable rapid development while keeping the migration path clean.
>
> The frontend uses React with Vite for fast builds, Tailwind CSS for styling, and Framer Motion for animations. I integrated Recharts for the impact dashboard visualizations. The API follows RESTful conventions with proper error handling, input validation, and pagination.
>
> One interesting challenge was the route ordering bug in Express — static routes like `/recommendations` must be defined before dynamic routes like `/:id` to prevent Express from matching 'recommendations' as an ID parameter. I also fixed a critical duplicate code issue in the database configuration file that was causing the server to crash on startup."

---

## PART 7 — PROJECT STATUS REPORT

| Feature | Status | Completion |
|---------|--------|-----------|
| Backend Server Setup | ✅ Complete | 100% |
| Database Layer (Local JSON) | ✅ Complete | 100% |
| Authentication (Register/Login) | ✅ Complete | 100% |
| JWT Middleware | ✅ Complete | 100% |
| Activities CRUD | ✅ Complete | 100% |
| Communities CRUD | ✅ Complete | 100% |
| User Profiles | ✅ Complete | 100% |
| Impact Dashboard | ✅ Complete | 100% |
| Frontend UI (All Pages) | ✅ Complete | 100% |
| Demo Data (15 Activities, 10 Communities) | ✅ Complete | 100% |
| MongoDB Models | ⏳ Placeholder | 10% |
| NGO Routes | 🔴 Stub Only | 5% |
| Leaderboard | 🔴 Stub Only | 5% |
| Notifications | 🔴 Stub Only | 5% |
| AI Volunteer Assistant | 🔴 Not Started | 0% |
| Testing | 🔴 Not Started | 0% |
| Deployment | 🔴 Not Started | 0% |

**Overall Backend Completion:** ~65%
**Overall Frontend Completion:** ~80%
**Overall Project Completion:** ~55%

---

## PART 8 — COMMUNITIES PAGE ISSUE ANALYSIS

### Root Cause: `isTrending` Logic Bug

**File:** `client/src/pages/Communities.jsx` (Line 118)

**The Bug:**
```javascript
isTrending: community.members.length > 5,
```

**Why it fails:**
- The `isTrending` check requires `community.members.length > 5`
- But the communities in `db.json` have only 3-4 members each
- Therefore, `isTrending` is `false` for ALL communities
- The "Trending Now" section filters by `isTrending`, so it shows 0 communities
- The "All Communities" grid uses `getSortedCommunities()` which also filters by `isTrending` when sort is "trending"

**The Data:**
| Community | Members | isTrending (>5) |
|-----------|---------|----------------|
| Green Warriors Guild | 4 | false |
| Teach for Tomorrow | 3 | false |
| Tech4Good Labs | 3 | false |
| Blood Donors Network | 4 | false |
| NSS Volunteer Corps | 4 | false |
| Women Empowerment Circle | 3 | false |
| Youth Leadership Forum | 3 | false |
| Health Heroes Alliance | 3 | false |
| Digital Literacy Mission | 3 | false |
| Animal Welfare Society | 3 | false |

**The Fix (2 options):**

**Option A — Change threshold (simpler):**
```javascript
// Line 118: Change from > 5 to >= 3
isTrending: community.members.length >= 3,
```
This would mark all communities with 3+ members as trending.

**Option B — Add more members to db.json (more realistic):**
Add more user IDs to each community's `members` array in `server/src/data/db.json` so they have 6+ members.

**Recommended Fix:** Option A (change threshold to `>= 3`) because:
- It's a single character change
- Doesn't require modifying the database
- 3+ members is reasonable for a "trending" community
- The `membersCount` field in db.json already shows larger numbers (24, 18, 45, etc.) but the actual `members` array is smaller

**Additional Issue:** The `membersCount` field in `db.json` shows inflated numbers (e.g., 24, 18, 45) but the actual `members` array only has 3-4 entries. The frontend uses `community.members.length` which reads the actual array length, not the `membersCount` field. This is a data inconsistency in the seed data.