// Problem 4: Mini Project API with populate.
// Run: node 04-mini-project/server.js
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { User, Project, Task } from './models/index.js';

const app = express();
app.use(express.json());

function badId(res, id) {
  return res.status(400).json({ error: `Invalid id: ${id}` });
}

// Helper route so there are users to act as owner / assignee.
app.post('/users', async (req, res, next) => {
  try {
    const { name, email, role } = req.body ?? {};
    const user = await User.create({ name, email, role });
    res.status(201).json({ data: user });
  } catch (err) {
    next(err);
  }
});

// POST /projects  { name, owner }
app.post('/projects', async (req, res, next) => {
  try {
    const { name, owner } = req.body ?? {};
    if (!mongoose.isValidObjectId(owner)) return badId(res, owner);
    if (!(await User.exists({ _id: owner }))) {
      return res.status(404).json({ error: 'Owner user not found' });
    }
    const project = await Project.create({ name, owner }); // slug set by pre-save hook
    res.status(201).json({ data: project });
  } catch (err) {
    next(err);
  }
});

// POST /projects/:projectId/tasks  { title, status, priority, assignee, dueDate }
app.post('/projects/:projectId/tasks', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.isValidObjectId(projectId)) return badId(res, projectId);
    if (!(await Project.exists({ _id: projectId }))) {
      return res.status(404).json({ error: 'Project not found' });
    }
    const { title, status, priority, assignee, dueDate } = req.body ?? {};
    if (assignee !== undefined && !mongoose.isValidObjectId(assignee)) {
      return badId(res, assignee);
    }
    const task = await Task.create({ title, status, priority, assignee, dueDate, project: projectId });
    const populated = await task.populate('assignee', 'name email role');
    res.status(201).json({ data: populated });
  } catch (err) {
    next(err);
  }
});

// GET /projects/:projectId — owner populated, plus nested populate of tasks
// and their assignees (extra credit), plus taskCount virtual.
app.get('/projects/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.isValidObjectId(projectId)) return badId(res, projectId);

    const project = await Project.findById(projectId)
      .populate('owner', 'name email role')
      .populate({
        path: 'tasks',
        select: 'title status priority assignee dueDate',
        populate: { path: 'assignee', select: 'name email' }, // nested populate
      })
      .populate('taskCount');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    res.json({ data: project });
  } catch (err) {
    next(err);
  }
});

// GET /tasks/:taskId — assignee and project populated.
app.get('/tasks/:taskId', async (req, res, next) => {
  try {
    const { taskId } = req.params;
    if (!mongoose.isValidObjectId(taskId)) return badId(res, taskId);

    const task = await Task.findById(taskId)
      .populate('assignee', 'name email role')
      .populate('project', 'name slug');
    if (!task) return res.status(404).json({ error: 'Task not found' });

    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: Object.fromEntries(
        Object.entries(err.errors).map(([field, e]) => [field, e.message])
      ),
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate key', details: err.keyValue });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = process.env.MINI_PROJECT_PORT || 3001;
await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`Mini Project API listening on http://localhost:${port}`));
