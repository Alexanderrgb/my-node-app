require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, closeDB } = require('../src/db');

async function seed() {
  const db = await connectDB();
  const users = db.collection('users');
  const password = await bcrypt.hash('secret123', 10);

  await users.insertMany([
    {
      name: 'Иван Иванов',
      email: 'ivan@example.com',
      group_name: 'ББМО-01-23',
      age: 20,
      course: 2,
      role: 'admin',
      password,
      deleted_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    },
    {
      name: 'Мария Петрова',
      email: 'maria@example.com',
      group_name: 'ББМО-01-23',
      age: 21,
      course: 2,
      role: 'user',
      password,
      deleted_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    },
  ]);

  console.log('Seed completed');
  await closeDB();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
