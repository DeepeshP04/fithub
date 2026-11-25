import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function usePublicCollection(resource) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api(`/api/public/${resource}`, { signal: controller.signal })
      .then((response) => setItems(Array.isArray(response.items) ? response.items : []))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [resource]);

  return { items, loading, error };
}
