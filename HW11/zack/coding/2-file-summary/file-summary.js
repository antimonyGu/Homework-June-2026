#!/usr/bin/env node
/**
 * Task 2: Node.js File Summary Tool
 *
 * Usage:
 *   node file-summary.js <file-path>
 *   node file-summary.js <directory-path>   (extra credit)
 *
 * For a file: prints name, extension, absolute path, size, line count, word count.
 * For a directory (extra credit): summarizes every .txt / .md file inside it,
 * sorted by file size (largest first).
 *
 * Uses only fs/promises + path — no synchronous file APIs.
 */

import { readFile, readdir, stat } from 'fs/promises';
import path from 'path';

/** Builds the summary object for one file. */
async function summarizeFile(filePath) {
  const [stats, content] = await Promise.all([
    stat(filePath),
    readFile(filePath, 'utf8'),
  ]);

  const lineCount = content === '' ? 0 : content.split('\n').length;
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  return {
    name: path.basename(filePath),
    extension: path.extname(filePath) || '(none)',
    absolutePath: path.resolve(filePath),
    sizeBytes: stats.size,
    lineCount,
    wordCount,
  };
}

function printSummary(summary) {
  console.log(`File name:     ${summary.name}`);
  console.log(`Extension:     ${summary.extension}`);
  console.log(`Absolute path: ${summary.absolutePath}`);
  console.log(`Size:          ${summary.sizeBytes} bytes`);
  console.log(`Lines:         ${summary.lineCount}`);
  console.log(`Words:         ${summary.wordCount}`);
}

/** Extra credit: summarize all .txt / .md files in a directory, sorted by size. */
async function summarizeDirectory(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  const textFiles = entries.filter(
    (e) => e.isFile() && ['.txt', '.md'].includes(path.extname(e.name).toLowerCase())
  );

  if (textFiles.length === 0) {
    console.log(`No .txt or .md files found in ${path.resolve(dirPath)}`);
    return;
  }

  const summaries = await Promise.all(
    textFiles.map((e) => summarizeFile(path.join(dirPath, e.name)))
  );
  summaries.sort((a, b) => b.sizeBytes - a.sizeBytes);

  console.log(`Found ${summaries.length} text file(s) in ${path.resolve(dirPath)} (sorted by size):\n`);
  for (const summary of summaries) {
    printSummary(summary);
    console.log('');
  }
}

async function main() {
  const [targetPath] = process.argv.slice(2);

  if (!targetPath) {
    console.error('Usage: node file-summary.js <file-or-directory-path>');
    process.exit(1);
  }

  try {
    const stats = await stat(targetPath);
    if (stats.isDirectory()) {
      await summarizeDirectory(targetPath);
    } else {
      printSummary(await summarizeFile(targetPath));
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error(`Error: no such file or directory: ${targetPath}`);
    } else if (err.code === 'EACCES') {
      console.error(`Error: permission denied: ${targetPath}`);
    } else {
      console.error(`Error: ${err.message}`);
    }
    process.exit(1);
  }
}

main();
