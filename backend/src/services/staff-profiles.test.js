import assert from 'node:assert/strict';
import test from 'node:test';
import { canManageStaffRole, formatStaffCode } from './staff-profiles.js';

test('formats stable role-prefixed staff IDs', () => {
  assert.equal(formatStaffCode('Manager', 8), 'MGR-000008');
  assert.equal(formatStaffCode('Trainer', 42), 'TRN-000042');
  assert.equal(formatStaffCode('Physiotherapist', 1234567), 'PHY-1234567');
});

test('rejects roles without a staff ID prefix', () => {
  assert.throws(() => formatStaffCode('Founder', 1), { status:400 });
});

test('rejects invalid profile IDs', () => {
  assert.throws(() => formatStaffCode('Trainer', 0), { status:400 });
  assert.throws(() => formatStaffCode('Trainer', Number.MAX_SAFE_INTEGER + 1), { status:400 });
});

test('allows Managers to manage only Trainer and Physiotherapist roles', () => {
  assert.equal(canManageStaffRole('Manager','Trainer'), true);
  assert.equal(canManageStaffRole('Manager','Physiotherapist'), true);
  assert.equal(canManageStaffRole('Manager','Manager'), false);
  assert.equal(canManageStaffRole('Trainer','Trainer'), false);
  assert.equal(canManageStaffRole('Founder','Manager'), true);
});
