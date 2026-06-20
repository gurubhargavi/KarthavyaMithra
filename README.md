# KartavyaMithra - Youth Social Impact Platform

> **Tagline:** "Transforming Free Time Into Meaningful Social Impact"

**KartavyaMithra** is a youth-centric community and social impact collaboration ecosystem designed to transform screen time into real-world social upliftment. The platform connects youth volunteers, student leaders, and NGOs to collaborate on tree plantation drives, blood donations, tutoring, clean-ups, and technology assistance programs.

---

## 🎨 Theme & Premium Design System

Inspired by modern design interfaces (Linear, Headspace, Notion), the platform features a warm, minimalist, and highly human-centered palette:
- **Background:** `#FAF7F2` (Warm linen canvas)
- **Primary Accent:** `#C96A28` (Terracotta orange for active buttons, branding, and emphasis)
- **Secondary Accent:** `#8B5E3C` (Clay brown for borders and secondary controls)
- **Dark Text:** `#2D2A26` (Charcoal brown for premium readability)
- **Accent Cream:** `#E8DCCF` (Warm cream for hover states and card backgrounds)
- **White:** `#FFFFFF` (Pure white for floating layouts)
- **Typography:**
  - Headings: `Playfair Display` (Elegant serif)
  - Body: `Inter` (Sleek sans-serif)

---

## ⚙️ Core Technical Features

1. **Dual-Mode Data & Mock Engine:**
   To make this repository instantly reviewable and testable without setting up external accounts, it operates in a dual database state.
   - **Production Mode:** Connects to Firebase Authentication and Firestore.
   - **Mock Mode (Default Fallback):** Activates automatically if Firebase variables are not set. It uses a local JSON-based datastore file (`server/data/db.json`) and signs local JWT tokens via `bcryptjs` and `jsonwebtoken`. This allows developers, recruiters, or hackathon judges to clone and run the app immediately with zero configuration!

2. **Smart Recommendation Matchmaker:**
   A client-side recommendation engine matching user interests, user skills, and community categories to upcoming volunteer opportunities.

3. **Gamification & Ranks:**
   Enrolls volunteers into rank tiers based on their contributions:
   - **Bronze:** (0-100 pts)
   - **Silver:** (101-300 pts)
   - **Gold:** (301-600 pts)
   - **Platinum:** (601+ pts)
   - **Formula:** `Impact Points = (Volunteer Hours * 10) + (Activities Completed * 20) + (Community Creation * 50)`
   - **Badges:** Earn specific badges like *Green Champion* (for planting trees) or *Education Mentor* (for tutoring children) when activities are approved by organizers.

4. **NGO Collaboration Center:**
   NGO profiles get access to specialized dashboard tabs to create activities, post volunteer tasks, monitor enrollments, approve logged service hours, and view aggregated metrics (e.g. trees planted, teaching hours completed).

5. **Security & Role-Based Access Controls:**
   Token-based verification restricts specific routes (like creating/completing activities) to users with `NGO`, `Community Leader`, or `Admin` authorization credentials.

---

## 🏗️ Architecture Design

```mermaid
graph TD
    %% Frontend Layer
    subgraph Client [Vite + React.js Frontend]
        App[App.jsx Routing]
        AuthCtx[AuthContext Session]
        NotifCtx[NotificationsContext]
        Navbar[Premium Navbar]
        Home[Home.jsx Page]
        Dash[Dashboard.jsx Page]
        Comm[Communities.jsx Hub]
        Act[Activities.jsx Portal]
        Imp[Impact.jsx Charts]
        Prof[Profile.jsx Settings]
    end

    %% Network API Layer
    Client -- Fetch API + JWT Headers --> API[Express.js Gateway]

    %% Backend Layer
    subgraph Server [Node.js + Express.js Backend]
        Router[API Route Controllers]
        AuthMW[Auth & Role Middlewares]
        DBConfig[db.js Dual Mode Connector]
    end

    API --> Router
    Router --> AuthMW
    AuthMW --> DBConfig

    %% Storage Layer
    subgraph Storage [Storage Engine]
        Firestore[(Firebase Firestore)]
        MockDB[(Local db.json Database)]
    end

    DBConfig -- "If env variables present" --> Firestore
    DBConfig -- "Fallback if env empty" --> MockDB
```

---

## 📂 Project Structure

```
KartavyaMithra/
├── client/                     # Vite + React Frontend
│   ├── public/
│   │   └── assets/             # Generated illustrations (students, volunteers)
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx      # Sticky navbar with mobile drawers and notifications
│   │   ├── context/
│   │   │   ├── AuthContext.jsx # Auth state, credentials & Google login flow
│   │   │   └── NotificationsContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx        # Landing page with stats, mission, and CTA
│   │   │   ├── Dashboard.jsx   # Stats widgets, schedules & NGO manager tabs
│   │   │   ├── Communities.jsx # Filterable social groups
│   │   │   ├── Activities.jsx  # Volunteer enrollments, creations & completions
│   │   │   ├── Impact.jsx      # Recharts visualizations, gamification & leaderboards
│   │   │   ├── Profile.jsx     # Tag editor for skills/interests & badges overview
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── utils/
│   │   │   └── api.js          # Unified fetch services wrapper
│   │   ├── App.jsx             # Main Router and protected route guards
│   │   ├── index.css           # Tailwind v4 imports, global font family rules
│   │   └── main.jsx
│   ├── postcss.config.js       # PostCSS Tailwind wrapper
│   └── package.json
│
└── server/                     # Node.js + Express Backend
    ├── config/
    │   └── db.js               # Firebase and local JSON storage fallback router
    ├── middleware/
    │   └── auth.js             # JWT decoder & permission checks
    ├── routes/
    │   ├── auth.js             # Signin, profile updates, and syncing
    │   ├── communities.js      # Community join, leave, list, search
    │   ├── activities.js       # Activity registers, completions, recommendations
    │   ├── ngo.js              # NGO metrics & hour approvals
    │   ├── leaderboard.js      # Aggregates scores for volunteer tables
    │   └── notifications.js    # Unread counters
    ├── data/
    │   └── db.json             # Autogenerated mock datastore
    ├── server.js               # Express configurations & healthy checks
    └── package.json
```

---

## 🚀 Installation & Local Running

### Prerequisites
- [Node.js](https://nodejs.org/) installed (v16+ recommended)

### 1. Start the Backend Server
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the server:
   ```bash
   npm start
   ```
   *The console will log:*
   ```text
   ===================================================
    KartavyaMithra Backend Server running on port 5000
   ===================================================
   ```
   *(It will automatically create `server/data/db.json` preloaded with mock users, communities, and activities. You do not need to configure anything else to test locally!)*

### 2. Start the Frontend Client
1. Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Run in development mode:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:5173`

---

## 👤 Verification Credentials (Instant Login)

Use these accounts preloaded in mock mode to explore different platform user privileges:

| Email | Password | Role / Account Type | Key Action |
| :--- | :--- | :--- | :--- |
| `volunteer@gmail.com` | `password123` | **Volunteer (User)** | Enroll in activities, join communities, level up ranks. |
| `leader@kartavya.org` | `password123` | **Community Leader** | Create communities, host activities. |
| `ngo@impact.org` | `password123` | **NGO Organization** | Host activities, approve volunteer hours, check metrics. |

*(Or register a brand new account and select your role!)*

---

## 🌍 Connecting Production Firebase (Optional)

To switch the platform to live production data, create a `.env` file in the `server` directory with your Firebase Admin Service credentials:
```env
PORT=5000
FIREBASE_SERVICE_ACCOUNT_JSON='{ "type": "service_account", "project_id": "your-id", ... }'
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
JWT_SECRET=use-a-strong-secret-key
```

And configure your frontend API URL inside the `client` directory using a `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```
