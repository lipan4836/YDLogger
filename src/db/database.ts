import * as SQLite from 'expo-sqlite';
import { Shift, ShiftInput } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('ydlogger.db');
    await initDatabase();
  }

  return db;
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
      earnings REAL NOT NULL,
      fuelCost REAL,
      notes TEXT,
      createdAt TEXT NOT NULL
    );
  `);
}

export async function addShift(shift: ShiftInput): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO shifts (date, mileage, ordersCount, fuelConsumption, earnings, fuelCost, notes, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shift.date,
      shift.mileage,
      shift.ordersCount,
      shift.fuelConsumption,
      shift.earnings,
      shift.fuelCost || null,
      shift.notes || null,
      new Date().toISOString(),
    ],
  );

  return result.lastInsertRowId;
}

export async function getAllShifts(): Promise<Shift[]> {
  const database = await getDatabase();

  return await database.getAllAsync<Shift>(
    'SELECT * FROM shifts ORDER BY date DESC',
  );
}

export async function deleteShift(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM shifts WHERE id = ?', [id]);
}
