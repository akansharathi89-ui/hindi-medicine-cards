// Stops private details from getting into this repository.
//   node scripts/check-private.mjs staged    what is about to be committed
//   node scripts/check-private.mjs history   every commit so far
// Only the files listed here are allowed, and the only picture allowed is the
// made-up sample. Words private to one family are never written here: they are in
// a file outside this folder, named by `git config privacy.words`.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const FILES = [
  '.gitattributes', '.githooks/pre-commit', '.githooks/pre-push',
  '.github/workflows/check-private.yml', '.gitignore', 'README.md', 'api/read.js',
  'package-lock.json', 'package.json', 'public/index.html',
  'sample/sample-prescription.png', 'scripts/check-private.mjs', 'vercel.json',
];
const SAMPLE = 'sample/sample-prescription.png';
const SAMPLE_SHA256 = 'ee291936a1e3a09ffe6126aab687b44a582f4d63ff6c8a650487c8daf3f319c0';

const PATTERNS = [
  ['an Anthropic key', /sk-ant-[\w-]{8,}/],
  ['a GitHub token', /\b(gh[pousr]_|github_pat_)\w{16,}/],
  ['a sign-in token', /\beyJ[\w-]{20,}\.[\w-]{10,}/],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['an app link with a family code', /vercel\.app\/?\S{0,40}#\w{4,}/i],
  ['a phone number', /(?<![\w.])(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?![\w.])/],
  ['an email address', /[\w.%+-]+@(?!users\.noreply\.github\.com|anthropic\.com\b)[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\b/i],
  ['a hospital ID', /\b(?:UHID|MRN|patient id|hospital id)\b\s*(?:no\.?)?\s*[:#-]?\s*[\w/-]*\d/i],
];

const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const lines = (buffer) => buffer.toString('utf8').split(/\r?\n|\0/).filter(Boolean);

function privateWords() {
  let path = '';
  try { path = git('config', '--get', 'privacy.words').toString().trim(); } catch {}
  if (!path) return [];
  // If the list has moved, this fails on purpose, so nothing goes in unchecked.
  return lines(readFileSync(path)).map((word) => word.trim().toLowerCase()).filter((word) => word && !word.startsWith('//'));
}

const words = privateWords();
const problems = new Set();

function checkText(where, text) {
  const lower = text.toLowerCase();
  for (const [what, pattern] of PATTERNS) if (pattern.test(text)) problems.add(`${where}: looks like ${what}`);
  words.forEach((word, i) => { if (lower.includes(word)) problems.add(`${where}: private word number ${i + 1}`); });
}

function checkFile(where, path, data) {
  checkText(`${where} (file name)`, path);
  if (!FILES.includes(path)) return problems.add(`${where}: not on the list of allowed files`);
  if (path === SAMPLE) {
    if (createHash('sha256').update(data).digest('hex') !== SAMPLE_SHA256) problems.add(`${where}: not the made-up sample picture`);
  } else if (data.includes(0)) problems.add(`${where}: not a text file`);
  else checkText(where, data.toString('utf8'));
}

if (process.argv[2] === 'history') {
  for (const commit of lines(git('rev-list', '--all', 'HEAD'))) {
    const id = commit.slice(0, 7);
    checkText(`${id} (message)`, git('show', '-s', '--format=%B', commit).toString('utf8'));
    for (const email of lines(git('show', '-s', '--format=%ae%n%ce', commit))) {
      if (!/@(users\.noreply\.)?github\.com$/.test(email)) problems.add(`${id}: the commit shows a real email address`);
    }
    for (const path of lines(git('ls-tree', '-rz', '--name-only', commit))) checkFile(`${id} ${path}`, path, git('show', `${commit}:${path}`));
  }
} else {
  for (const path of lines(git('ls-files', '-z'))) checkFile(path, path, git('show', `:${path}`));
}

if (problems.size) {
  console.error(`Stopped: private details may be going into the repository.\n- ${[...problems].join('\n- ')}`);
  process.exit(1);
}
console.log('Privacy check passed.');
