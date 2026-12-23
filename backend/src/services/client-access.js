export function formatClientCode(id) {
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId < 1) {
    throw new TypeError('Client profile ID must be a positive safe integer.');
  }
  return `CLT-${String(numericId).padStart(6, '0')}`;
}

export function getClientScope(actor) {
  if (actor.role === 'Founder' || actor.role === 'Manager') {
    return { clause:'1 = 1', parameters:[] };
  }
  if (actor.role === 'Trainer' || actor.role === 'Physiotherapist') {
    return {
      clause:'c.assigned_staff_profile_id = (SELECT p.id FROM staff_profiles p WHERE p.admin_user_id = ?)',
      parameters:[actor.id],
    };
  }
  return { clause:'1 = 0', parameters:[] };
}

export function getAssessmentScope(actor) {
  const clientScope = getClientScope(actor);
  if (actor.role === 'Founder' || actor.role === 'Manager') return clientScope;
  if (actor.role === 'Trainer') {
    return {
      clause:`${clientScope.clause} AND a.assessment_type = 'trainer'`,
      parameters:clientScope.parameters,
    };
  }
  if (actor.role === 'Physiotherapist') {
    return {
      clause:`${clientScope.clause} AND a.assessment_type = 'physiotherapy'`,
      parameters:clientScope.parameters,
    };
  }
  return { clause:'1 = 0', parameters:[] };
}
