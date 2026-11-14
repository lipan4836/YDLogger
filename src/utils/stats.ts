import { format, isAfter, startOfDay, subDays } from 'date-fns';
import { Shift } from '../types';
import { ru } from 'date-fns/locale';

export type Period = 'week' | 'month' | 'quarter' | 'year' | 'all';

export interface TopDays {
  bestEarnings: Shift | null;
  bestOrders: Shift | null;
  bestHours: Shift | null;
  bestMileage: Shift | null;
}

export interface DailyData {
  date: string; // dd.mm
  fullDate: string; // iso
  earnings: number;
  netProfit: number;
  orders: number;
  mileage: number;
  hours: number;
}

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

export interface AggregatedData {
  label: string; // подпись для оси X
  earnings: number;
  netProfit: number;
  orders: number;
  mileage: number;
  hours: number;
}

export interface PeriodComparison {
  current: ShiftMetrics;
  previous: ShiftMetrics;
  changes: {
    earnings: number; // % изменения
    orders: number;
    hours: number;
    mileage: number;
  };
}

export function calculateMetrics(
  shifts: Shift[],
  period: Period,
): ShiftMetrics {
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
  const totalFuelCost = filteredShifts.reduce(
    (sum, s) => sum + (s.fuelCost || 0),
    0,
  );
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

export function groupShiftsByDay(shifts: Shift[], period: Period): DailyData[] {
  const filteredShifts = filterShiftsByPeriod(shifts, period);

  const grouped = new Map<string, DailyData>();

  filteredShifts.forEach((shift) => {
    const dateKey = shift.date;

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, {
        date: format(new Date(shift.date), 'dd.MM'),
        fullDate: shift.date,
        earnings: 0,
        netProfit: 0,
        orders: 0,
        mileage: 0,
        hours: 0,
      });
    }

    const dayData = grouped.get(dateKey)!;
    dayData.earnings += shift.earnings;
    dayData.netProfit += shift.netProfit || 0;
    dayData.orders += shift.ordersCount;
    dayData.mileage += shift.mileage;
    dayData.hours += shift.hoursWorked;
  });

  return Array.from(grouped.values()).sort((a, b) =>
    a.fullDate.localeCompare(b.fullDate),
  );
}

function getAggregationInterval(
  period: Period,
): 'day' | 'week' | 'month' | 'year' {
  switch (period) {
    case 'week':
      return 'day'; // по дням (7 точек)
    case 'month':
      return 'week'; // по неделям (4-5 точек)
    case 'quarter':
    case 'year':
      return 'month'; // по месяцам (3-12 точек)
    case 'all':
      return 'year'; // по годам
  }
}

export function aggregateShiftsByPeriod(
  shifts: Shift[],
  period: Period,
): AggregatedData[] {
  const filteredShifts = filterShiftsByPeriod(shifts, period);
  const interval = getAggregationInterval(period);

  if (filteredShifts.length === 0) return [];

  const grouped = new Map<string, AggregatedData>();

  filteredShifts.forEach((shift) => {
    const date = new Date(shift.date);
    let key: string;
    let label: string;

    if (interval === 'day') {
      key = shift.date;
      label = format(date, 'dd.MM');
    } else if (interval === 'week') {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay() + 1);
      key = format(weekStart, 'yyyy-ww');
      label = format(weekStart, 'dd.MM');
    } else if (interval === 'month') {
      key = format(date, 'yyyy-MM');
      label = format(date, 'MMM', { locale: ru });
    } else {
      key = format(date, 'yyyy');
      label = format(date, 'yyyy');
    }

    if (!grouped.has(key)) {
      grouped.set(key, {
        label,
        earnings: 0,
        netProfit: 0,
        orders: 0,
        mileage: 0,
        hours: 0,
      });
    }

    const data = grouped.get(key)!;
    data.earnings += shift.earnings;
    data.netProfit += shift.netProfit || 0;
    data.orders += shift.ordersCount;
    data.mileage += shift.mileage;
    data.hours += shift.hoursWorked;
  });

  return Array.from(grouped.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([_, data]) => data);
}

export function getTopDays(shifts: Shift[], period: Period): TopDays {
  const filteredShifts = filterShiftsByPeriod(shifts, period);

  if (filteredShifts.length === 0) {
    return {
      bestEarnings: null,
      bestOrders: null,
      bestHours: null,
      bestMileage: null,
    };
  }

  const bestEarnings = filteredShifts.reduce((best, current) =>
    current.earnings > best.earnings ? current : best,
  );

  const bestOrders = filteredShifts.reduce((best, current) =>
    current.ordersCount > best.ordersCount ? current : best,
  );

  const bestHours = filteredShifts.reduce((best, current) =>
    current.hoursWorked > best.hoursWorked ? current : best,
  );

  const bestMileage = filteredShifts.reduce((best, current) =>
    current.mileage > best.mileage ? current : best,
  );

  return { bestEarnings, bestOrders, bestHours, bestMileage };
}

export function getPeriodComparison(
  shifts: Shift[],
  period: Period,
): PeriodComparison | null {
  if (period === null) return null;

  const now = new Date();
  let currentStart: Date;
  let currentEnd: Date;
  let previousStart: Date;
  let previousEnd: Date;

  switch (period) {
    case 'week':
      currentEnd = now;
      currentStart = subDays(now, 7);
      previousEnd = currentStart;
      previousStart = subDays(currentStart, 7);
      break;
    case 'month':
      currentEnd = now;
      currentStart = subDays(now, 30);
      previousEnd = currentStart;
      previousStart = subDays(currentStart, 30);
      break;
    case 'quarter':
      currentEnd = now;
      currentStart = subDays(now, 90);
      previousEnd = currentStart;
      previousStart = subDays(currentStart, 90);
      break;
    case 'year':
      currentEnd = now;
      currentStart = subDays(now, 365);
      previousEnd = currentStart;
      previousStart = subDays(currentStart, 365);
      break;
    default:
      return null;
  }

  const currentShifts = shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return shiftDate >= currentStart && shiftDate <= currentEnd;
  });

  const previousShifts = shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return shiftDate >= previousStart && shiftDate <= previousEnd;
  });

  const current = calculateMetrics(currentShifts, 'all');
  const previous = calculateMetrics(previousShifts, 'all');

  const calculateChange = (
    currentValue: number,
    previousValue: number,
  ): number => {
    if (previousValue === 0) return currentValue > 0 ? 100 : 0;
    return ((currentValue - previousValue) / previousValue) * 100;
  };

  return {
    current,
    previous,
    changes: {
      earnings: calculateChange(current.totalEarnings, previous.totalEarnings),
      orders: calculateChange(current.totalOrders, previous.totalOrders),
      hours: calculateChange(current.totalHours, previous.totalHours),
      mileage: calculateChange(current.totalMileage, previous.totalMileage),
    },
  };
}
