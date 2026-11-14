import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { PeriodComparison as PeriodComparisonType } from '../utils/stats';

interface PeriodComparisonProps {
  comparison: PeriodComparisonType | null;
}

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(0)}%`;
}

function getArrowIcon(value: number) {
  if (value > 0) {
    return <Ionicons name="arrow-up" size={16} color="#34C759" />;
  }
  if (value < 0) {
    return <Ionicons name="arrow-down" size={16} color="#FF3B30" />;
  }
  return <Ionicons name="arrow-forward" size={16} color="#8E8E93" />;
}

function getColor(value: number): string {
  if (value > 0) return '#34C759';
  if (value < 0) return '#FF3B30';
  return '#8E8E93';
}

export function PeriodComparison({ comparison }: PeriodComparisonProps) {
  if (!comparison) return null;

  const { current, changes } = comparison;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Сравнение с прошлым периодом</Text>

      <View style={styles.row}>
        <Text style={styles.label}>💰 Заработок</Text>
        <Text style={styles.value}>
          {Math.round(current.totalEarnings).toLocaleString()} ₽
        </Text>
        <View style={styles.arrowContainer}>
          {getArrowIcon(changes.earnings)}
          <Text style={[styles.percent, { color: getColor(changes.earnings) }]}>
            {formatPercent(changes.earnings)}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>📦 Заказы</Text>
        <Text style={styles.value}>{current.totalOrders}</Text>
        <View style={styles.arrowContainer}>
          {getArrowIcon(changes.orders)}
          <Text style={[styles.percent, { color: getColor(changes.orders) }]}>
            {formatPercent(changes.orders)}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>⏱️ Часы</Text>
        <Text style={styles.value}>{current.totalHours.toFixed(1)} ч</Text>
        <View style={styles.arrowContainer}>
          {getArrowIcon(changes.hours)}
          <Text style={[styles.percent, { color: getColor(changes.hours) }]}>
            {formatPercent(changes.hours)}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>🚗 Пробег</Text>
        <Text style={styles.value}>
          {Math.round(current.totalMileage).toLocaleString()} км
        </Text>
        <View style={styles.arrowContainer}>
          {getArrowIcon(changes.mileage)}
          <Text style={[styles.percent, { color: getColor(changes.mileage) }]}>
            {formatPercent(changes.mileage)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
    minWidth: 80,
    textAlign: 'right',
  },
  arrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
    justifyContent: 'flex-end',
  },
  percent: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
});
