const { MongoClient } = require('mongodb');

let client = null;
let db = null;
let memoryServer = null;

const DB_NAME = process.env.DB_NAME || 'bbmo_01_23';

async function connectDB(uri) {
  if (db) return db;

  let mongoUri = uri || process.env.MONGO_URI || 'mongodb://localhost:27017';

  if (process.env.USE_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
  }

  client = new MongoClient(mongoUri);
  await client.connect();
  db = client.db(DB_NAME);

  // Ensure indexes
  const users = db.collection('users');
  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ name: 'text', email: 'text' });

  return db;
}

function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB first.');
  }
  return db;
}

async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, getDB, closeDB, DB_NAME };
