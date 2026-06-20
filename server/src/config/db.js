const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
require('dotenv').config();

let db;
let isFirebase = false;

// Path for local database fallback
const dbPath = path.join(__dirname, '..', 'data', 'db.json');

// Ensure data folder exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initial mockup data
const initialData = {
  users: [
    {
      uid: "user-1",
      email: "leader@kartavya.org",
      passwordHash: "$2a$10$X8Ld12K/f2wJ.BSc4h1vOe2M9v2u9W2f.K61hQ6yv/3p5q0K1L5i2",
      name: "Aditya Sharma",
      bio: "Youth Community Leader passionate about education and rural development.",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
      skills: ["Teaching", "Public Speaking", "Event Management"],
      interests: ["Education", "Rural Development", "Sports"],
      role: "Community Leader",
      rank: "Gold",
      badges: ["Community Starter", "Education Mentor", "Consistency Star"],
      impactScore: 420,
      volunteerHours: 35
    },
    {
      uid: "user-2",
      email: "ngo@impact.org",
      passwordHash: "$2a$10$X8Ld12K/f2wJ.BSc4h1vOe2M9v2u9W2f.K61hQ6yv/3p5q0K1L5i2",
      name: "Green Earth NGO",
      bio: "An organization dedicated to environmental sustainability and conservation efforts.",
      avatar: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=150",
      skills: ["Environmental Science", "Afforestation", "Waste Management"],
      interests: ["Environment", "Technology"],
      role: "NGO",
      rank: "Platinum",
      badges: ["Volunteer Hero", "Green Champion", "Impact Leader"],
      impactScore: 850,
      volunteerHours: 120
    },
    {
      uid: "user-3",
      email: "volunteer@gmail.com",
      passwordHash: "$2a$10$X8Ld12K/f2wJ.BSc4h1vOe2M9v2u9W2f.K61hQ6yv/3p5q0K1L5i2",
      name: "Rohan Patel",
      bio: "Undergrad student looking to contribute to local clean-up and teaching initiatives.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      skills: ["Basic Coding", "Mentoring"],
      interests: ["Education", "Environment", "Health"],
      role: "User",
      rank: "Silver",
      badges: ["Volunteer Hero"],
      impactScore: 180,
      volunteerHours: 15
    }
  ],
  communities: [],
  activities: [],
  participations: [],
  notifications: [],
  achievements: []
};

// Check if Firebase Service Account credentials are provided in .env
const hasFirebaseConfig = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_PROJECT_ID;

if (hasFirebaseConfig) {
  try {
    let serviceAccount;
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    }

    admin.initializeApp({
      credential: serviceAccount ? admin.credential.cert(serviceAccount) : admin.credential.applicationDefault(),
      databaseURL: process.env.FIREBASE_DATABASE_URL
    });

    db = admin.firestore();
    isFirebase = true;
    console.log("Database initialized in FIREBASE mode.");
  } catch (error) {
    console.error("Failed to initialize Firebase Admin SDK, falling back to Local JSON database.", error);
    setupLocalDb();
  }
} else {
  console.log("No Firebase config detected. Initializing database in LOCAL MOCK mode.");
  setupLocalDb();
}

function setupLocalDb() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
  }
  isFirebase = false;
}

// Local File Helper Functions
function readLocalDb() {
  try {
    const raw = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return initialData;
  }
}

function writeLocalDb(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
}

// Unified Database API
const dbApi = {
  isFirebase: () => isFirebase,

  getCollection: async (collectionName) => {
    if (isFirebase) {
      const snapshot = await db.collection(collectionName).get();
      const list = [];
      snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list;
    } else {
      const data = readLocalDb();
      return data[collectionName] || [];
    }
  },

  getDocument: async (collectionName, docId) => {
    if (isFirebase) {
      const doc = await db.collection(collectionName).doc(docId).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    } else {
      const data = readLocalDb();
      const list = data[collectionName] || [];
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      return list.find(item => item[keyField] === docId) || null;
    }
  },

  setDocument: async (collectionName, docId, docData) => {
    if (isFirebase) {
      await db.collection(collectionName).doc(docId).set(docData, { merge: true });
      return { id: docId, ...docData };
    } else {
      const data = readLocalDb();
      if (!data[collectionName]) data[collectionName] = [];
      
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      const idx = data[collectionName].findIndex(item => item[keyField] === docId);
      
      const newDoc = { [keyField]: docId, ...docData };
      if (idx !== -1) {
        data[collectionName][idx] = { ...data[collectionName][idx], ...docData };
      } else {
        data[collectionName].push(newDoc);
      }
      writeLocalDb(data);
      return newDoc;
    }
  },

  addDocument: async (collectionName, docData) => {
    if (isFirebase) {
      const docRef = await db.collection(collectionName).add(docData);
      return { id: docRef.id, ...docData };
    } else {
      const data = readLocalDb();
      if (!data[collectionName]) data[collectionName] = [];
      
      const id = `${collectionName.slice(0, 3)}-${Date.now()}`;
      const newDoc = { id, ...docData };
      data[collectionName].push(newDoc);
      writeLocalDb(data);
      return newDoc;
    }
  },

  updateDocument: async (collectionName, docId, docData) => {
    if (isFirebase) {
      await db.collection(collectionName).doc(docId).update(docData);
      return { id: docId, ...docData };
    } else {
      const data = readLocalDb();
      const list = data[collectionName] || [];
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      const idx = list.findIndex(item => item[keyField] === docId);
      
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...docData };
        writeLocalDb(data);
        return list[idx];
      }
      throw new Error(`Document with id ${docId} not found in ${collectionName}`);
    }
  },

  deleteDocument: async (collectionName, docId) => {
    if (isFirebase) {
      await db.collection(collectionName).doc(docId).delete();
      return true;
    } else {
      const data = readLocalDb();
      const list = data[collectionName] || [];
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      const filtered = list.filter(item => item[keyField] !== docId);
      data[collectionName] = filtered;
      writeLocalDb(data);
      return true;
    }
  },

  queryCollection: async (collectionName, filterFn) => {
    const list = await dbApi.getCollection(collectionName);
    return list.filter(filterFn);
  }
};

module.exports = dbApi;

// Ensure data folder exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initial mockup data
const initialData = {
  users: [
    {
      uid: "user-1",
      email: "leader@kartavya.org",
      passwordHash: "$2a$10$X8Ld12K/f2wJ.BSc4h1vOe2M9v2u9W2f.K61hQ6yv/3p5q0K1L5i2",
      name: "Aditya Sharma",
      bio: "Youth Community Leader passionate about education and rural development.",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
      skills: ["Teaching", "Public Speaking", "Event Management"],
      interests: ["Education", "Rural Development", "Sports"],
      role: "Community Leader",
      rank: "Gold",
      badges: ["Community Starter", "Education Mentor", "Consistency Star"],
      impactScore: 420,
      volunteerHours: 35
    },
    {
      uid: "user-2",
      email: "ngo@impact.org",
      passwordHash: "$2a$10$X8Ld12K/f2wJ.BSc4h1vOe2M9v2u9W2f.K61hQ6yv/3p5q0K1L5i2",
      name: "Green Earth NGO",
      bio: "An organization dedicated to environmental sustainability and conservation efforts.",
      avatar: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=150",
      skills: ["Environmental Science", "Afforestation", "Waste Management"],
      interests: ["Environment", "Technology"],
      role: "NGO",
      rank: "Platinum",
      badges: ["Volunteer Hero", "Green Champion", "Impact Leader"],
      impactScore: 850,
      volunteerHours: 120
    },
    {
      uid: "user-3",
      email: "volunteer@gmail.com",
      passwordHash: "$2a$10$X8Ld12K/f2wJ.BSc4h1vOe2M9v2u9W2f.K61hQ6yv/3p5q0K1L5i2",
      name: "Rohan Patel",
      bio: "Undergrad student looking to contribute to local clean-up and teaching initiatives.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      skills: ["Basic Coding", "Mentoring"],
      interests: ["Education", "Environment", "Health"],
      role: "User",
      rank: "Silver",
      badges: ["Volunteer Hero"],
      impactScore: 180,
      volunteerHours: 15
    }
  ],
  communities: [
    {
      id: "community-1",
      name: "Green Warriors Guild",
      description: "A community for planting trees, cleaning beaches, and running eco-awareness workshops.",
      category: "Environment",
      bannerUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600",
      createdBy: "user-2",
      membersCount: 24,
      members: ["user-1", "user-2", "user-3"],
      leaders: ["user-2"],
      discussions: [
        {
          id: "dsc-1",
          userId: "user-1",
          userName: "Aditya Sharma",
          userAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
          content: "Hey team! Do we have enough gloves for the cleanup event on Saturday?",
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
        },
        {
          id: "dsc-2",
          userId: "user-2",
          userName: "Green Earth NGO",
          userAvatar: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=150",
          content: "Yes Aditya, we ordered 30 extra pairs yesterday. They should be delivered by Friday!",
          createdAt: new Date(Date.now() - 3600000).toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: "community-2",
      name: "Teach for Tomorrow",
      description: "Mentoring and teaching kids in underserved community centers and rural schools.",
      category: "Education",
      bannerUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600",
      createdBy: "user-1",
      membersCount: 18,
      members: ["user-1", "user-3"],
      leaders: ["user-1"],
      discussions: [
        {
          id: "dsc-3",
          userId: "user-3",
          userName: "Rohan Patel",
          userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
          content: "Does anyone have the Math textbook chapter 5 syllabus? Preparing slides for tutoring.",
          createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    },
    {
      id: "community-3",
      name: "Tech4Good Labs",
      description: "Using technology, coding, and design to solve challenges for local NGOs and social issues.",
      category: "Technology",
      bannerUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600",
      createdBy: "user-2",
      membersCount: 12,
      members: ["user-2", "user-3"],
      leaders: ["user-2"],
      discussions: [],
      createdAt: new Date().toISOString()
    }
  ],
  activities: [
    {
      id: "activity-1",
      title: "Mega Tree Plantation Drive",
      description: "Planting 100 saplings in the urban park block. Join us for a green tomorrow!",
      date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      location: "Central Urban Park, Sector 4",
      organizerId: "user-2",
      category: "Tree Plantation",
      participants: ["user-1", "user-3"],
      maxParticipants: 30,
      status: "upcoming",
      treesPlanted: 100,
      teachingHours: 0
    },
    {
      id: "activity-2",
      title: "Math & Science Weekend Tutoring",
      description: "Tutor high school children in the basic science concepts. Notes will be provided.",
      date: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
      location: "Asha Community Center, West Gate",
      organizerId: "user-1",
      category: "Teaching Children",
      participants: ["user-3"],
      maxParticipants: 10,
      status: "upcoming",
      treesPlanted: 0,
      teachingHours: 4
    },
    {
      id: "activity-3",
      title: "Community Cleaning & Waste Segregation",
      description: "Help clean up local market waste and educate shopkeepers on recycling techniques.",
      date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      location: "Main Market Square",
      organizerId: "user-2",
      category: "Community Clean-up",
      participants: ["user-3"],
      maxParticipants: 20,
      status: "completed",
      treesPlanted: 0,
      teachingHours: 0
    }
  ],
  participations: [
    {
      id: "part-1",
      userId: "user-3",
      activityId: "activity-3",
      status: "completed",
      hoursLogged: 4,
      feedback: "Great experience cleaning the market!"
    }
  ],
  notifications: [
    {
      id: "notif-1",
      recipientId: "user-3",
      title: "Welcome to KartavyaMithra!",
      message: "Start exploring communities and activities to make an impact.",
      type: "new_event",
      read: false,
      createdAt: new Date().toISOString()
    }
  ],
  achievements: [
    { id: "badge-1", name: "Community Starter", description: "Created or joined your first community.", icon: "Users" },
    { id: "badge-2", name: "Volunteer Hero", description: "Completed at least 3 activities.", icon: "Heart" },
    { id: "badge-3", name: "Impact Leader", description: "Logged over 50 service hours.", icon: "Award" },
    { id: "badge-4", name: "Green Champion", description: "Planted 10 or more trees.", icon: "Leaf" },
    { id: "badge-5", name: "Education Mentor", description: "Taught children for over 10 hours.", icon: "BookOpen" },
    { id: "badge-6", name: "Consistency Star", description: "Participated in events 4 weeks in a row.", icon: "Sparkles" }
  ]
};

// Check if Firebase Service Account credentials are provided in .env
const hasFirebaseConfig = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_PROJECT_ID;

if (hasFirebaseConfig) {
  try {
    let serviceAccount;
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    }

    admin.initializeApp({
      credential: serviceAccount ? admin.credential.cert(serviceAccount) : admin.credential.applicationDefault(),
      databaseURL: process.env.FIREBASE_DATABASE_URL
    });

    db = admin.firestore();
    isFirebase = true;
    console.log("Database initialized in FIREBASE mode.");
  } catch (error) {
    console.error("Failed to initialize Firebase Admin SDK, falling back to Local JSON database.", error);
    setupLocalDb();
  }
} else {
  console.log("No Firebase config detected. Initializing database in LOCAL MOCK mode.");
  setupLocalDb();
}

function setupLocalDb() {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
  }
  isFirebase = false;
}

// Local File Helper Functions
function readLocalDb() {
  try {
    const raw = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return initialData;
  }
}

function writeLocalDb(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
}

// Unified Database API
const dbApi = {
  isFirebase: () => isFirebase,

  getCollection: async (collectionName) => {
    if (isFirebase) {
      const snapshot = await db.collection(collectionName).get();
      const list = [];
      snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
      return list;
    } else {
      const data = readLocalDb();
      return data[collectionName] || [];
    }
  },

  getDocument: async (collectionName, docId) => {
    if (isFirebase) {
      const doc = await db.collection(collectionName).doc(docId).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    } else {
      const data = readLocalDb();
      const list = data[collectionName] || [];
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      return list.find(item => item[keyField] === docId) || null;
    }
  },

  setDocument: async (collectionName, docId, docData) => {
    if (isFirebase) {
      await db.collection(collectionName).doc(docId).set(docData, { merge: true });
      return { id: docId, ...docData };
    } else {
      const data = readLocalDb();
      if (!data[collectionName]) data[collectionName] = [];
      
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      const idx = data[collectionName].findIndex(item => item[keyField] === docId);
      
      const newDoc = { [keyField]: docId, ...docData };
      if (idx !== -1) {
        data[collectionName][idx] = { ...data[collectionName][idx], ...docData };
      } else {
        data[collectionName].push(newDoc);
      }
      writeLocalDb(data);
      return newDoc;
    }
  },

  addDocument: async (collectionName, docData) => {
    if (isFirebase) {
      const docRef = await db.collection(collectionName).add(docData);
      return { id: docRef.id, ...docData };
    } else {
      const data = readLocalDb();
      if (!data[collectionName]) data[collectionName] = [];
      
      const id = `${collectionName.slice(0, 3)}-${Date.now()}`;
      const newDoc = { id, ...docData };
      data[collectionName].push(newDoc);
      writeLocalDb(data);
      return newDoc;
    }
  },

  updateDocument: async (collectionName, docId, docData) => {
    if (isFirebase) {
      await db.collection(collectionName).doc(docId).update(docData);
      return { id: docId, ...docData };
    } else {
      const data = readLocalDb();
      const list = data[collectionName] || [];
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      const idx = list.findIndex(item => item[keyField] === docId);
      
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...docData };
        writeLocalDb(data);
        return list[idx];
      }
      throw new Error(`Document with id ${docId} not found in ${collectionName}`);
    }
  },

  deleteDocument: async (collectionName, docId) => {
    if (isFirebase) {
      await db.collection(collectionName).doc(docId).delete();
      return true;
    } else {
      const data = readLocalDb();
      const list = data[collectionName] || [];
      const keyField = collectionName === 'users' ? 'uid' : 'id';
      const filtered = list.filter(item => item[keyField] !== docId);
      data[collectionName] = filtered;
      writeLocalDb(data);
      return true;
    }
  },

  queryCollection: async (collectionName, filterFn) => {
    // In firebase we do full query on client or load all and filter in memory
    // For general simplicity, we load collection and apply local filter
    const list = await dbApi.getCollection(collectionName);
    return list.filter(filterFn);
  }
};

module.exports = dbApi;
