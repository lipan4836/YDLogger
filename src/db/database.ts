import * as SQLite from 'expo-sqlite';
import { Shift, ShiftInput } from '../types';
import { AppSettings, CourierType, VehicleOwnership } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export const DEFAULT_SETTINGS: AppSettings = {
  courierType: 'auto',
  vehicleOwnership: 'owned',
};

export async function getDatabase() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('ydlogger.db');
    await initDatabase();
  }

  return db;
}

// снести всю базу (для дева)
export async function resetDatabase(): Promise<void> {
  try {
    const database = await getDatabase();

    // Удаляем таблицу
    await database.execAsync('DROP TABLE IF EXISTS shifts;');
    console.log('Table shifts dropped');

    // Пересоздаём её с новой схемой
    await initDatabase();
    console.log('Database recreated successfully');
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
}

async function initDatabase() {
  if (!db) return;

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      mileage REAL NOT NULL,
      ordersCount INTEGER NOT NULL,
      fuelConsumption REAL NOT NULL,
      fuelPrice REAL NOT NULL DEFAULT 0,
      earnings REAL NOT NULL,
      hoursWorked REAL NOT NULL DEFAULT 0,
      fuelCost REAL,
      rentalCost REAL DEFAULT 0,
      notes TEXT,
      createdAt TEXT NOT NULL
    );
  `);

  // сеттингс
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  // единоразовае добавление колонки rentalCost, если бд старая
  try {
    await db.execAsync(
      'ALTER TABLE shifts ADD COLUMN rentalCost REAL DEFAULT 0',
    );
  } catch {
    // если колонка существует — скипаем
  }
}

export async function addShift(shift: ShiftInput): Promise<number> {
  const database = await getDatabase();
  const fuelLiters = (shift.mileage * shift.fuelConsumption) / 100;
  const fuelCost = fuelLiters * shift.fuelPrice;
  const rentalCost = shift.rentalCost ?? 0;

  const result = await database.runAsync(
    `INSERT INTO shifts (date, mileage, ordersCount, fuelConsumption, fuelPrice, earnings, hoursWorked, fuelCost, rentalCost, notes, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shift.date,
      shift.mileage,
      shift.ordersCount,
      shift.fuelConsumption,
      shift.fuelPrice,
      shift.earnings,
      shift.hoursWorked,
      fuelCost,
      rentalCost,
      shift.notes || null,
      new Date().toISOString(),
    ],
  );

  return result.lastInsertRowId;
}

export async function updateShift(
  id: number,
  shift: ShiftInput,
): Promise<void> {
  const database = await getDatabase();
  const fuelLiters = (shift.mileage * shift.fuelConsumption) / 100;
  const fuelCost = fuelLiters * shift.fuelPrice;
  const rentalCost = shift.rentalCost ?? 0;

  await database.runAsync(
    `UPDATE shifts
     SET date = ?, mileage = ?, ordersCount = ?, fuelConsumption = ?, fuelPrice = ?,
         earnings = ?, hoursWorked = ?, fuelCost = ?, rentalCost = ?, notes = ?
     WHERE id = ?`,
    [
      shift.date,
      shift.mileage,
      shift.ordersCount,
      shift.fuelConsumption,
      shift.fuelPrice,
      shift.earnings,
      shift.hoursWorked,
      fuelCost,
      rentalCost,
      shift.notes || null,
      id,
    ],
  );
}

export async function getAllShifts(): Promise<Shift[]> {
  const database = await getDatabase();
  const shifts = await database.getAllAsync<Shift>(
    'SELECT * FROM shifts ORDER BY date DESC',
  );
  return shifts.map((shift) => ({
    ...shift,
    netProfit: shift.earnings - (shift.fuelCost || 0) - (shift.rentalCost || 0),
  }));
}

export async function deleteShift(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM shifts WHERE id = ?', [id]);
}

export async function getLastShift(): Promise<Shift | null> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Shift>(
    'SELECT * FROM shifts ORDER BY date DESC, id DESC LIMIT 1',
  );
  return result || null;
}

export async function getShiftById(id: number): Promise<Shift | null> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Shift>(
    'SELECT * FROM shifts WHERE id = ?',
    [id],
  );
   if (!result) return null;
    return {
      ...result,
      netProfit: result.earnings - (result.fuelCost || 0) - (result.rentalCost || 0),
    };
}

export async function getSetting(key: string): Promise<string | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    [key, value],
  );
}

export async function getAppSettings(): Promise<AppSettings> {
  const [courierType, vehicleOwnership] = await Promise.all([
    getSetting('courierType'),
    getSetting('vehicleOwnership'),
  ]);

  return {
    courierType: (courierType as CourierType) ?? DEFAULT_SETTINGS.courierType,
    vehicleOwnership:
      (vehicleOwnership as VehicleOwnership) ??
      DEFAULT_SETTINGS.vehicleOwnership,
  };
}

export async function saveAppSettings(
  settings: Partial<AppSettings>,
): Promise<void> {
  if (settings.courierType !== undefined) {
    await setSetting('courierType', settings.courierType);
  }
  if (settings.vehicleOwnership !== undefined) {
    await setSetting('vehicleOwnership', settings.vehicleOwnership);
  }
}
