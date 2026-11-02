export interface Shift {
  id: number;
  date: string;
  mileage: number;
  ordersCount: number;
  fuelConsumption: number;
  earnings: number;
  fuelCost?: number;
  notes?: string;
  createdAt: string;
}

export interface ShiftInput {
  date: string;
  mileage: number;
  ordersCount: number;
  fuelConsumption: number;
  earnings: number;
  fuelCost?: number;
  notes?: string;
}
