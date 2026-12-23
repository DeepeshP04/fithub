import assert from 'node:assert/strict';
import test from 'node:test';
import { formatClientCode, getAssessmentScope, getClientScope } from './client-access.js';

test('formats stable client IDs', () => {
  assert.equal(formatClientCode(1),'CLT-000001');
  assert.equal(formatClientCode(1234567),'CLT-1234567');
});

test('rejects invalid client profile IDs', () => {
  assert.throws(() => formatClientCode(0), TypeError);
  assert.throws(() => formatClientCode(Number.MAX_SAFE_INTEGER + 1), TypeError);
});

test('scopes managers to all clients and staff to assigned clients', () => {
  assert.deepEqual(getClientScope({role:'Founder',id:'founder-id'}),{clause:'1 = 1',parameters:[]});
  assert.deepEqual(getClientScope({role:'Manager',id:'manager-id'}),{clause:'1 = 1',parameters:[]});
  assert.deepEqual(getClientScope({role:'Trainer',id:'trainer-id'}),{
    clause:'c.assigned_staff_profile_id = (SELECT p.id FROM staff_profiles p WHERE p.admin_user_id = ?)',
    parameters:['trainer-id'],
  });
  assert.deepEqual(getClientScope({role:'Physiotherapist',id:'physio-id'}),{
    clause:'c.assigned_staff_profile_id = (SELECT p.id FROM staff_profiles p WHERE p.admin_user_id = ?)',
    parameters:['physio-id'],
  });
  assert.deepEqual(getClientScope({role:'Unknown',id:'unknown-id'}),{clause:'1 = 0',parameters:[]});
});

test('limits staff assessment access to the matching assessment type', () => {
  assert.deepEqual(getAssessmentScope({role:'Trainer',id:'trainer-id'}),{
    clause:"c.assigned_staff_profile_id = (SELECT p.id FROM staff_profiles p WHERE p.admin_user_id = ?) AND a.assessment_type = 'trainer'",
    parameters:['trainer-id'],
  });
  assert.deepEqual(getAssessmentScope({role:'Physiotherapist',id:'physio-id'}),{
    clause:"c.assigned_staff_profile_id = (SELECT p.id FROM staff_profiles p WHERE p.admin_user_id = ?) AND a.assessment_type = 'physiotherapy'",
    parameters:['physio-id'],
  });
  assert.deepEqual(getAssessmentScope({role:'Manager',id:'manager-id'}),{clause:'1 = 1',parameters:[]});
});
