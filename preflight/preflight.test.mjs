import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { checkBatch, checkShot } from './preflight.mjs';

const fixture = JSON.parse(readFileSync(new URL('./example.json', import.meta.url)));
const passing = () => structuredClone(fixture.shots[0]);

test('synthetic batch contains one pass and each intended blocker', () => {
  assert.deepEqual(checkBatch(fixture).map(x => x.issues), [[], ['aspect_mismatch'], ['over_per_attempt_cap'], ['missing_quote_source']]);
});
test('equivalent ratios and a quote exactly at the cap pass', () => {
  const s = passing(); s.actual.aspect = '1080:1920'; s.actual.quote.value = '40.000000';
  assert.equal(checkShot(s).allowed, true);
});
test('unpriced, malformed or different-wallet quotes fail closed', () => {
  for (const value of [null, undefined, 'free', -1, '1e4', '', false]) {
    const s = passing(); s.actual.quote.value = value;
    assert.deepEqual(checkShot(s).issues, ['missing_or_invalid_credit_amount']);
  }
  const s = passing(); s.actual.quote.unit = 'runway-web:credits';
  assert.deepEqual(checkShot(s).issues, ['wallet_mismatch']);
});
test('invalid aspect, empty list and duplicate IDs cannot silently pass', () => {
  const s = passing(); s.actual.aspect = '0:16';
  assert.deepEqual(checkShot(s).issues, ['missing_or_invalid_aspect']);
  assert.throws(() => checkBatch({shots:[]}));
  assert.throws(() => checkBatch({shots:[s,s]}));
});
test('CLI returns 0 for pass, 1 for blocked, 2 for malformed input', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mica-preflight-'));
  const input = join(dir, 'input.json');
  try {
    for (const [raw, status] of [[JSON.stringify({shots:[passing()]}),0], [JSON.stringify(fixture),1], ['{',2]]) {
      writeFileSync(input,raw);
      const out = spawnSync(process.execPath,[new URL('./preflight.mjs',import.meta.url).pathname,input],{encoding:'utf8'});
      assert.equal(out.status,status,out.stderr);
      if (status < 2) assert.equal(JSON.parse(out.stdout).allowed,status===0);
    }
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
