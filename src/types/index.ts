export type CourierType = 'auto' | 'bike' | 'foot';
export type VehicleOwnership = 'owned' | 'rented';

export interface AppSettings {
  courierType: CourierType;
  vehicleOwnership: VehicleOwnership;
}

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
  rentalCost: number; // аренда авто/вело за сутки
  fuelCost?: number;
  notes?: string | null;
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
  rentalCost?: number;
  notes?: string | null;
}
