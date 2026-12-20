import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const SettingsContext = createContext({ settings: {}, ready: false });

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api
      .get('/settings')
      .then((data) => setSettings(data.settings || {}))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const value = useMemo(() => ({ settings, ready }), [settings, ready]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
