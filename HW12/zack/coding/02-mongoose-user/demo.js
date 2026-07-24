// Problem 2: demo of the Mongoose User model.
// Run: node 02-mongoose-user/demo.js
import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from './user.model.js';

function step(title) {
  console.log(`\n=== ${title} ===`);
}

await mongoose.connect(process.env.MONGODB_URI);
console.log('Connected via Mongoose.');

try {
  await User.deleteMany({}); // re-runnable
  await User.syncIndexes(); // make sure the unique email index actually exists

  step('1. Create 3 valid users');
  const [alice, bob, carol] = await User.create([
    { name: 'Alice', email: 'ALICE@Example.com', age: 24, role: 'mentor', tags: ['js', 'db'] },
    { name: 'Bob', email: 'bob@example.com', tags: ['react'] }, // age/role use defaults
    { name: 'Carol', email: 'carol@example.com', age: 31, profile: { bio: 'Loves MongoDB' } },
  ]);
  console.log('Created:', [alice, bob, carol].map((u) => u.displayName));
  console.log('Note: email was lowercased ->', alice.email);
  console.log('Defaults applied -> Bob age:', bob.age, 'role:', bob.role);

  step('2. Validation errors with invalid data');
  try {
    await User.create({ name: 'X', email: 'not-an-email', age: -5, role: 'wizard' });
  } catch (err) {
    console.log(`Caught ${err.name}:`);
    for (const [field, e] of Object.entries(err.errors)) {
      console.log(`  - ${field}: ${e.message}`);
    }
  }

  step('3. Update validators need runValidators: true');
  // By default, validators only run on save()/create(). Update queries skip them:
  const silently = await User.findOneAndUpdate(
    { email: 'bob@example.com' },
    { age: -100 },
    { new: true }
  );
  console.log('WITHOUT runValidators, invalid age was written:', silently.age);

  try {
    await User.findOneAndUpdate(
      { email: 'bob@example.com' },
      { age: -100 },
      { new: true, runValidators: true }
    );
  } catch (err) {
    console.log(`WITH runValidators, update rejected: ${err.errors.age.message}`);
  }
  await User.updateOne({ email: 'bob@example.com' }, { age: 18 }); // repair

  step('4. Query helpers');
  const mentors = await User.find({ role: 'mentor' });
  console.log('find role=mentor:', mentors.map((u) => u.name));

  const one = await User.findOne({ email: 'carol@example.com' });
  console.log('findOne by email:', one.name, '| bio:', one.profile?.bio);

  const updated = await User.findByIdAndUpdate(
    alice._id,
    { $addToSet: { tags: 'mongoose' } },
    { new: true, runValidators: true }
  );
  console.log('findByIdAndUpdate tags:', updated.tags);

  const projected = await User.find({}, null, {})
    .select('name age -_id')
    .sort({ age: -1 })
    .skip(1)
    .limit(2);
  console.log('select+sort+skip+limit:', projected.map((u) => `${u.name}:${u.age}`));

  const leanDocs = await User.find().select('name').lean();
  console.log(
    'lean() returns plain objects (no Mongoose doc methods):',
    leanDocs[0].constructor.name,
    '| has .save?',
    typeof leanDocs[0].save
  );

  step('Extra: virtual displayName appears in JSON');
  console.log(JSON.stringify(alice.toJSON(), null, 2));
} finally {
  await mongoose.disconnect();
  console.log('\nDisconnected.');
}
