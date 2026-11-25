import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const PublicSettingsContext = createContext(null);

export function PublicSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/api/public/settings', { signal: controller.signal })
      .then(setSettings)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <PublicSettingsContext.Provider value={{ settings, loading, error }}>
      {children}
    </PublicSettingsContext.Provider>
  );
}

export function usePublicSettings() {
  const context = useContext(PublicSettingsContext);
  if (!context) throw new Error('usePublicSettings must be used within PublicSettingsProvider.');
  return context;
}
