// Problem 7: Index and Query Performance Lab
// Run: node 07-index-lab/lab.js
// Seeds 5,000 tasks, runs queries with explain('executionStats') before and
// after creating indexes, and prints a comparison table.
import 'dotenv/config';
import mongoose from 'mongoose';

const NUM_DOCS = 5000;

const perfTaskSchema = new mongoose.Schema(
  {
    title: String,
    status: { type: String, enum: ['todo', 'in_progress', 'done'] },
    priority: { type: String, enum: ['low', 'medium', 'high'] },
    dueDate: Date,
    externalId: String,
  },
  { timestamps: true }
);
const PerfTask = mongoose.model('PerfTask', perfTaskSchema);

function stats(explainOutput, label) {
  const s = explainOutput.executionStats;
  const plan = explainOutput.queryPlanner.winningPlan;
  // walk to the leaf stage to see COLLSCAN vs IXSCAN
  let stage = plan;
  while (stage.inputStage) stage = stage.inputStage;
  return {
    query: label,
    stage: stage.stage,
    index: stage.indexName ?? '-',
    nReturned: s.nReturned,
    keysExamined: s.totalKeysExamined,
    docsExamined: s.totalDocsExamined,
    ms: s.executionTimeMillis,
  };
}

async function runQueries(phase) {
  const day = 24 * 60 * 60 * 1000;
  const soon = new Date(Date.now() + 7 * day);

  const q1 = await PerfTask.find({ status: 'todo' }).explain('executionStats');
  const q2 = await PerfTask.find({ status: 'todo', priority: 'high' }).explain('executionStats');
  const q3 = await PerfTask.find({ status: 'todo', dueDate: { $lte: soon } })
    .sort({ dueDate: -1 })
    .explain('executionStats');

  console.log(`\n--- ${phase} ---`);
  console.table([
    stats(q1, 'status=todo'),
    stats(q2, 'status=todo AND priority=high'),
    stats(q3, 'status=todo AND dueDate<=+7d, sort dueDate desc'),
  ]);
}

await mongoose.connect(process.env.MONGODB_URI);

try {
  // ---------- 1. Seed ----------
  await PerfTask.collection.drop().catch(() => {}); // fresh start, drops old indexes too
  const statuses = ['todo', 'in_progress', 'done'];
  const priorities = ['low', 'medium', 'high'];
  const day = 24 * 60 * 60 * 1000;
  const docs = Array.from({ length: NUM_DOCS }, (_, i) => ({
    title: `Perf task ${i}`,
    status: statuses[i % 3],
    priority: priorities[(i >> 2) % 3],
    dueDate: new Date(Date.now() + ((i % 90) - 30) * day),
    externalId: `PT-${i}`,
  }));
  await PerfTask.insertMany(docs);
  console.log(`Seeded ${NUM_DOCS} task documents.`);

  // ---------- 2. Queries WITHOUT indexes ----------
  await runQueries('BEFORE indexes (expect COLLSCAN, docsExamined = all docs)');

  // ---------- 3+4. Create indexes ----------
  await PerfTask.collection.createIndex({ status: 1 });
  await PerfTask.collection.createIndex({ status: 1, dueDate: -1 });
  console.log('\nCreated indexes: { status: 1 } and { status: 1, dueDate: -1 }');

  // ---------- 5. Queries WITH indexes ----------
  await runQueries('AFTER indexes (expect IXSCAN, far fewer docsExamined)');

  // ---------- Extra: unique index + duplicate key handling ----------
  console.log('\n--- Extra: unique index on externalId ---');
  await PerfTask.collection.createIndex({ externalId: 1 }, { unique: true });
  try {
    await PerfTask.create({ title: 'dup', status: 'todo', priority: 'low', externalId: 'PT-0' });
  } catch (err) {
    console.log(`Duplicate insert rejected (code ${err.code}): E11000 duplicate key on externalId`);
  }

  // ---------- Extra: lean() vs full Mongoose documents ----------
  console.log('\n--- Extra: lean() vs hydrated documents (1000 reads) ---');
  let t = performance.now();
  await PerfTask.find({ status: 'todo' }).limit(1000);
  const hydratedMs = performance.now() - t;

  t = performance.now();
  await PerfTask.find({ status: 'todo' }).limit(1000).lean();
  const leanMs = performance.now() - t;

  console.log(`hydrated docs: ${hydratedMs.toFixed(1)} ms`);
  console.log(`lean() docs:   ${leanMs.toFixed(1)} ms`);
  console.log('lean() skips building Mongoose documents (getters, change tracking),');
  console.log('so it is faster and lighter for read-only paths.');
} finally {
  await mongoose.disconnect();
}
