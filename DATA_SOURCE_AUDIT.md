# DATA SOURCE AUDIT — KartavyaMithra

## Where Data Lives

### Backend Data Storage

| Data Type | Storage Location | File Path | Active? |
|-----------|-----------------|-----------|---------|
| Users | Local JSON | `server/src/data/db.json` → `users[]` | ✅ Yes |
| Communities | Local JSON | `server/src/data/db.json` → `communities[]` | ✅ Yes |
| Activities | Local JSON | `server/src/data/db.json` → `activities[]` | ✅ Yes |
| Participations | Local JSON | `server/src/data/db.json` → `participations[]` | ✅ Yes |
| Notifications | Local JSON | `server/src/data/db.json` → `notifications[]` | ✅ Yes |
| Achievements | Local JSON | `server/src/data/db.json` → `achievements[]` | ✅ Yes |
| User Model (Mongoose) | **UNUSED** | `server/src/models/User.js` | ❌ No |
| MongoDB Atlas | **NOT CONFIGURED** | — | ❌ No |
| Firebase Firestore | **NOT CONFIGURED** | — | ❌ No |

### Database Access Layer

```
server/src/config/db.js
```

This file provides the `dbApi` object that ALL controllers use to read/write data.

**How it decides where data comes from:**
1. Checks if `FIREBASE_SERVICE_ACCOUNT_JSON` or `FIREBASE_PROJECT_ID` exists in `.env`
2. If YES → Use Firebase Firestore (Admin SDK)
3. If NO → Read/write from `server/src/data/db.json`

**Current state:** `.env` only has `PORT=5000`, no Firebase config → **Always uses db.json**

### Data Flow Per Page

#### Activities Page
```
client/src/pages/Activities.jsx
  ↓
client/src/utils/api.js  →  api.activities.list({...filters})
  ↓  HTTP GET
http://localhost:5000/api/activities?category=&search=
  ↓
server/src/routes/activities.js  →  activityController.listActivities
  ↓
server/src/controllers/activityController.js  →  dbApi.getCollection('activities')
  ↓
server/src/config/db.js  →  reads server/src/data/db.json → activities[]
  ↓
Returns JSON array of 15 activities (with organizers + participant profiles)
```

#### Communities Page
```
client/src/pages/Communities.jsx
  ↓
client/src/utils/api.js  →  api.communities.list({...filters})
  ↓  HTTP GET
http://localhost:5000/api/communities?category=&search=
  ↓
server/src/routes/communities.js  →  communityController.listCommunities
  ↓
server/src/controllers/communityController.js  →  dbApi.getCollection('communities')
  ↓
server/src/config/db.js  →  reads server/src/data/db.json → communities[]
  ↓
Returns JSON array of 10 communities
```

#### Dashboard Page
```
client/src/pages/Dashboard.jsx
  ↓
client/src/utils/api.js  →  api.activities.list()  +  api.communities.list()
  ↓  Two HTTP GET calls
http://localhost:5000/api/activities
http://localhost:5000/api/communities
  ↓
Both go through same route → controller → dbApi → db.json flow
```

#### Auth (Login/Register)
```
client/src/pages/Login.jsx  or  Register.jsx
  ↓
client/src/utils/api.js  →  api.auth.login()  or  api.auth.register()
  ↓
http://localhost:5000/api/auth/login  or  /register
  ↓
server/src/routes/auth.js  →  authController.login  or  register
  ↓
server/src/controllers/authController.js  →  dbApi.getCollection('users')
  ↓
Reads from db.json → users[]
```

### Component Hierarchy

```
App.jsx
├── Navbar (layout/Navbar.jsx)
│   └── Uses AuthContext → user data from db.json
│
├── Routes
│   ├── Home → Home.jsx (static)
│   ├── Activities → Activities.jsx
│   │   └── Components: SectionTitle, StatusBadge, ParticipantAvatars
│   │   └── State: activities[], featured[], upcoming[]
│   │   └── Data source: api.activities.list() → db.json
│   │
│   ├── Communities → Communities.jsx
│   │   └── Components: SectionTitle, StatusBadge, MemberAvatars
│   │   └── State: communities[]
│   │   └── Data source: api.communities.list() → db.json
│   │
│   ├── Dashboard → Dashboard.jsx
│   │   └── Components: MetricCard, ChartCard, SectionTitle, StatusBadge
│   │   └── State: stats, upcomingEvents, communities, recentActivities
│   │   └── Data source: api.activities.list() + api.communities.list() → db.json
│   │
│   ├── Impact → Impact.jsx
│   ├── Profile → Profile.jsx
│   ├── Login → Login.jsx
│   └── Register → Register.jsx
│
├── AuthContext (context/AuthContext.jsx)
│   └── Data source: localStorage (token) + api.auth calls
│
└── NotificationsContext (context/NotificationsContext.jsx)
    └── Data source: api.notifications.list() → db.json
```

### API Endpoints Map

| Endpoint | File | Controller | DB Collection |
|----------|------|-----------|---------------|
| POST /api/auth/register | `routes/auth.js` | authController.register | `users` |
| POST /api/auth/login | `routes/auth.js` | authController.login | `users` |
| POST /api/auth/sync | `routes/auth.js` | authController.sync | `users` |
| GET /api/auth/profile | `routes/auth.js` | authController.getProfile | `users` |
| PUT /api/auth/profile | `routes/auth.js` | authController.updateProfile | `users` |
| GET /api/activities | `routes/activities.js` | activityController.listActivities | `activities` |
| GET /api/activities/recommendations | `routes/activities.js` | activityController.getRecommendations | `activities` |
| GET /api/activities/:id | `routes/activities.js` | activityController.getActivityById | `activities` |
| POST /api/activities | `routes/activities.js` | activityController.createActivity | `activities` |
| POST /api/activities/:id/join | `routes/activities.js` | activityController.joinActivity | `activities`, `users` |
| POST /api/activities/:id/complete | `routes/activities.js` | activityController.completeActivity | `activities`, `users`, `participations` |
| GET /api/communities | `routes/communities.js` | communityController.listCommunities | `communities` |
| GET /api/communities/:id | `routes/communities.js` | communityController.getCommunityById | `communities`, `activities` |
| POST /api/communities | `routes/communities.js` | communityController.createCommunity | `communities` |
| POST /api/communities/:id/join | `routes/communities.js` | communityController.joinCommunity | `communities` |
| POST /api/communities/:id/leave | `routes/communities.js` | communityController.leaveCommunity | `communities` |
| POST /api/communities/:id/discussions | `routes/communities.js` | communityController.postDiscussion | `communities` |
| GET /api/ngo/* | `routes/ngo.js` | **STUB** | — |
| GET /api/leaderboard | `routes/leaderboard.js` | **STUB** | — |
| GET /api/notifications | `routes/notifications.js` | **STUB** | — |