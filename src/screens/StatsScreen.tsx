import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { calculateMetrics, Period } from '../utils/stats';
import { useShifts } from '../hooks/useShifts';
import { useMemo, useState } from 'react';
import { StatsCard } from '../components/StatsCard';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Неделя' },
  { key: 'month', label: 'Месяц' },
  { key: 'quarter', label: 'Квартал' },
  { key: 'year', label: 'Год' },
  { key: 'all', label: 'Всё' },
];

export default function StatsScreen() {
  const { shifts } = useShifts();
  const [period, setPeriod] = useState<Period>('month');

  const metrics = useMemo(() => {
    return calculateMetrics(shifts, period);
  }, [shifts, period]);

  return (
    <ScrollView style={styles.container}>
      {/* свитчер периодов */}
      <View style={styles.periodSelector}>
        {PERIODS.map((p) => (
          <Pressable
            key={p.key}
            style={[
              styles.periodButton,
              period === p.key && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod(p.key)}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === p.key && styles.periodButtonTextActive,
              ]}
            >
              {p.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {/* финансы */}
      <Text style={styles.sectionTitle}>Финансы</Text>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Общий заработок"
          value={`${Math.round(metrics.totalEarnings).toLocaleString()}₽`}
          color="#007aff"
        />
        <StatsCard
          title="Расходы на топливо"
          value={`${Math.round(metrics.totalFuelCost).toLocaleString()}₽`}
          color="#FF9500"
        />
      </View>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Чистая прибыль"
          value={`${Math.round(metrics.netProfit).toLocaleString()}₽`}
          color="#34C759"
        />
        <StatsCard
          title="Средний за смену"
          value={`${Math.round(metrics.avgEarningsPerShift).toLocaleString()}₽`}
          color="#5856D6"
        />
      </View>
      {/* эффективность */}
      <Text style={styles.sectionTitle}>Эффективность</Text>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Заработок в час"
          value={`${Math.round(metrics.earningsPerHour)}₽/ч`}
          subtitle="чистая прибыль"
          color="#FF2D55"
        />
        <StatsCard
          title="Заработок на км"
          value={`${Math.round(metrics.earningsPerKm)}₽/км`}
          color="#FF2D55"
        />
      </View>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Заработок на заказ"
          value={`${Math.round(metrics.earningsPerOrder)}₽`}
          color="#FF2D55"
        />
        <StatsCard
          title="Средняя смена"
          value={`${metrics.avgShiftDuration.toFixed(1)}ч`}
          color="#5856D6"
        />
      </View>
      {/* активность */}
      <Text style={styles.sectionTitle}>Активность</Text>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Количество смен"
          value={metrics.totalShifts}
          color="#007AFF"
        />
        <StatsCard
          title="Всего часов"
          value={`${metrics.totalHours.toFixed(1)}ч`}
          color="#007AFF"
        />
      </View>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Общий пробег"
          value={`${Math.round(metrics.totalMileage)}км`}
          color="#007AFF"
        />
        <StatsCard
          title="Всего заказов"
          value={metrics.totalOrders}
          color="#007AFF"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  cardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
});
