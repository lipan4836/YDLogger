import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import {
  calculateMetrics,
  aggregateShiftsByPeriod,
  Period,
  getTopDays,
  getPeriodComparison,
} from '../utils/stats';
import { useShifts } from '../hooks/useShifts';
import { useMemo, useState } from 'react';
import { StatsCard } from '../components/StatsCard';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { TopDays } from '../components/TopDays';
import { ActivityCalendar } from '../components/ActivityCalendar';
import { PeriodComparison } from '../components/PeriodComparison';
import { useSettings } from '../hooks/useSettings';

// TODO округления по оси Y в граффиках

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Неделя' },
  { key: 'month', label: 'Месяц' },
  { key: 'quarter', label: 'Квартал' },
  { key: 'year', label: 'Год' },
  { key: 'all', label: 'Всё' },
];

const CHART_TYPES = [
  { key: 'earnings', label: 'Заработок' },
  { key: 'orders', label: 'Заказы' },
  { key: 'mileage', label: 'Пробег' },
  { key: 'efficiency', label: 'Эффект' },
] as const;

type ChartType = (typeof CHART_TYPES)[number]['key'];

// ограничение точек в графике
const MAX_CHART_POINTS = 12;

export default function StatsScreen() {
  const { shifts } = useShifts();
  const { settings } = useSettings();
  const [period, setPeriod] = useState<Period>('month');
  const [chartType, setChartType] = useState<ChartType>('earnings');

  const isFoot = settings.courierType === 'foot';

  const availableChartTypes = isFoot
    ? CHART_TYPES.filter((ct) => ct.key !== 'mileage')
    : CHART_TYPES;

  const metrics = useMemo(() => {
    return calculateMetrics(shifts, period);
  }, [shifts, period]);

  const aggregatedData = useMemo(
    () => aggregateShiftsByPeriod(shifts, period),
    [shifts, period],
  );

  const topDays = useMemo(() => getTopDays(shifts, period), [shifts, period]);

  const screenWidth = Dimensions.get('window').width - 48;

  const chartData = useMemo(() => {
    const labels = aggregatedData.map((d) => d.label);
    let datasetsData: number[] = [0];

    switch (chartType) {
      case 'earnings':
        datasetsData =
          aggregatedData.length > 0
            ? aggregatedData.map((d) => Math.round(d.earnings))
            : [0];
        break;
      case 'orders':
        datasetsData =
          aggregatedData.length > 0
            ? aggregatedData.map((d) => Math.round(d.orders))
            : [0];
        break;
      case 'mileage':
        datasetsData =
          aggregatedData.length > 0
            ? aggregatedData.map((d) => Math.round(d.mileage))
            : [0];
        break;
      case 'efficiency':
        datasetsData =
          aggregatedData.length > 0
            ? aggregatedData.map((d) =>
                d.hours > 0 ? Math.round(d.netProfit / d.hours) : 0,
              )
            : [0];
        break;
    }

    return {
      labels,
      datasets: [{ data: datasetsData }],
    };
  }, [aggregatedData, chartType, period]);

  const getChartConfig = () => ({
    backgroundColor: '#f5f5f5',
    backgroundGradientFrom: '#f5f5f5',
    backgroundGradientTo: '#f5f5f5',
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
    propsForDots: { r: '4' },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#e0e0e0',
    },
  });

  const getYAxisSuffix = () => {
    switch (chartType) {
      case 'earnings':
      case 'efficiency':
        return '₽';
      case 'orders':
        return '';
      case 'mileage':
        return 'км';
    }
  };

  const renderChart = () => {
    if (aggregatedData.length === 0) {
      return (
        <View style={styles.emptyChart}>
          <Text style={styles.emptyChartText}>
            Нет данных за выбранный период
          </Text>
        </View>
      );
    }

    const formatYLabel = (label: string) => {
      const num = parseFloat(label);
      if (isNaN(num)) return label;
      return Math.round(num).toString() + getYAxisSuffix();
    };

    const baseConfig = {
      backgroundColor: '#f5f5f5',
      backgroundGradientFrom: '#f5f5f5',
      backgroundGradientTo: '#f5f5f5',
      color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
      labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
      propsForDots: { r: '4' },
      propsForBackgroundLines: {
        strokeDasharray: '',
        stroke: '#e0e0e0',
      },
    };

    const barChartConfig = {
      ...baseConfig,
      formatYLabel,
    };

    const commonProps = {
      data: chartData,
      width: screenWidth,
      height: 220,
      yAxisLabel: '',
      yAxisSuffix: '',
      fromZero: true,
      segments: 4,
      style: styles.chart,
    };

    if (chartType === 'earnings' || chartType === 'mileage') {
      return <BarChart {...commonProps} chartConfig={barChartConfig} />;
    }

    return (
      <LineChart
        {...commonProps}
        chartConfig={baseConfig}
        formatYLabel={formatYLabel}
        bezier
      />
    );
  };

  const comparison = useMemo(
    () => getPeriodComparison(shifts, period),
    [shifts, period],
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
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
      {/* свитчеры графиков */}
      <View style={styles.chartTabs}>
        {availableChartTypes.map((ct) => (
          <Pressable
            key={ct.key}
            style={[
              styles.chartTab,
              chartType === ct.key && styles.chartTabActive,
            ]}
            onPress={() => setChartType(ct.key)}
          >
            <Text
              style={[
                styles.chartTabText,
                chartType === ct.key && styles.chartTabTextActive,
              ]}
            >
              {ct.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {/* график */}
      <View style={styles.chartContainer}>{renderChart()}</View>
      {/* календарь активности */}
      <ActivityCalendar shifts={shifts} period={period} />
      {/* сравнение с прошлым периодом */}
      <PeriodComparison
        comparison={comparison}
        courierType={settings.courierType}
      />
      {/* финансы */}
      <Text style={styles.sectionTitle}>Финансы</Text>
      <View style={styles.cardsRow}>
        <StatsCard
          title="Общий заработок"
          value={`${Math.round(metrics.totalEarnings).toLocaleString()}₽`}
          color="#007aff"
        />
        {!isFoot && (
          <StatsCard
            title="Расходы на топливо"
            value={`${Math.round(metrics.totalFuelCost).toLocaleString()}₽`}
            color="#FF9500"
          />
        )}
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
        {!isFoot && (
          <StatsCard
            title="Заработок на км"
            value={`${Math.round(metrics.earningsPerKm)}₽/км`}
            color="#FF2D55"
          />
        )}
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
        {!isFoot && (
          <StatsCard
            title="Общий пробег"
            value={`${Math.round(metrics.totalMileage)}км`}
            color="#007AFF"
          />
        )}
        <StatsCard
          title="Всего заказов"
          value={metrics.totalOrders}
          color="#007AFF"
        />
      </View>
      <TopDays
        bestEarnings={topDays.bestEarnings}
        bestOrders={topDays.bestOrders}
        bestHours={topDays.bestHours}
        bestMileage={topDays.bestMileage}
        courierType={settings.courierType}
      />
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
  chartTabs: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  chartTab: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  chartTabActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  chartTabText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  chartTabTextActive: {
    color: '#007AFF',
    fontWeight: '600',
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
