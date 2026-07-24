// Dev helper: starts an in-memory MongoDB (real mongod binary) and prints its URI.
// Useful if you don't have MongoDB installed locally:
//   npm run memdb            -> prints a URI, keeps running until Ctrl+C
// Then in another terminal:
//   MONGODB_URI=<printed uri> npm run crud
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create({
  instance: { port: 27017, ip: '127.0.0.1' },
}).catch(() => MongoMemoryServer.create()); // fall back to a random port if 27017 is taken

console.log('In-memory MongoDB running at:');
console.log(`  ${mongod.getUri()}`);
console.log('Press Ctrl+C to stop. Data is discarded on exit.');

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () => {
    await mongod.stop();
    process.exit(0);
  });
}
