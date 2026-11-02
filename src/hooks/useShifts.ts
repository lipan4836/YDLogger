import { useCallback, useEffect, useState } from 'react';
import { Shift, ShiftInput } from '../types';
import {
  getAllShifts,
  addShift as addShiftDb,
  deleteShift as deleteShiftDb,
} from '../db/database';

export function useShifts() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);

  const loadShifts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllShifts();
      setShifts(data);
    } catch (err) {
      console.error('Проблема с загрузкой смен:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  const addShift = async (shift: ShiftInput) => {
    await addShiftDb(shift);
    await loadShifts();
  };

  const deleteShift = async (id: number) => {
    await deleteShiftDb(id);
    await loadShifts();
  };

  return { shifts, loading, addShift, deleteShift, refresh: loadShifts };
}
