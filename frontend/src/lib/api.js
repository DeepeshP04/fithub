const API_BASE = import.meta.env.VITE_API_URL || '';
let csrfToken = '';
export const setCsrfToken = (token) => { csrfToken = token || ''; };

export async function api(path, options = {}) {
  const method = options.method || 'GET';
  const headers = new Headers(options.headers || {});
  const isForm = options.body instanceof FormData;
  if (options.body !== undefined && !isForm) headers.set('Content-Type','application/json');
  if (!['GET','HEAD','OPTIONS'].includes(method.toUpperCase()) && csrfToken) headers.set('X-CSRF-Token', csrfToken);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials:'include',
      body:options.body === undefined ? undefined : isForm ? options.body : JSON.stringify(options.body),
      signal:options.signal,
    });
  } catch (networkError) {
    if (networkError.name === 'AbortError') throw networkError;
    const error = new Error('Could not reach the FITHUB API. Check the backend connection and try again.');
    error.status = 0;
    throw error;
  }
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status}).`);
    error.status = response.status;
    error.details = payload.details;
    throw error;
  }
  return payload;
}
