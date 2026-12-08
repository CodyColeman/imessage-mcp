import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { saveCopy } from '../src/live/saveAttachment.js';

describe('saveCopy', () => {
  const root = mkdtempSync(join(tmpdir(), 'save-test-'));
  const source = join(root, 'source');
  const out = join(root, 'out');
  writeFileSync(source, 'bytes');
  process.on('exit', () => rmSync(root, { recursive: true, force: true }));

  it('copies the original and never overwrites', () => {
    const first = saveCopy(out, 'a1', 'IMG_1.HEIC', source)!;
    assert.equal(first.path, join(out, 'a1-IMG_1.HEIC'));
    writeFileSync(first.path, 'edited');
    saveCopy(out, 'a1', 'IMG_1.HEIC', source);
    assert.equal(readFileSync(first.path, 'utf8'), 'edited');
  });

  it('keeps a hostile name inside the folder', () => {
    assert.equal(dirname(saveCopy(out, 'a2', '../../evil.jpg', source)!.path), out);
  });

  it('refuses file types that could run', () => {
    for (const name of ['x.command', 'x.app', 'x.sh', 'x.html', 'noext'])
      assert.equal(saveCopy(out, 'a3', name, source), null, name);
  });
});
