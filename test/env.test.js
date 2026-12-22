import assert from 'node:assert/strict';
import test from 'node:test';
import { kunciTurun } from '../env.js';
test('Kunci di baris bawah namanya tetap terbaca', () => {
  const k = 'gsk_' + 'a'.repeat(30);
  assert.deepEqual(kunciTurun(`A_KEY=\n${k}\nB_KEY=isi\n${k}`), { A_KEY: k });
  assert.deepEqual(kunciTurun('A_KEY=\nB_KEY=x\n'), {});
});
