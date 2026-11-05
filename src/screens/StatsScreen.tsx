import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { calculateMetrics, groupShiftsByDay, Period } from '../utils/stats';
import { useShifts } from '../hooks/useShifts';
import { useMemo, useState } from 'react';
import { StatsCard } from '../components/StatsCard';
import { BarChart } from 'react-native-chart-kit';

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

  const dailyData = useMemo(() => {
    return groupShiftsByDay(shifts, period);
  }, [shifts, period]);

  const chartData = useMemo(
    () => ({
      labels: dailyData.map((d) => d.date),
      datasets: [
        {
          data: dailyData.length > 0 ? dailyData.map((d) => d.earnings) : [0],
        },
      ],
    }),
    [dailyData],
  );

  const screenWidth = Dimensions.get('window').width - 48;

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
      {/* график заработка */}
      <Text style={styles.sectionTitle}>Заработок по дням</Text>
      <View style={styles.chartContainer}>
        {dailyData.length > 0 ? (
          <BarChart
            data={chartData}
            width={screenWidth}
            height={220}
            yAxisLabel=""
            yAxisSuffix="₽"
            fromZero
            showValuesOnTopOfBars={false}
            chartConfig={{
              backgroundColor: '#f5f5f5',
              backgroundGradientFrom: '#f5f5f5',
              backgroundGradientTo: '#f5f5f5',
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
              propsForDots: {
                r: '0',
              },
              propsForBackgroundLines: {
                strokeDasharray: '',
                stroke: '#e0e0e0',
              },
            }}
            style={styles.chart}
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartText}>
              Нет данных за выбранный период
            </Text>
          </View>
        )}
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
  chartContainer: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 12,
  },
  emptyChart: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  emptyChartText: {
    fontSize: 14,
    color: '#999',
  },
});
