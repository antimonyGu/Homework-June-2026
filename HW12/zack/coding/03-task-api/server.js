// Problem 3: Task Management REST API (Express + MongoDB + Mongoose)
// Run: node 03-task-api/server.js
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { Task } from './task.model.js';

const app = express();
app.use(express.json());

// Reject malformed ObjectIds early with a 400 instead of a CastError 500.
function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: `Invalid task id: ${req.params.id}` });
  }
  next();
}

// Escape user input before embedding it in a $regex, so "a+b" or "(" can't
// break the query or cause pathological patterns.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALLOWED_SORTS = new Set(['createdAt', 'dueDate']);

// GET /tasks?status=&priority=&page=&limit=&sortBy=&order=&q=
app.get('/tasks', async (req, res, next) => {
  try {
    const { status, priority, q, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter = { deletedAt: null }; // hide soft-deleted tasks
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    // Extra credit: keyword search on title.
    if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };

    if (!ALLOWED_SORTS.has(sortBy)) {
      return res.status(400).json({ error: `sortBy must be one of: ${[...ALLOWED_SORTS].join(', ')}` });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Task.countDocuments(filter),
    ]);

    res.json({
      data: tasks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

app.get('/tasks/:id', validateObjectId, async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, deletedAt: null }).lean();
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

app.post('/tasks', async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body ?? {};
    const task = await Task.create({ title, description, status, priority, dueDate });
    res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
});

app.patch('/tasks/:id', validateObjectId, async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body ?? {};
    const update = {};
    for (const [k, v] of Object.entries({ title, description, status, priority, dueDate })) {
      if (v !== undefined) update[k] = v;
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

// Extra credit: soft delete — set deletedAt instead of removing the document.
app.delete('/tasks/:id', validateObjectId, async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { $set: { deletedAt: new Date() } },
      { new: true }
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ data: { id: task.id, deletedAt: task.deletedAt } });
  } catch (err) {
    next(err);
  }
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Central error handler: turn known Mongoose errors into clean 400 JSON.
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: Object.fromEntries(
        Object.entries(err.errors).map(([field, e]) => [field, e.message])
      ),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}: ${err.value}` });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = process.env.TASK_API_PORT || 3000;
await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`Task API listening on http://localhost:${port}`));
