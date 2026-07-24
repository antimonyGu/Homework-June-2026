#!/usr/bin/env node
/**
 * Task 1: JSON Request Validator
 *
 * Usage:
 *   node validate-json.js <file.json> [--pretty]
 *
 * Validates:
 *   1. The file exists and is readable.
 *   2. The content is syntactically valid JSON.
 *   3. The root value is an object or an array.
 *   4. Business rules for a "user" object: required fields name, email, role.
 *      (Extra credit: an array root is validated as an array of users.)
 *
 * Extra credit: --pretty (also accepts -pretty) prints the formatted JSON.
 */

import { readFile } from 'fs/promises';

const REQUIRED_USER_FIELDS = ['name', 'email', 'role'];

/**
 * Returns a list of business-rule problems for a single user object.
 * An empty list means the user is valid.
 */
function validateUser(user, label = 'user') {
  const problems = [];

  if (typeof user !== 'object' || user === null || Array.isArray(user)) {
    problems.push(`${label}: expected an object, got ${Array.isArray(user) ? 'array' : typeof user}`);
    return problems;
  }

  for (const field of REQUIRED_USER_FIELDS) {
    const value = user[field];
    if (value === undefined || value === null) {
      problems.push(`${label}: missing required field "${field}"`);
    } else if (typeof value !== 'string' || value.trim() === '') {
      problems.push(`${label}: field "${field}" must be a non-empty string`);
    }
  }

  return problems;
}

async function main() {
  const args = process.argv.slice(2);
  const pretty = args.some((a) => a === '--pretty' || a === '-pretty');
  const [filePath] = args.filter((a) => !a.startsWith('-'));

  if (!filePath) {
    console.error('Usage: node validate-json.js <file.json> [--pretty]');
    process.exit(1);
  }

  // 1. Read the file (fs/promises, no sync APIs).
  let raw;
  try {
    raw = await readFile(filePath, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error(`Error: file not found: ${filePath}`);
    } else {
      console.error(`Error: could not read file: ${err.message}`);
    }
    process.exit(1);
  }

  // 2. Syntax check.
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    console.error('Invalid JSON syntax:');
    console.error(`  ${err.message}`);
    process.exit(1);
  }

  // 3. Root must be an object or array.
  if (typeof data !== 'object' || data === null) {
    console.error(`Invalid JSON document: root value must be an object or array, got ${typeof data}`);
    process.exit(1);
  }

  // 4. Business validation: single user object, or an array of users.
  const problems = Array.isArray(data)
    ? data.flatMap((user, i) => validateUser(user, `user[${i}]`))
    : validateUser(data);

  if (problems.length > 0) {
    console.error('Valid JSON syntax, but invalid business data:');
    for (const problem of problems) {
      console.error(`  - ${problem}`);
    }
    process.exit(1);
  }

  console.log('Valid JSON');
  if (pretty) {
    console.log(JSON.stringify(data, null, 2));
  }
}

main();
