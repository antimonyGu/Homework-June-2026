/**
 * Task 4: Express User Directory API
 *
 * Full CRUD over an in-memory user list, with role filtering, pagination,
 * keyword search (extra credit), and routes split into an Express Router
 * module (extra credit) — see routes/users.js.
 *
 * Run:  node server.js   (default port 3004, override with PORT env var)
 */

import express from 'express';
import usersRouter from './routes/users.js';

const PORT = process.env.PORT || 3004;
const app = express();

// Requirement 1: parse JSON request bodies into req.body.
app.use(express.json());

// Extra credit 2: all /users routes live in a Router module.
app.use('/users', usersRouter);

// Unknown routes -> consistent JSON 404.
app.use((req, res) => {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
});

// Requirement 6: consistent JSON error responses, including invalid JSON
// bodies rejected by express.json() (they arrive here via next(err)).
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body is not valid JSON' } });
  }
  console.error(err);
  res.status(err.status || 500).json({ error: { message: err.message || 'Internal server error' } });
});

app.listen(PORT, () => {
  console.log(`User Directory API listening on http://localhost:${PORT}`);
});
