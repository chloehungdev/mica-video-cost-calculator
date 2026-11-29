import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

function aspect(value) {
  if (typeof value !== 'string') return null;
  const parts = /^(\d{1,5}):(\d{1,5})$/.exec(value.trim());
  if (!parts) return null;
  const [width, height] = parts.slice(1).map(Number);
  return width && height ? { width, height } : null;
}

function creditAmount(amount) {
  const value = amount?.value;
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const match = /^(\d{1,12})(?:\.(\d{1,6}))?$/.exec(String(value));
  if (!match || typeof amount.unit !== 'string' || !/^[a-z0-9-]+:credits$/.test(amount.unit)) return null;
  const micros = BigInt(match[1]) * 1000000n + BigInt((match[2] ?? '').padEnd(6, '0'));
  return { micros, unit: amount.unit };
}

export function checkShot(shot) {
  const issues = [];
  const expected = aspect(shot?.expected?.aspect);
  const actual = aspect(shot?.actual?.aspect);
  if (!expected || !actual) issues.push('missing_or_invalid_aspect');
  else if (expected.width * actual.height !== actual.width * expected.height) issues.push('aspect_mismatch');

  const cap = creditAmount(shot?.expected?.cap);
  const quote = creditAmount(shot?.actual?.quote);
  if (!cap || !quote) issues.push('missing_or_invalid_credit_amount');
  else if (cap.unit !== quote.unit) issues.push('wallet_mismatch');
  else if (quote.micros > cap.micros) issues.push('over_per_attempt_cap');

  if (typeof shot?.actual?.quoteSource !== 'string' || !shot.actual.quoteSource.trim()) issues.push('missing_quote_source');
  return { allowed: issues.length === 0, issues };
}

export function checkBatch(manifest) {
  if (!Array.isArray(manifest?.shots) || manifest.shots.length === 0) throw new Error('Provide at least one shot in the shots array.');
  const ids = new Set();
  return manifest.shots.map(shot => {
    if (typeof shot?.id !== 'string' || !shot.id.trim() || ids.has(shot.id.trim())) throw new Error('Each shot needs a unique nonempty id.');
    const id = shot.id.trim();
    ids.add(id);
    return { id, ...checkShot(shot) };
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node preflight.mjs manifest.json');
    const manifest = JSON.parse(await readFile(process.argv[2], 'utf8'));
    const results = checkBatch(manifest);
    console.log(JSON.stringify({ allowed: results.every(row => row.allowed), shots: results }, null, 2));
    if (results.some(row => !row.allowed)) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
