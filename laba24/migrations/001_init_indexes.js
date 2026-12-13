require('dotenv').config();
const { connectDB, closeDB } = require('../src/db');

async function migrate() {
  const db = await connectDB();
  const users = db.collection('users');
  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ name: 'text', email: 'text' });
  console.log('Migration 001_init_indexes completed');
  await closeDB();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
