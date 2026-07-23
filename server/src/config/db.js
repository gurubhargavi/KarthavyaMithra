const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Community = require('../models/Community');
const Activity = require('../models/Activity');
const Participation = require('../models/Participation');
const Notification = require('../models/Notification');
require('dotenv').config();

const modelMap = {
  users: User,
  communities: Community,
  activities: Activity,
  participations: Participation,
  notifications: Notification
};

const connectDb = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kartavyamithra';
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB successfully.');
    await seedDatabase();
  } catch (err) {
    console.warn(`Failed to connect to MongoDB at ${mongoUri}: ${err.message}`);
    console.log('Falling back to MongoMemoryServer (In-Memory Database) for development...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      console.log(`MongoMemoryServer started at: ${inMemoryUri}`);
      await mongoose.connect(inMemoryUri);
      console.log('Connected to MongoMemoryServer successfully.');
      await seedDatabase();
    } catch (memErr) {
      console.error('Failed to initialize MongoMemoryServer:', memErr.message);
      process.exit(1);
    }
  }
};

const seedDatabase = async () => {
  try {
    const dbPath = path.join(__dirname, '..', 'data', 'db.json');
    if (!fs.existsSync(dbPath)) {
      console.log(`db.json not found at ${dbPath}, skipping seed.`);
      return;
    }

    const raw = fs.readFileSync(dbPath, 'utf8');
    const data = JSON.parse(raw);

    // Seed users
    if (data.users && (await User.countDocuments()) === 0) {
      console.log('Seeding users to MongoDB...');
      await User.insertMany(data.users);
    }

    // Seed communities
    if (data.communities && (await Community.countDocuments()) === 0) {
      console.log('Seeding communities to MongoDB...');
      await Community.insertMany(data.communities);
    }

    // Seed activities
    if (data.activities && (await Activity.countDocuments()) === 0) {
      console.log('Seeding activities to MongoDB...');
      await Activity.insertMany(data.activities);
    }

    // Seed participations
    if (data.participations && (await Participation.countDocuments()) === 0) {
      console.log('Seeding participations to MongoDB...');
      await Participation.insertMany(data.participations);
    }

    // Seed notifications
    if (data.notifications && (await Notification.countDocuments()) === 0) {
      console.log('Seeding notifications to MongoDB...');
      await Notification.insertMany(data.notifications);
    }

    console.log('Database seeding checks completed successfully.');
  } catch (err) {
    console.error('Database seeding failed:', err.message);
  }
};

const dbApi = {
  isFirebase: () => false,

  getCollection: async (collectionName) => {
    const Model = modelMap[collectionName];
    if (!Model) return [];
    return await Model.find({}).lean();
  },

  getDocument: async (collectionName, docId) => {
    const Model = modelMap[collectionName];
    if (!Model) return null;
    const keyField = collectionName === 'users' ? 'uid' : 'id';
    return await Model.findOne({ [keyField]: docId }).lean();
  },

  setDocument: async (collectionName, docId, docData) => {
    const Model = modelMap[collectionName];
    if (!Model) return null;
    const keyField = collectionName === 'users' ? 'uid' : 'id';
    
    let doc = await Model.findOne({ [keyField]: docId });
    if (doc) {
      Object.assign(doc, docData);
      await doc.save();
    } else {
      doc = new Model({ [keyField]: docId, ...docData });
      await doc.save();
    }
    return doc.toObject();
  },

  addDocument: async (collectionName, docData) => {
    const Model = modelMap[collectionName];
    if (!Model) return null;
    const keyField = collectionName === 'users' ? 'uid' : 'id';
    
    if (!docData[keyField]) {
      docData[keyField] = `${collectionName.slice(0, 3)}-${Date.now()}`;
    }
    const doc = new Model(docData);
    await doc.save();
    return doc.toObject();
  },

  updateDocument: async (collectionName, docId, docData) => {
    const Model = modelMap[collectionName];
    if (!Model) return null;
    const keyField = collectionName === 'users' ? 'uid' : 'id';
    
    const doc = await Model.findOne({ [keyField]: docId });
    if (!doc) {
      throw new Error(`Document with id ${docId} not found in ${collectionName}`);
    }
    Object.assign(doc, docData);
    await doc.save();
    return doc.toObject();
  },

  deleteDocument: async (collectionName, docId) => {
    const Model = modelMap[collectionName];
    if (!Model) return false;
    const keyField = collectionName === 'users' ? 'uid' : 'id';
    await Model.deleteOne({ [keyField]: docId });
    return true;
  },

  queryCollection: async (collectionName, filterFn) => {
    const list = await dbApi.getCollection(collectionName);
    return list.filter(filterFn);
  }
};

module.exports = dbApi;
module.exports.connectDb = connectDb;
