import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { PeriodComparison as PeriodComparisonType } from '../utils/stats';
import { ICONS } from '../constants/icons';
import { CourierType } from '../types';

interface PeriodComparisonProps {
  comparison: PeriodComparisonType | null;
  courierType: CourierType;
}

function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(0)}%`;
}

const ICON_COLOR = '#007AFF';
const ICON_SIZE = 20;

function getArrowIcon(value: number) {
  if (value > 0) {
    return <Ionicons name={ICONS.arrowUp} size={16} color="#34C759" />;
  }
  if (value < 0) {
    return <Ionicons name={ICONS.arrowDown} size={16} color="#FF3B30" />;
  }
  return <Ionicons name={ICONS.arrowForward} size={16} color="#8E8E93" />;
}

function getColor(value: number): string {
  if (value > 0) return '#34C759';
  if (value < 0) return '#FF3B30';
  return '#8E8E93';
}

export function PeriodComparison({
  comparison,
  courierType,
}: PeriodComparisonProps) {
  if (!comparison) return null;

  const { current, changes } = comparison;

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Ionicons name={ICONS.chart} size={20} color={ICON_COLOR} />
        <Text style={styles.title}>Сравнение с прошлым периодом</Text>
      </View>

      <View style={styles.row}>
        <View style={styles.labelContainer}>
          <Ionicons name={ICONS.earnings} size={ICON_SIZE} color={ICON_COLOR} />
          <Text style={styles.label}>Заработок</Text>
        </View>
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
        <View style={styles.labelContainer}>
          <Ionicons name={ICONS.orders} size={ICON_SIZE} color={ICON_COLOR} />
          <Text style={styles.label}>Заказы</Text>
        </View>
        <Text style={styles.value}>{current.totalOrders}</Text>
        <View style={styles.arrowContainer}>
          {getArrowIcon(changes.orders)}
          <Text style={[styles.percent, { color: getColor(changes.orders) }]}>
            {formatPercent(changes.orders)}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.labelContainer}>
          <Ionicons name={ICONS.hours} size={ICON_SIZE} color={ICON_COLOR} />
          <Text style={styles.label}>Часы</Text>
        </View>
        <Text style={styles.value}>{current.totalHours.toFixed(1)} ч</Text>
        <View style={styles.arrowContainer}>
          {getArrowIcon(changes.hours)}
          <Text style={[styles.percent, { color: getColor(changes.hours) }]}>
            {formatPercent(changes.hours)}
          </Text>
        </View>
      </View>

      {courierType !== 'foot' && (
        <View style={styles.row}>
          <View style={styles.labelContainer}>
            <Ionicons
              name={ICONS.mileage}
              size={ICON_SIZE}
              color={ICON_COLOR}
            />
            <Text style={styles.label}>Пробег</Text>
          </View>
          <Text style={styles.value}>
            {Math.round(current.totalMileage).toLocaleString()} км
          </Text>
          <View style={styles.arrowContainer}>
            {getArrowIcon(changes.mileage)}
            <Text
              style={[styles.percent, { color: getColor(changes.mileage) }]}
            >
              {formatPercent(changes.mileage)}
            </Text>
          </View>
        </View>
      )}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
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
