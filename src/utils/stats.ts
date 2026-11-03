import { isAfter, startOfDay, subDays } from "date-fns";
import { Shift } from "../types";

export type Period = 'week' | 'month' | 'quarter' | 'year' | 'all';

export interface ShiftMetrics {
  // деньги
  totalEarnings: number;
  totalFuelCost: number;
  netProfit: number;
  avgEarningsPerShift: number;
  // эффективность
  earningsPerHour: number;
  earningsPerKm: number;
  earningsPerOrder: number;
  // активность
  totalShifts: number;
  totalHours: number;
  avgShiftDuration: number;
  totalMileage: number;
  totalOrders: number;
}

export function calculateMetrics(shifts: Shift[], period: Period): ShiftMetrics {
  const filteredShifts = filterShiftsByPeriod(shifts, period);

  if (filteredShifts.length === 0) {
    return {
      totalEarnings: 0,
      totalFuelCost: 0,
      netProfit: 0,
      avgEarningsPerShift: 0,
      earningsPerHour: 0,
      earningsPerKm: 0,
      earningsPerOrder: 0,
      totalShifts: 0,
      totalHours: 0,
      avgShiftDuration: 0,
      totalMileage: 0,
      totalOrders: 0,
    };
  }

  const totalEarnings = filteredShifts.reduce((sum, s) => sum + s.earnings, 0);
  const totalFuelCost = filteredShifts.reduce((sum, s) => sum + (s.fuelCost || 0), 0);
  const netProfit = totalEarnings - totalFuelCost;
  const totalHours = filteredShifts.reduce((sum, s) => sum + s.hoursWorked, 0);
  const totalMileage = filteredShifts.reduce((sum, s) => sum + s.mileage, 0);
  const totalOrders = filteredShifts.reduce((sum, s) => sum + s.ordersCount, 0);
  const totalShifts = filteredShifts.length;

  const avgEarningsPerShift = totalEarnings / totalShifts;
  const avgShiftDuration = totalHours / totalShifts;

  const earningsPerHour = totalHours > 0 ? netProfit / totalHours : 0;
  const earningsPerKm = totalMileage > 0 ? netProfit / totalMileage : 0;
  const earningsPerOrder = totalOrders > 0 ? totalEarnings / totalOrders : 0;

  return {
    totalEarnings,
    totalFuelCost,
    netProfit,
    avgEarningsPerShift,
    earningsPerHour,
    earningsPerKm,
    earningsPerOrder,
    totalShifts,
    totalHours,
    avgShiftDuration,
    totalMileage,
    totalOrders,
  };
}

function filterShiftsByPeriod(shifts: Shift[], period: Period): Shift[] {
  if (period === 'all') return shifts;

  const now = new Date();
  let dayBack: number;

  switch (period) {
    case 'week':
      dayBack = 7;
      break;
    case 'month':
      dayBack = 30;
      break;
    case 'quarter':
      dayBack = 90;
      break;
    case 'year':
      dayBack = 365;
      break;
    default:
      return shifts;
  }

  const startDate = startOfDay(subDays(now, dayBack));

  return shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return isAfter(shiftDate, startDate);
  });
}