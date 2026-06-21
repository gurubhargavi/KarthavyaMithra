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