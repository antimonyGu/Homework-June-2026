// Problem 6: Batch Import Job
// Usage:
//   node 06-batch-import/import.js --file 06-batch-import/sample-data/tasks.json  --type tasks
//   node 06-batch-import/import.js --file 06-batch-import/sample-data/users.json  --type users
//   node 06-batch-import/import.js --file 06-batch-import/sample-data/events.ndjson --type events
// Flags:
//   --dry-run   validate + report, but write nothing to MongoDB
import 'dotenv/config';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import readline from 'node:readline';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { MongoClient } from 'mongodb';

// ---------- CLI ----------
const { values: args } = parseArgs({
  options: {
    file: { type: 'string' },
    type: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
});

const VALID_TYPES = ['tasks', 'users', 'events'];
if (!args.file || !args.type || !VALID_TYPES.includes(args.type)) {
  console.error('Usage: node import.js --file <path> --type tasks|users|events [--dry-run]');
  process.exit(1);
}
const dryRun = args['dry-run'];

// ---------- Read input (handles: file missing, invalid JSON) ----------
async function readRecords(file) {
  try {
    await fs.access(file);
  } catch {
    console.error(`File does not exist: ${file}`);
    process.exit(1);
  }

  if (file.endsWith('.ndjson')) {
    // Extra credit: stream NDJSON line-by-line instead of loading the whole
    // file — works for files far larger than memory.
    const rl = readline.createInterface({ input: createReadStream(file), crlfDelay: Infinity });
    const records = [];
    let lineNo = 0;
    for await (const line of rl) {
      lineNo += 1;
      if (!line.trim()) continue;
      try {
        records.push(JSON.parse(line));
      } catch {
        records.push({ __parseError: `invalid JSON on line ${lineNo}`, __raw: line });
      }
    }
    return records;
  }

  const raw = await fs.readFile(file, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.error('Invalid input: top-level JSON must be an array.');
      process.exit(1);
    }
    return parsed;
  } catch (err) {
    console.error(`Invalid JSON format in ${file}: ${err.message}`);
    process.exit(1);
  }
}

// ---------- Clean + validate ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each validator returns { ok, doc } or { ok: false, reason }.
const validators = {
  users(rec) {
    const name = typeof rec.name === 'string' ? rec.name.trim() : '';
    const email = typeof rec.email === 'string' ? rec.email.trim().toLowerCase() : '';
    if (!name) return { ok: false, reason: 'missing required field: name' };
    if (!email) return { ok: false, reason: 'missing required field: email' };
    if (!EMAIL_RE.test(email)) return { ok: false, reason: `invalid email: ${email}` };
    return { ok: true, doc: { name, email, role: rec.role ?? 'student' }, dedupeKey: email };
  },
  tasks(rec) {
    const title = typeof rec.title === 'string' ? rec.title.trim() : '';
    if (!title) return { ok: false, reason: 'missing required field: title' };
    const status = rec.status ?? 'todo';
    if (!['todo', 'in_progress', 'done'].includes(status)) {
      return { ok: false, reason: `invalid status: ${status}` };
    }
    const doc = { title, status, priority: rec.priority ?? 'medium' };
    if (rec.externalId != null) doc.externalId = String(rec.externalId);
    if (rec.dueDate) {
      const d = new Date(rec.dueDate);
      if (Number.isNaN(d.getTime())) return { ok: false, reason: `invalid dueDate: ${rec.dueDate}` };
      doc.dueDate = d;
    }
    return { ok: true, doc, dedupeKey: doc.externalId ?? null };
  },
  events(rec) {
    if (rec.__parseError) return { ok: false, reason: rec.__parseError };
    if (rec.externalId == null) return { ok: false, reason: 'missing required field: externalId' };
    if (typeof rec.type !== 'string' || !rec.type) {
      return { ok: false, reason: 'missing required field: type' };
    }
    const doc = { externalId: String(rec.externalId), type: rec.type, payload: rec.payload ?? {} };
    return { ok: true, doc, dedupeKey: doc.externalId };
  },
};

// ---------- Main ----------
const records = await readRecords(args.file);
console.log(`Read ${records.length} records from ${args.file} (type=${args.type})${dryRun ? ' [DRY RUN]' : ''}`);

const valid = [];
const failed = [];
let skippedDuplicates = 0;
const seenKeys = new Set();

for (const [i, rec] of records.entries()) {
  const result = validators[args.type](rec);
  if (!result.ok) {
    failed.push({ index: i, record: rec.__raw ?? rec, reason: result.reason });
    continue;
  }
  // De-duplicate within the file by email / externalId.
  if (result.dedupeKey != null) {
    if (seenKeys.has(result.dedupeKey)) {
      skippedDuplicates += 1;
      continue;
    }
    seenKeys.add(result.dedupeKey);
  }
  valid.push(result.doc);
}

let insertedCount = 0;
if (dryRun) {
  console.log('Dry run: skipping database writes.');
  insertedCount = valid.length; // "would insert"
} else if (valid.length > 0) {
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const collection = client.db().collection(`import_${args.type}`);

    // Unique index backs de-duplication against records already in the DB
    // (from previous runs).
    const keyField = args.type === 'users' ? 'email' : 'externalId';
    await collection.createIndex({ [keyField]: 1 }, { unique: true, sparse: true });

    try {
      // ordered:false -> keep inserting after duplicate-key errors.
      const res = await collection.insertMany(valid, { ordered: false });
      insertedCount = res.insertedCount;
    } catch (err) {
      // BulkWriteError: some inserts succeeded, duplicates were rejected.
      insertedCount = err.result?.insertedCount ?? 0;
      const dupErrors = (err.writeErrors ?? []).filter((e) => e.code === 11000);
      skippedDuplicates += dupErrors.length;
      for (const e of (err.writeErrors ?? []).filter((w) => w.code !== 11000)) {
        failed.push({ record: valid[e.index], reason: e.errmsg });
      }
    }
  } finally {
    await client.close();
  }
}

// ---------- Summary + failed records ----------
console.log('\n===== Import Summary =====');
console.log(`${dryRun ? 'Would insert' : 'Inserted'}: ${insertedCount}`);
console.log(`Skipped (duplicates): ${skippedDuplicates}`);
console.log(`Failed (validation/errors): ${failed.length}`);

if (failed.length > 0) {
  const out = path.join(path.dirname(new URL(import.meta.url).pathname), 'failed-records.json');
  await fs.writeFile(out, JSON.stringify(failed, null, 2));
  console.log(`Failed records written to ${out}`);
}
