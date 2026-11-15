import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  getAppSettings,
  saveAppSettings,
} from '../db/database';
import { AppSettings } from '../types';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const current = await getAppSettings();
      setSettings(current);
    } catch (error) {
      console.error('Ошибка загрузки настроек', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSettings = useCallback(
    async (newSettings: Partial<AppSettings>) => {
      try {
        await saveAppSettings(newSettings);
        await refresh();
      } catch (error) {
        console.error('Не получилось сохранить настройки', error);
        throw error;
      }
    },
    [refresh],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { settings, loading, refresh, updateSettings };
}
