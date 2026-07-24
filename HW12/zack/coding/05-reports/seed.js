// Seeds users, projects, and tasks for the mini-project (04) and reports (05) APIs.
// Run: node 05-reports/seed.js
import 'dotenv/config';
import mongoose from 'mongoose';
import { User, Project, Task } from '../04-mini-project/models/index.js';

await mongoose.connect(process.env.MONGODB_URI);

await Promise.all([User.deleteMany({}), Project.deleteMany({}), Task.deleteMany({})]);

const [alice, bob, carol] = await User.create([
  { name: 'Alice', email: 'alice@example.com', role: 'mentor' },
  { name: 'Bob', email: 'bob@example.com', role: 'student' },
  { name: 'Carol', email: 'carol@example.com', role: 'student' },
]);

const [website, mobile] = await Project.create([
  { name: 'Website Redesign', owner: alice._id },
  { name: 'Mobile App', owner: bob._id },
]);

const day = 24 * 60 * 60 * 1000;
const now = Date.now();

const statuses = ['todo', 'in_progress', 'done'];
const priorities = ['low', 'medium', 'high'];
const assignees = [alice._id, bob._id, carol._id, undefined];
const projects = [website._id, mobile._id];

const tasks = Array.from({ length: 40 }, (_, i) => ({
  title: `Task ${i + 1}`,
  status: statuses[i % statuses.length],
  priority: priorities[i % priorities.length],
  assignee: assignees[i % assignees.length],
  project: projects[i % projects.length],
  // spread due dates from 10 days ago to 30 days ahead -> some are overdue
  dueDate: new Date(now + (i - 10) * day),
}));
await Task.insertMany(tasks);

console.log(`Seeded ${await User.countDocuments()} users, ${await Project.countDocuments()} projects, ${await Task.countDocuments()} tasks.`);
await mongoose.disconnect();
