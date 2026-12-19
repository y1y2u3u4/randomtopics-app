// FROZEN PAGE GUARD (2026-12-19): the owner put /my-9-games on hold. No SEO/CTR/title/FAQ/copy edits
// until the owner approves the next change. Batch CTR waves must skip this page.
// Only an owner-approved PR may update FROZEN_SHA256.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const FILE = 'src/app/my-9-games/page.tsx';
const FROZEN_SHA256 = '41ef7fd35e782147000e855b39a868e8ce634a66762d6d66acc1ceb3b79a8f1a';
const src = readFileSync(FILE, 'utf8');
assert.ok(src.includes('FROZEN (2026-12-19)'), `${FILE}: missing FROZEN marker comment`);
const sha = createHash('sha256').update(src).digest('hex');
assert.equal(sha, FROZEN_SHA256, `${FILE} is FROZEN (owner hold). Do not edit it in batch SEO/CTR work; ask the owner first.`);
console.log('my-9-games freeze: ok');
