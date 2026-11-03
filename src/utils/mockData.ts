import { addShift, getDatabase } from '../db/database';
import { ShiftInput } from '../types';

export async function seedTestData(): Promise<void> {
  const database = await getDatabase();
  const shiftsToInsert: ShiftInput[] = [];
  const today = new Date();

  for (let i = 0; i < 60; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    if (Math.random() > 0.3) continue;

    const dateStr = date.toISOString().split('T')[0];

    const mileage = Math.round(50 + Math.random() * 200); // 50-250 км
    const ordersCount = Math.round(5 + Math.random() * 20); // 5-25 заказов
    const hoursWorked = Math.round((4 + Math.random() * 8) * 10) / 10; // 4-12 часов
    const fuelConsumption = Math.round((8 + Math.random() * 3) * 10) / 10; // 8-10 л/100км
    const fuelPrice = 72.7; // фиксированная цена
    const earnings = Math.round(2000 + Math.random() * 6000); // 2000-8000 ₽

    shiftsToInsert.push({
      date: dateStr,
      mileage,
      ordersCount,
      fuelConsumption,
      fuelPrice,
      earnings,
      hoursWorked,
    });
  }

  for (const shift of shiftsToInsert) {
    await addShift(shift);
  }
  console.log(`Сгенерировано ${shiftsToInsert.length} тестовых смен`);
}
