# PHASE 1: COMPLETE PROJECT AUDIT REPORT

## A. SAFE TO DELETE

| File | Reason |
|------|--------|
| `server/src/controllers/config/db.js` | **DUPLICATE** of `server/src/config/db.js` - entire file is redundant |
| `client/src/services/api.js` | **DUPLICATE** of `client/src/utils/api.js` - same API service logic |
| `client/src/components/Navbar.jsx` | **DUPLICATE** of `client/src/components/layout/Navbar.jsx` |

## B. MUST KEEP

| File | Reason |
|------|--------|
| `server/server.js` | Entry point |
| `server/src/config/db.js` | Database abstraction layer (needs refactor - has duplicated code blocks) |
| `server/src/controllers/authController.js` | Auth logic |
| `server/src/controllers/activityController.js` | Activity operations |
| `server/src/controllers/communityController.js` | Community operations |
| `server/src/middlewares/auth.js` | JWT auth middleware |
| `server/src/routes/auth.js` | Auth routes |
| `server/src/routes/activities.js` | Activity routes (needs route ordering fix) |
| `server/src/routes/communities.js` | Community routes |
| `server/src/routes/ngo.js` | NGO routes (stub - needs implementation) |
| `server/src/routes/leaderboard.js` | Leaderboard routes (stub - needs implementation) |
| `server/src/routes/notifications.js` | Notification routes (stub - needs implementation) |
| `server/src/data/db.json` | Local mock database file |
| `server/.env` | Environment variables |
| `server/package.json` | Dependencies |
| `client/src/utils/api.js` | API service (keep over services/api.js) |
| `client/src/components/layout/Navbar.jsx` | Navbar (keep over root Navbar.jsx) |

## C. MUST REFACTOR

| File | Problem |
|------|---------|
| `server/src/config/db.js` | **ENTIRE FILE DUPLICATED** (lines 1-226 duplicated at lines 227-581). `dataDir`, `initialData`, `hasFirebaseConfig`, `dbApi`, `setupLocalDb`, `readLocalDb`, `writeLocalDb` all declared TWICE causing `Identifier has already been declared` error |
| `server/src/models/user.js` | Mongoose model exists but is **UNUSED** anywhere - no MongoDB connection |
| `server/src/routes/activities.js` | Route ordering bug: `/recommendations` must come BEFORE `/:id` or it gets matched as an ID parameter |
| `client/src/components/Navbar.jsx` (root level) | Duplicate component - delete and keep `layout/Navbar.jsx` |
| `client/src/services/api.js` | Duplicate API utility - delete and keep `utils/api.js` |

## D. BROKEN IMPORTS

| File | Import Statement | Issue |
|------|-----------------|-------|
| All controllers: `../config/db` | `const dbApi = require('../config/db')` | **WORKS** - path is correct from `src/controllers/*` -> `src/config/db` |
| All controllers: `../middlewares/auth` | `const { authenticate } = require('../middlewares/auth')` | **WORKS** - path is correct from `src/routes/*` -> `src/middlewares/auth` |
| `server/src/controllers/authController.js` | `const { JWT_SECRET } = require('../middlewares/auth')` | **WORKS but WRONG ARCHITECTURE** - importing secret from middleware file instead of config |
| `server/src/models/user.js` | `const mongoose = require("mongoose")` | **BROKEN at runtime** - mongoose never connected, model never imported |

## E. DUPLICATE CODE

1. **server/src/config/db.js LINES 1-226 == LINES 227-581** - Complete file duplication
   - `dataDir` declared at line 13 and line 231
   - `initialData` declared at line 19 and line 237
   - `hasFirebaseConfig` declared at line 75 and line 428
   - `dbApi` declared at line 123 and line 476
   - `setupLocalDb` declared at line 101 and line 454
   - `readLocalDb` declared at line 109 and line 462
   - `writeLocalDb` declared at line 118 and line 471
   - `module.exports` exported at line 228 and line 583

2. **client/src/services/api.js** duplicates `client/src/utils/api.js`

3. **client/src/components/Navbar.jsx** duplicates `client/src/components/layout/Navbar.jsx`

## F. ARCHITECTURE PROBLEMS

1. **No MongoDB/Mongoose integration** - model file exists but never used
2. **No services layer** - business logic mixed with controllers
3. **No validators** - request validation inline in controllers
4. **No proper error handling** - no error middleware, no AppError class
5. **No utils directory** - helper functions scattered
6. **Secret management** - JWT_SECRET defined in middleware (security smell)
7. **No .env.example** - no template for environment variables
8. **No proper logging** - only morgan in dev mode
9. **Dual auth system** - JWT + Firebase mixed in middleware
10. **File structure inconsistency** - `controllers/config/db.js` violates architecture

---

## IMMEDIATE CRITICAL BUGS

1. **Line 13 & 231**: `Identifier 'dataDir' has already been declared` - CRASHES BACKEND
2. **Line 19 & 237**: `Identifier 'initialData' has already been declared` - CRASHES BACKEND
3. **Line 75 & 428**: `Identifier 'hasFirebaseConfig' has already been declared` - CRASHES BACKEND
4. **Line 123 & 476**: `Identifier 'dbApi' has already been declared` - CRASHES BACKEND
5. **Route ordering**: `GET /api/activities/recommendations` will never work because it's matched as `GET /api/activities/:id`

---

## PHASE EXECUTION PLAN

```
PHASE 1: Audit (COMPLETE - this document)
PHASE 2: Fix Backend Stability - Remove duplicates in db.js, fix crashes
PHASE 3: Standardize Architecture - Restructure server/ directory
PHASE 4: Authentication System - JWT + bcrypt production auth
PHASE 5: MongoDB Integration - Mongoose + Atlas
PHASE 6: User Profile Module
PHASE 7: Activities Module
PHASE 8: Communities Module
PHASE 9: Impact Dashboard
PHASE 10: Code Quality
PHASE 11: Recruiter Optimization