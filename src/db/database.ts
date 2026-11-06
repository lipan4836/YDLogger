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
      notes TEXT,
      createdAt TEXT NOT NULL
    );
  `);
}

export async function addShift(shift: ShiftInput): Promise<number> {
  const database = await getDatabase();

  const fuelLiters = (shift.mileage * shift.fuelConsumption) / 100;
  const fuelCost = fuelLiters * shift.fuelPrice;

  const result = await database.runAsync(
    `INSERT INTO shifts (date, mileage, ordersCount, fuelConsumption, fuelPrice, earnings, hoursWorked, fuelCost, notes, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shift.date,
      shift.mileage,
      shift.ordersCount,
      shift.fuelConsumption,
      shift.fuelPrice,
      shift.earnings,
      shift.hoursWorked,
      fuelCost,
      shift.notes || null,
      new Date().toISOString(),
    ],
  );

  return result.lastInsertRowId;
}

export async function getAllShifts(): Promise<Shift[]> {
  const database = await getDatabase();
  const shifts = await database.getAllAsync<Shift>(
    'SELECT * FROM shifts ORDER BY date DESC',
  );

  return shifts.map((shift) => ({
    ...shift,
    netProfit: shift.earnings - (shift.fuelCost || 0),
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

export async function updateShift(
  id: number,
  shift: ShiftInput,
): Promise<void> {
  const database = await getDatabase();

  const fuelLiters = (shift.mileage * shift.fuelConsumption) / 100;
  const fuelCost = fuelLiters * shift.fuelPrice;

  await database.runAsync(
    `UPDATE shifts 
     SET date = ?, mileage = ?, ordersCount = ?, fuelConsumption = ?, fuelPrice = ?, 
         earnings = ?, hoursWorked = ?, fuelCost = ?, notes = ?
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
      shift.notes || null,
      id,
    ],
  );
}

export async function getShiftById(id: number): Promise<Shift | null> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Shift>(
    'SELECT * FROM shifts WHERE id = ?',
    [id]
  );
  return result || null;
}
