// Problem 5: Reporting API with aggregation pipeline.
// Run: node 05-reports/seed.js  (once, to get data)
//      node 05-reports/server.js
// Uses the models/collections from problem 4.
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { Task } from '../04-mini-project/models/index.js';

const app = express();

// Build a $match stage for ?startDate=...&endDate=... (matched against dueDate).
// Returns null and sends a 400 if a date is malformed.
function dateRangeMatch(req, res) {
  const range = {};
  for (const key of ['startDate', 'endDate']) {
    const raw = req.query[key];
    if (!raw) continue;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      res.status(400).json({ error: `Invalid ${key}: ${raw}` });
      return null;
    }
    range[key === 'startDate' ? '$gte' : '$lte'] = d;
  }
  return Object.keys(range).length ? { dueDate: range } : {};
}

// Extra credit: tiny in-memory cache with a short TTL.
const cache = new Map();
const CACHE_TTL_MS = 30_000;
function cached(handler) {
  return async (req, res, next) => {
    const key = req.originalUrl;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      res.set('X-Cache', 'HIT');
      return res.json(hit.body);
    }
    // let the handler produce the body, then store it
    res.set('X-Cache', 'MISS');
    const json = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) cache.set(key, { at: Date.now(), body });
      return json(body);
    };
    handler(req, res, next);
  };
}

// GET /reports/tasks/summary — total + count by status (+ optional date range)
app.get('/reports/tasks/summary', cached(async (req, res, next) => {
  try {
    const match = dateRangeMatch(req, res);
    if (!match) return;

    const [result] = await Task.aggregate([
      { $match: match },
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $project: { _id: 0, status: '$_id', count: 1 } },
          ],
          byPriority: [
            { $group: { _id: '$priority', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $project: { _id: 0, priority: '$_id', count: 1 } },
          ],
        },
      },
    ]);

    res.json({
      total: result.total[0]?.count ?? 0,
      byStatus: result.byStatus,
      byPriority: result.byPriority,
    });
  } catch (err) {
    next(err);
  }
}));

// GET /reports/tasks/by-project — task count per project, with project name via $lookup
app.get('/reports/tasks/by-project', cached(async (req, res, next) => {
  try {
    const match = dateRangeMatch(req, res);
    if (!match) return;

    const rows = await Task.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$project',
          count: { $sum: 1 },
          done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: 'miniprojects',
          localField: '_id',
          foreignField: '_id',
          as: 'project',
        },
      },
      { $unwind: '$project' },
      { $sort: { count: -1 } },
      {
        $project: {
          _id: 0,
          projectId: '$_id',
          projectName: '$project.name',
          slug: '$project.slug',
          count: 1,
          done: 1,
        },
      },
    ]);

    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}));

// GET /reports/tasks/by-assignee — task count per assignee, with user info via $lookup
app.get('/reports/tasks/by-assignee', cached(async (req, res, next) => {
  try {
    const match = dateRangeMatch(req, res);
    if (!match) return;

    const rows = await Task.aggregate([
      { $match: match },
      { $group: { _id: '$assignee', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'miniusers',
          localField: '_id',
          foreignField: '_id',
          as: 'assignee',
        },
      },
      { $unwind: { path: '$assignee', preserveNullAndEmptyArrays: true } },
      { $sort: { count: -1 } },
      {
        $project: {
          _id: 0,
          assigneeId: '$_id',
          name: { $ifNull: ['$assignee.name', '(unassigned)'] },
          email: '$assignee.email',
          count: 1,
        },
      },
    ]);

    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}));

// GET /reports/tasks/overdue — not-done tasks past their due date
app.get('/reports/tasks/overdue', cached(async (req, res, next) => {
  try {
    const rows = await Task.aggregate([
      {
        $match: {
          status: { $ne: 'done' },
          dueDate: { $ne: null, $lt: new Date() },
        },
      },
      { $sort: { dueDate: 1 } },
      { $limit: 50 },
      {
        $lookup: {
          from: 'miniusers',
          localField: 'assignee',
          foreignField: '_id',
          as: 'assignee',
        },
      },
      { $unwind: { path: '$assignee', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          taskId: '$_id',
          title: 1,
          status: 1,
          priority: 1,
          dueDate: 1,
          daysOverdue: {
            $floor: {
              $divide: [{ $subtract: [new Date(), '$dueDate'] }, 1000 * 60 * 60 * 24],
            },
          },
          assignee: { $ifNull: ['$assignee.name', '(unassigned)'] },
        },
      },
    ]);

    res.json({ count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
}));

// Extra credit: dynamic grouping — /reports/tasks/group?groupBy=status|priority|project|assignee
const GROUP_FIELDS = { status: '$status', priority: '$priority', project: '$project', assignee: '$assignee' };
app.get('/reports/tasks/group', cached(async (req, res, next) => {
  try {
    const { groupBy = 'status' } = req.query;
    const field = GROUP_FIELDS[groupBy];
    if (!field) {
      return res.status(400).json({ error: `groupBy must be one of: ${Object.keys(GROUP_FIELDS).join('|')}` });
    }
    const match = dateRangeMatch(req, res);
    if (!match) return;

    const rows = await Task.aggregate([
      { $match: match },
      { $group: { _id: field, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, key: '$_id', count: 1 } },
    ]);

    res.json({ groupBy, data: rows });
  } catch (err) {
    next(err);
  }
}));

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = process.env.REPORTS_PORT || 3002;
await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`Reports API listening on http://localhost:${port}`));
