// Post-list auditor for the make.fun bounty "Boost make.fun's newest
// posts on X" (boost-x-daily-20261209-2000).
//
// The entry is a handful of posts on X, all from one account, named in
// POSTS.json beside this file. Before that list is handed in it is
// worth one careful pass: X hands out the same post under several
// address spellings (x.com, twitter.com, a www. or mobile. host, the
// /i/web/status/ shape), and a list that names one post twice — or
// mixes two accounts, or names a post by the pool account itself —
// gets the whole entry refused. This program normalises every
// spelling down to the (handle, post id) pair it names, audits the
// list, prints what it found oldest-first, and only then copies the
// list, byte for byte, into the output directory.
//
//   node main.ts             audit ./POSTS.json
//   node main.ts list.json   audit another list file instead
//
// Node 22, standard library only. No network, no clock, no reads
// outside the repository.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENTRY_LIMIT = 4;
const POOL_HANDLE = 'makefunai';

// Every spelling of an X post address the house reads, captured as
// (handle, digits): the host may be x.com or twitter.com, with an
// optional www. or mobile. in front, and the path is either
// /<handle>/status/<id> or /i/web/status/<id> (no handle in that one).
const SPELLING =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:([A-Za-z0-9_]+)\/status|i\/web\/status)\/([0-9]+)(?:[?#].*)?$/;

interface NamedPost {
  raw: string;
  handle: string | null; // null for the /i/web/status/ spelling
  id: string;
}

function parseAddress(raw: unknown): NamedPost | null {
  if (typeof raw !== 'string') return null;
  const match = SPELLING.exec(raw.trim());
  if (match === null) return null;
  return { raw, handle: match[1] ?? null, id: match[2] };
}

interface Audit {
  faults: string[];
  posts: NamedPost[];
}

// One pass over the list. Every fault is collected, so a bad list is
// reported whole instead of one complaint per run.
function auditList(value: unknown): Audit {
  const faults: string[] = [];
  const posts: NamedPost[] = [];
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { faults: ['the file must hold an object of the form {"posts": [...]}'], posts };
  }
  const list = (value as { posts?: unknown }).posts;
  if (!Array.isArray(list)) {
    return { faults: ['"posts" is missing or is not an array of addresses'], posts };
  }
  if (list.length === 0) {
    faults.push('the list names no posts yet — add 1 to 4 before submitting');
  }
  if (list.length > ENTRY_LIMIT) {
    faults.push(`${list.length} addresses listed; this bounty takes at most ${ENTRY_LIMIT}`);
  }
  const seenIds = new Map<string, number>();
  const handles = new Set<string>();
  list.forEach((item, index) => {
    // One refusal the house spells out: a post named as an object,
    // {"url": "..."}, instead of a bare address string. Name it
    // plainly so the fix is obvious.
    if (item !== null && typeof item === 'object' && 'url' in item) {
      faults.push(
        `posts[${index}] is an object ({"url": ...}); the list form takes bare address strings`,
      );
      return;
    }
    const post = parseAddress(item);
    if (post === null) {
      faults.push(`posts[${index}] is not an X post address: ${JSON.stringify(item)}`);
      return;
    }
    const firstSeen = seenIds.get(post.id);
    if (firstSeen !== undefined) {
      faults.push(
        `posts[${index}] names post ${post.id} again (first at posts[${firstSeen}]); ` +
          'the same post under another spelling is still the same post',
      );
    } else {
      seenIds.set(post.id, index);
    }
    if (post.handle !== null) {
      if (post.handle.toLowerCase() === POOL_HANDLE) {
        faults.push(`posts[${index}] is by @${POOL_HANDLE} — entry posts are the entrant's own`);
      }
      handles.add(post.handle.toLowerCase());
    }
    posts.push(post);
  });
  if (handles.size > 1) {
    faults.push(`the list mixes ${handles.size} accounts; every post must come from one account`);
  }
  return { faults, posts };
}

function loadList(path: string): unknown {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    throw new Error(`cannot read a posts file at ${path}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${path} is not valid JSON`);
  }
}

const here = dirname(fileURLToPath(import.meta.url));
const listFile = process.argv[2] ?? join(here, 'POSTS.json');

let parsed: unknown;
try {
  parsed = loadList(listFile);
} catch (error) {
  console.error(`fault: ${(error as Error).message}`);
  process.exit(1);
}

const { faults, posts } = auditList(parsed);
if (faults.length > 0) {
  for (const fault of faults) {
    console.error(`fault: ${fault}`);
  }
  process.exit(1);
}

// Post ids grow with time, so ordering by id (as a big integer — they
// outgrow the safe range of a plain number) is ordering by age.
const oldestFirst = [...posts].sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
console.log(`audit clean: ${posts.length} post(s) from @${posts.find((p) => p.handle)?.handle ?? '?'}`);
if (posts.some((post) => post.id === '1')) {
  // The repository ships with one placeholder address (post id 1) so
  // the file is a valid list before the real posts exist. It is not a
  // post of this entry: the audit still passes, but the line below
  // must be gone from the output before anything is submitted.
  console.log('NOTE: the shipped placeholder address is still in this list — replace it with the real posts.');
}
oldestFirst.forEach((post, i) => {
  console.log(`  ${i + 1}. ${post.raw}`);
});

// The house reads POSTS.json from the repository itself; what this
// program writes is only the runner's copy, and it is the file that
// was just audited, unchanged.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
copyFileSync(listFile, join(outDir, 'POSTS.json'));
console.log(`copied to ${join(outDir, 'POSTS.json')}`);
