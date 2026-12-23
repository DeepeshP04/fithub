import assert from 'node:assert/strict';
import test from 'node:test';
import { ENTITIES, getEntityReadFilter } from './entities.js';

test('exercise library readers see only active published exercises unless they manage content', () => {
  assert.deepEqual(getEntityReadFilter(ENTITIES.exercises,{role:'Trainer'}),{
    where:'is_active = ? AND publication_status = ?',
    parameters:[1,'published'],
  });
  assert.deepEqual(getEntityReadFilter(ENTITIES.exercises,{role:'Physiotherapist'}),{
    where:'is_active = ? AND publication_status = ?',
    parameters:[1,'published'],
  });
  assert.equal(getEntityReadFilter(ENTITIES.exercises,{role:'Founder'}),null);
  assert.equal(getEntityReadFilter(ENTITIES.exercises,{role:'Manager'}),null);
});
