import { HttpError } from '../utils/errors.js';

const isEmpty = (value) => value === undefined || value === null || value === '';

export function validateEntityInput(entity, input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Request body must be an object.');
  }
  const allowed = new Map(entity.fields.map((item) => [item.name, item]));
  const unknown = Object.keys(input).filter((key) => !allowed.has(key));
  if (unknown.length) throw new HttpError(400, 'Request contains unsupported fields.', { fields: unknown });

  const values = {};
  const errors = [];
  for (const definition of entity.fields) {
    const raw = input[definition.name];
    if (raw === undefined && partial) continue;
    if (isEmpty(raw)) {
      if (definition.required && !partial) errors.push(`${definition.label} is required.`);
      else if (raw === null && !definition.required) values[definition.name] = null;
      continue;
    }

    try {
      switch (definition.type) {
        case 'text':
        case 'textarea':
        case 'email':
        case 'url':
        case 'slug': {
          if (typeof raw !== 'string') throw new Error('must be text');
          const value = raw.trim();
          if (definition.max && value.length > definition.max) throw new Error(`must be ${definition.max} characters or fewer`);
          if (definition.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('must be a valid email address');
          if (definition.type === 'url' && !/^(https?:\/\/|\/)[^\s]*$/i.test(value)) throw new Error('must be an http(s) URL or a local path');
          if (definition.type === 'slug' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) throw new Error('must be a lowercase URL slug');
          values[definition.name] = value;
          break;
        }
        case 'number': {
          const value = Number(raw);
          if (!Number.isFinite(value)) throw new Error('must be a number');
          if (definition.integer && !Number.isInteger(value)) throw new Error('must be a whole number');
          if (definition.min != null && value < definition.min) throw new Error(`must be at least ${definition.min}`);
          if (definition.max != null && value > definition.max) throw new Error(`must be at most ${definition.max}`);
          values[definition.name] = value;
          break;
        }
        case 'boolean': {
          if (![true,false,0,1,'true','false','0','1'].includes(raw)) throw new Error('must be true or false');
          values[definition.name] = raw === true || raw === 1 || raw === 'true' || raw === '1' ? 1 : 0;
          break;
        }
        case 'json': {
          const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (!Array.isArray(value) && (value === null || typeof value !== 'object')) throw new Error('must be a JSON array or object');
          values[definition.name] = value;
          break;
        }
        case 'select':
          if (typeof raw !== 'string' || !definition.options.includes(raw)) throw new Error('has an invalid value');
          values[definition.name] = raw;
          break;
        case 'date':
          if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(`${raw}T00:00:00Z`))) throw new Error('must be a valid date');
          values[definition.name] = raw;
          break;
        case 'time':
          if (typeof raw !== 'string' || !/^\d{2}:\d{2}(?::\d{2})?$/.test(raw)) throw new Error('must be a valid time');
          values[definition.name] = raw;
          break;
        default:
          throw new Error('uses an unsupported field type');
      }
    } catch (error) {
      errors.push(`${definition.label} ${error.message}.`);
    }
  }
  if (errors.length) throw new HttpError(400, 'Please correct the submitted fields.', { fields: errors });
  return values;
}
