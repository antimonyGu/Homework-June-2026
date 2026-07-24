/**
 * User routes for Task 4, mounted at /users (extra credit: Router module).
 *
 * GET    /users        list, with ?role= filter, ?q= keyword search,
 *                      and ?page=&limit= pagination
 * GET    /users/:id    one user
 * POST   /users        create (all fields required)
 * PUT    /users/:id    full replace (all fields required)
 * PATCH  /users/:id    partial update
 * DELETE /users/:id    remove
 */

import { Router } from 'express';

const router = Router();

const VALID_ROLES = ['student', 'mentor', 'admin'];

let nextId = 4;
const users = [
  { id: 1, name: 'Alice', email: 'alice@example.com', role: 'admin', createdAt: '2026-07-01T09:00:00.000Z' },
  { id: 2, name: 'Bob', email: 'bob@example.com', role: 'mentor', createdAt: '2026-07-05T14:30:00.000Z' },
  { id: 3, name: 'Carol', email: 'carol@example.com', role: 'student', createdAt: '2026-07-10T18:45:00.000Z' },
];

function fail(res, status, message) {
  return res.status(status).json({ error: { message } });
}

/**
 * Validates user fields from a request body.
 * When `partial` is true (PATCH), missing fields are allowed but present
 * fields must still be valid.
 */
function validateUserInput(body, { partial = false } = {}) {
  const errors = [];
  const fields = ['name', 'email', 'role'];

  for (const field of fields) {
    const value = body[field];
    if (value === undefined) {
      if (!partial) errors.push(`"${field}" is required`);
      continue;
    }
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`"${field}" must be a non-empty string`);
    }
  }

  if (body.role !== undefined && !VALID_ROLES.includes(body.role)) {
    errors.push(`"role" must be one of: ${VALID_ROLES.join(', ')}`);
  }
  if (typeof body.email === 'string' && body.email !== '' && !body.email.includes('@')) {
    errors.push('"email" must be a valid email address');
  }

  return errors;
}

/** Shared by every /:id route: parses the id and finds the user's index. */
function findUserIndex(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    fail(res, 400, 'User id must be an integer');
    return -1;
  }
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) {
    fail(res, 404, `User ${id} not found`);
  }
  return index;
}

// GET /users — filtering (req.query.role), keyword search (?q=), pagination.
router.get('/', (req, res) => {
  const { role, q, page = '1', limit = '10' } = req.query;

  let result = users;

  // Requirement 3: filter by role.
  if (role) {
    if (!VALID_ROLES.includes(role)) {
      return fail(res, 400, `"role" must be one of: ${VALID_ROLES.join(', ')}`);
    }
    result = result.filter((u) => u.role === role);
  }

  // Extra credit 1: keyword search on name or email.
  if (q) {
    const needle = q.toLowerCase();
    result = result.filter(
      (u) => u.name.toLowerCase().includes(needle) || u.email.toLowerCase().includes(needle)
    );
  }

  // Requirement 4: pagination with page + limit.
  const pageNum = Number(page);
  const limitNum = Number(limit);
  if (!Number.isInteger(pageNum) || pageNum < 1 || !Number.isInteger(limitNum) || limitNum < 1) {
    return fail(res, 400, '"page" and "limit" must be positive integers');
  }
  const start = (pageNum - 1) * limitNum;

  res.json({
    data: result.slice(start, start + limitNum),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: result.length,
      totalPages: Math.max(1, Math.ceil(result.length / limitNum)),
    },
  });
});

// GET /users/:id
router.get('/:id', (req, res) => {
  const index = findUserIndex(req, res);
  if (index === -1) return;
  res.json(users[index]);
});

// POST /users — create; server assigns id and createdAt.
router.post('/', (req, res) => {
  const errors = validateUserInput(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: { message: 'Validation failed', details: errors } });
  }

  const { name, email, role } = req.body;
  const user = { id: nextId++, name, email, role, createdAt: new Date().toISOString() };
  users.push(user);
  res.status(201).json(user);
});

// PUT /users/:id — full replace: every field must be provided.
router.put('/:id', (req, res) => {
  const index = findUserIndex(req, res);
  if (index === -1) return;

  const errors = validateUserInput(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: { message: 'Validation failed', details: errors } });
  }

  const { name, email, role } = req.body;
  // id and createdAt are server-owned and survive the replace.
  users[index] = { ...users[index], name, email, role };
  res.json(users[index]);
});

// PATCH /users/:id — partial update: only provided fields change.
router.patch('/:id', (req, res) => {
  const index = findUserIndex(req, res);
  if (index === -1) return;

  const errors = validateUserInput(req.body, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: { message: 'Validation failed', details: errors } });
  }

  const { name, email, role } = req.body;
  const updates = Object.fromEntries(
    Object.entries({ name, email, role }).filter(([, v]) => v !== undefined)
  );
  if (Object.keys(updates).length === 0) {
    return fail(res, 400, 'PATCH body must include at least one of: name, email, role');
  }

  users[index] = { ...users[index], ...updates };
  res.json(users[index]);
});

// DELETE /users/:id
router.delete('/:id', (req, res) => {
  const index = findUserIndex(req, res);
  if (index === -1) return;

  users.splice(index, 1);
  res.status(204).end();
});

export default router;
