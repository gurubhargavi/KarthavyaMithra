
# KartavyaMithra

> Transforming Free Time Into Meaningful Social Impact

KartavyaMithra is a full-stack community engagement and volunteer management platform that connects students, volunteers, NGOs, and community leaders through meaningful social impact activities.

The platform enables users to discover volunteering opportunities, join communities, track contributions, earn recognition through gamification, and create measurable impact in society.

---

## Problem Statement

Many young people want to contribute to social causes but struggle to discover opportunities, connect with like-minded individuals, and track their impact.

Organizations and NGOs also face challenges in recruiting volunteers, managing events, and measuring community engagement.

KartavyaMithra bridges this gap by providing a centralized platform for volunteering, collaboration, and impact tracking.

---

## Key Features

### Volunteer Management
- Browse volunteer opportunities
- Register for activities
- Track participation history
- Monitor impact contributions

### Community Platform
- Join interest-based communities
- Connect with volunteers
- Create and manage communities
- Community activity feeds

### NGO & Organizer Dashboard
- Create volunteer activities
- Manage participants
- Approve volunteer contributions
- Track event analytics

### Impact Tracking
- Volunteer hours tracking
- Activity completion records
- Community contribution metrics
- Personal impact dashboard

### Gamification System
- Points and rewards
- Achievement badges
- Volunteer rankings
- Community leaderboards

### Authentication & Security
- Secure JWT Authentication
- Password hashing using bcrypt
- Protected API routes
- Role-Based Access Control (RBAC)

### Responsive Design
- Mobile-first design
- Tablet support
- Desktop optimization
- Accessible user interface

---

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas

### Authentication
- JWT (JSON Web Tokens)
- bcrypt.js

### Deployment
- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

### Development Tools
- Git
- GitHub
- VS Code
- Postman

---

## System Architecture

```text
Frontend (React + Vite)
        |
        v
REST API (Express.js)
        |
        v
Authentication Layer (JWT)
        |
        v
MongoDB Atlas Database
```

---

## Project Structure

```text
KartavyaMithra
│
├── client
│   ├── public
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── context
│   │   ├── hooks
│   │   ├── services
│   │   └── utils
│   └── package.json
│
├── server
│   ├── config
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── controllers
│   ├── services
│   └── server.js
│
└── README.md
```

---

## User Roles

### Volunteer
- Join activities
- Join communities
- Track progress
- Earn badges

### Community Leader
- Manage communities
- Organize activities
- Approve participation

### NGO
- Create campaigns
- Recruit volunteers
- Track impact metrics

### Admin
- Platform management
- User moderation
- Analytics monitoring

---

## Database Design

### Users Collection

```json
{
  "name": "Bhargavi",
  "email": "user@email.com",
  "password": "hashed_password",
  "role": "volunteer",
  "skills": [],
  "points": 0,
  "badges": []
}
```

### Activities Collection

```json
{
  "title": "Tree Plantation Drive",
  "description": "Community plantation activity",
  "date": "2026-07-15",
  "location": "Nellore",
  "participants": []
}
```

### Communities Collection

```json
{
  "name": "Green Warriors",
  "description": "Environmental community",
  "members": []
}
```

---

## Installation Guide

### Clone Repository

```bash
git clone https://github.com/gurubhargavi/KarthavyaMithra.git
```

### Navigate Into Project

```bash
cd KarthavyaMithra
```

---

## Backend Setup

```bash
cd server
npm install
```

Create `.env`

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

Start Backend

```bash
npm run dev
```

Backend Running At

```text
http://localhost:5000
```

---

## Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend Running At

```text
http://localhost:5173
```

---

## API Endpoints

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/profile
```

### Activities

```http
GET    /api/activities
POST   /api/activities
PUT    /api/activities/:id
DELETE /api/activities/:id
```

### Communities

```http
GET    /api/communities
POST   /api/communities
PUT    /api/communities/:id
DELETE /api/communities/:id
```

---

## Future Enhancements

- AI-powered volunteer recommendations
- Real-time notifications
- Event attendance verification
- Certificate generation
- Google Maps integration
- NGO verification system
- Mobile application
- Analytics dashboard
- Machine Learning impact insights

---

## Performance Goals

- Fast page load times
- Responsive UI across devices
- Secure authentication flow
- Scalable backend architecture
- Cloud-ready deployment

---

## Deployment

### Frontend
Deploy using Vercel

### Backend
Deploy using Render

### Database
MongoDB Atlas

---

## Screenshots

Add screenshots after deployment.

### Home Page

![Home](docs/home.png)

### Activities

![Activities](docs/activities.png)

### Dashboard

![Dashboard](docs/dashboard.png)

---

## Author

**Bhargavi**

Engineering Student | Full Stack Developer

GitHub:
https://github.com/gurubhargavi

---

## License

This project is licensed under the MIT License.