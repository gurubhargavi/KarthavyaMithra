🌍 KartavyaMithra – AI-Powered Community Engagement & Volunteering Platform

"Transforming Responsibility into Meaningful Social Impact."

KartavyaMithra is a full-stack MERN web application that connects volunteers, NGOs, and community leaders through a centralized platform. It helps users discover volunteering opportunities, join communities, participate in social activities, track their impact, and build a digital portfolio of their contributions.

📖 About the Project

The name KartavyaMithra comes from two Sanskrit words:

Kartavya – Duty / Responsibility
Mithra – Friend / Companion

Together, KartavyaMithra means:

"A Friend in Fulfilling Responsibilities."

Our mission is to encourage people—especially students and young professionals—to make meaningful use of their free time by participating in volunteer activities that create a positive impact on society.

🚀 Problem Statement

Many people want to contribute to society but face several challenges:

📱 Most people spend their free time on mobile phones instead of meaningful community activities.
🤝 Students and volunteers struggle to find genuine volunteering opportunities.
🏢 NGOs and community leaders find it difficult to reach dedicated volunteers.
🔗 There is no centralized platform connecting volunteers, NGOs, and communities.
🏆 Volunteer contributions are rarely tracked or recognized.
💡 Our Solution

KartavyaMithra provides a single platform where users can:

Discover volunteering opportunities based on their interests.
Join communities and participate in activities.
Connect with NGOs and community leaders.
Track volunteer hours, achievements, badges, and impact.
Receive AI-powered recommendations for suitable communities and activities.
✨ Key Features
👤 User Authentication
Secure Registration & Login
JWT Authentication
Password Encryption using bcrypt
User Profile Management
🤝 Communities
Browse Communities
Join / Leave Communities
Community Categories
Community Discussions
📅 Activities
Discover Volunteer Activities
Search & Filter Activities
Join / Leave Activities
Activity Details
📊 Dashboard
Volunteer Statistics
Impact Summary
Achievement Progress
Activity History
🏆 Impact Tracking
Volunteer Hours
Achievement Badges
Rankings
Digital Social Portfolio
🤖 AI Volunteer Assistant
Guides users through the platform
Recommends communities
Suggests volunteer activities
Helps users understand platform features
🛠 Tech Stack
Frontend
React.js
Vite
Tailwind CSS
Framer Motion
Recharts
Lucide React
Backend
Node.js
Express.js
JWT Authentication
bcrypt.js
Firebase Admin
Database
MongoDB
MongoMemoryServer (Development)
MongoDB Atlas (Production Ready)
🏗 Architecture
React Frontend
        │
        ▼
 REST API (Express.js)
        │
        ▼
 Authentication (JWT)
        │
        ▼
 MongoDB Database
📂 Project Structure
KartavyaMithra
│
├── client
│   ├── components
│   ├── pages
│   ├── context
│   ├── services
│   └── assets
│
├── server
│   ├── controllers
│   ├── routes
│   ├── models
│   ├── middlewares
│   ├── config
│   └── data
│
└── README.md
🔒 Authentication Flow
User registers or logs in.
Password is securely hashed using bcrypt.
JWT token is generated after successful authentication.
Protected routes require a valid JWT.
User remains logged in until logout.
🌟 Why KartavyaMithra?
Encourages meaningful use of free time.
Bridges the gap between volunteers and NGOs.
Promotes social responsibility.
Builds a verified volunteer portfolio.
Uses AI to provide personalized recommendations.
👥 Target Audience
Students
Volunteers
NGOs
Community Leaders
Educational Institutions
Social Organizations
📈 Future Enhancements
Google Gemini AI Integration
Real-time Notifications
Event Calendar Integration
Mobile Application
Certificate Generation
Volunteer Leaderboards
Multi-language Support
Donation & Fundraising Module
🚀 Installation
Clone the Repository
git clone https://github.com/your-username/KartavyaMithra.git
Frontend
cd client
npm install
npm run dev
Backend
cd server
npm install
npm run dev

🎯 Project Highlights
Full Stack MERN Application
JWT Authentication
RESTful APIs
Responsive UI
AI-Based Volunteer Recommendations
Community Management
Activity Management
Impact Tracking
Modern Dashboard
Clean Architecture
👨‍💻 Developed By

GuruBhargavi Jorepalli

Engineering Student 

⭐ If you like this project

Give this repository a ⭐ on GitHub and help spread the idea of meaningful community engagement!
