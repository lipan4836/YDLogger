import { useMemo } from 'react';
import { Shift } from '../types';
import { Period } from '../utils/stats';
import { eachDayOfInterval, format, getDay, subDays } from 'date-fns';
import { View, ScrollView, Text, StyleSheet } from 'react-native';

interface ActivityCalendarProps {
  shifts: Shift[];
  period: Period;
}

const DAYS_TO_SHOW = 180;
const COLOR_LEVELS = [
  { max: 0, color: '#ebedf0' }, // 0₽ — серый
  { max: 1000, color: '#c6e48b' }, // до 1000₽ — светло-зелёный
  { max: 3000, color: '#7bc96f' }, // до 3000₽ — зелёный
  { max: 5000, color: '#239a3b' }, // до 5000₽ — тёмно-зелёный
  { max: Infinity, color: '#196127' }, // 5000+₽ — очень тёмно-зелёный
];

function getColorForEarnings(earnings: number): string {
  for (const level of COLOR_LEVELS) {
    if (earnings <= level.max) {
      return level.color;
    }
  }

  return COLOR_LEVELS[COLOR_LEVELS.length - 1].color;
}

export function ActivityCalendar({ shifts, period }: ActivityCalendarProps) {
  const calendarData = useMemo(() => {
    const earningsByDay = new Map<string, number>();
    shifts.forEach((shift) => {
      const current = earningsByDay.get(shift.date) || 0;
      earningsByDay.set(shift.date, current + shift.earnings);
    });

    const today = new Date();
    const startDate = subDays(today, DAYS_TO_SHOW - 1);
    const allDays = eachDayOfInterval({ start: startDate, end: today });

    return allDays.map((day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const earnings = earningsByDay.get(dateStr) || 0;
      return {
        date: dateStr,
        dayOfWeek: getDay(day),
        earnings,
        color: getColorForEarnings(earnings),
      };
    });
  }, [shifts]);

  const weeks = useMemo(() => {
    const weeksArray: (typeof calendarData)[] = [];
    let currentWeek: typeof calendarData = [];

    calendarData.forEach((day) => {
      if (day.dayOfWeek === 1 && currentWeek.length > 0) {
        weeksArray.push(currentWeek);
        currentWeek = [];
      }

      currentWeek.push(day);
    });

    if (currentWeek.length > 0) weeksArray.push(currentWeek);

    return weeksArray;
  }, [calendarData]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Календарь активности</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekColumn}>
            {week.map((day) => (
              <View
                key={day.date}
                style={[styles.daySquare, { backgroundColor: day.color }]}
              />
            ))}
          </View>
        ))}
      </ScrollView>
      <View style={styles.legend}>
        <Text style={styles.legendText}>0₽</Text>
        {COLOR_LEVELS.map((level, index) => (
          <View
            key={index}
            style={[styles.legendSquare, { backgroundColor: level.color }]}
          />
        ))}
        <Text style={styles.legendText}>5000+₽</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  scrollContent: {
    paddingRight: 16,
  },
  calendar: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 12,
  },
  weekColumn: {
    marginRight: 2,
  },
  daySquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginBottom: 2,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
    marginHorizontal: 4,
  },
  legendSquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginHorizontal: 1,
  },
});
