// Problem 1: MongoDB Native Driver CRUD Script
// Run: node 01-native-crud/crud.js  (needs MONGODB_URI in .env or the environment)
import 'dotenv/config';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI. Copy .env.example to .env and set it.');
  process.exit(1);
}

const client = new MongoClient(uri);

function step(title) {
  console.log(`\n=== ${title} ===`);
}

try {
  await client.connect();
  step('1. Connected');
  console.log('Connected to MongoDB.');

  const db = client.db(); // db name comes from the URI, e.g. .../hw12
  const users = db.collection('users');

  // Start from a clean slate so the script is re-runnable.
  await users.deleteMany({});

  step('2/3. insertMany 5 users');
  const insertResult = await users.insertMany([
    { name: 'Alice', email: 'alice@example.com', age: 24, role: 'student' },
    { name: 'Bob', email: 'bob@example.com', age: 17, role: 'student' },
    { name: 'Carol', email: 'carol@example.com', age: 31, role: 'mentor' },
    { name: 'Dave', email: 'dave@example.com', age: 45, role: 'admin' },
    { name: 'Eve', age: 19, role: 'student' }, // intentionally no email
  ]);
  console.log(`Inserted ${insertResult.insertedCount} users.`);
  console.log('Inserted ids:', Object.values(insertResult.insertedIds).map(String));

  step('4a. Query: age >= 18');
  const adults = await users.find({ age: { $gte: 18 } }).toArray();
  console.log(adults.map((u) => `${u.name} (${u.age})`));

  step('4b. Query: role in [student, mentor]');
  const studentsAndMentors = await users
    .find({ role: { $in: ['student', 'mentor'] } })
    .toArray();
  console.log(studentsAndMentors.map((u) => `${u.name} (${u.role})`));

  step('4c. Query: email exists');
  const withEmail = await users.find({ email: { $exists: true } }).toArray();
  console.log(withEmail.map((u) => `${u.name} <${u.email}>`));

  step('5. updateOne with $set');
  const updateResult = await users.updateOne(
    { email: 'bob@example.com' },
    { $set: { age: 18, role: 'student' } }
  );
  console.log(`matched=${updateResult.matchedCount}, modified=${updateResult.modifiedCount}`);
  console.log('Bob is now:', await users.findOne({ email: 'bob@example.com' }));

  step('6. deleteOne test user');
  const deleteResult = await users.deleteOne({ name: 'Eve' });
  console.log(`deleted=${deleteResult.deletedCount}`);
  console.log(`Remaining users: ${await users.countDocuments()}`);

  // --- Extra credit: unique index on email + duplicate insert demo ---
  step('Extra: unique index on email');
  // Sparse so the index ignores docs without an email field.
  const indexName = await users.createIndex({ email: 1 }, { unique: true, sparse: true });
  console.log(`Created index: ${indexName}`);

  step('Extra: attempt duplicate email insert');
  try {
    await users.insertOne({ name: 'Alice Clone', email: 'alice@example.com', age: 99 });
    console.log('Unexpected: duplicate insert succeeded!');
  } catch (err) {
    // MongoServerError with code 11000 = duplicate key
    console.log(`Insert rejected as expected. code=${err.code}`);
    console.log(`Message: ${err.message}`);
  }
} catch (err) {
  console.error('Script failed:', err);
  process.exitCode = 1;
} finally {
  // 8. Always close the connection, even if a step above threw.
  await client.close();
  console.log('\nConnection closed.');
}
