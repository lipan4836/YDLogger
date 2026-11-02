export interface Shift {
  id: number;
  date: string;
  createdAt: string;
  mileage: number;
  ordersCount: number;
  fuelConsumption: number; // расход л/100км
  fuelPrice: number; // цена за литр
  earnings: number;
  hoursWorked: number;
  fuelCost?: number;
  notes?: string;
  netProfit?: number; // earnings - fuelCost, чистая прибыль
}

export interface ShiftInput {
  date: string;
  mileage: number;
  ordersCount: number;
  fuelConsumption: number;
  earnings: number;
  fuelPrice: number;
  hoursWorked: number;
  fuelCost?: number;
  notes?: string;
}
