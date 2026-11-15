import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Shift } from '../types';
import { getAllShifts, getDatabase, resetDatabase } from '../db/database';

const BACKUP_VERSION = 1;

export interface BackupData {
  version: number;
  exportedAt: string;
  shifts: Shift[];
}

export async function exportBackup(): Promise<void> {
  const shifts = await getAllShifts();

  if (shifts.length === 0) {
    throw new Error('Данных для экспорта нет');
  }

  const backup: BackupData = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    shifts,
  };

  const jsonString = JSON.stringify(backup, null, 2);
  const fileName = `ydlogger-backup-${new Date().toISOString().split('T')[0]}.json`;
  const file = new File(Paths.document, fileName);

  await file.write(jsonString);

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Сохранить бэкап YDLogger',
  });
}

export async function importBackup(content: string): Promise<number> {
  let backup: BackupData;

  try {
    backup = JSON.parse(content);
  } catch (e) {
    throw new Error('Неверный формат файла: не удалось прочитать JSON');
  }

  if (!backup.version || backup.version !== BACKUP_VERSION) {
    throw new Error(
      `Неподдерживаемая версия бэкапа: ${backup.version ?? 'неизвестно'}. Ожидается версия ${BACKUP_VERSION}.`,
    );
  }

  if (!Array.isArray(backup.shifts)) {
    throw new Error('Неверный формат файла: отсутствует список смен');
  }

  if (backup.shifts.length === 0) {
    throw new Error('Файл не содержит данных для импорта');
  }

  // Сбрасываем базу и вставляем данные
  await resetDatabase();
  const database = await getDatabase();

  for (const shift of backup.shifts) {
    await database.runAsync(
      `INSERT INTO shifts (id, date, mileage, ordersCount, fuelConsumption, fuelPrice, earnings, hoursWorked, fuelCost, rentalCost, notes, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shift.id,
        shift.date,
        shift.mileage,
        shift.ordersCount,
        shift.fuelConsumption,
        shift.fuelPrice,
        shift.earnings,
        shift.hoursWorked,
        shift.fuelCost || null,
        shift.rentalCost || null,
        shift.notes || null,
        shift.createdAt,
      ],
    );
  }

  return backup.shifts.length;
}
