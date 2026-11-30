import { View, Text, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { CourierType, Shift } from '../types';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ICONS } from '../constants/icons';
import { pluralize } from '../utils/pluralize';

interface TopDaysProps {
  bestEarnings: Shift | null;
  bestOrders: Shift | null;
  bestHours: Shift | null;
  bestMileage: Shift | null;
  courierType: CourierType;
}

const ICON_COLOR = '#007AFF';
const ICON_SIZE = 20;

export function TopDays({
  bestEarnings,
  bestHours,
  bestMileage,
  bestOrders,
  courierType,
}: TopDaysProps) {
  if (!bestEarnings && !bestOrders && !bestHours && !bestMileage) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Ionicons name={ICONS.trophy} size={22} color={ICON_COLOR} />
        <Text style={styles.title}>Топ-дни</Text>
      </View>

      {bestEarnings && (
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons
              name={ICONS.earnings}
              size={ICON_SIZE}
              color={ICON_COLOR}
            />
            <Text style={styles.cardTitle}>Лучший заработок</Text>
          </View>
          <Text style={styles.cardValue}>
            {bestEarnings.earnings.toLocaleString()} ₽
          </Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestEarnings.date), 'dd MMMM yyyy', {
              locale: ru,
            })}
          </Text>
        </View>
      )}

      {bestOrders && (
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name={ICONS.orders} size={ICON_SIZE} color={ICON_COLOR} />
            <Text style={styles.cardTitle}>Больше всего заказов</Text>
          </View>
          <Text style={styles.cardValue}>
            {bestOrders.ordersCount}{' '}
            {pluralize(bestOrders.ordersCount, 'заказ', 'заказа', 'заказов')}
          </Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestOrders.date), 'dd MMMM yyyy', { locale: ru })}
          </Text>
        </View>
      )}

      {bestHours && (
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name={ICONS.hours} size={ICON_SIZE} color={ICON_COLOR} />
            <Text style={styles.cardTitle}>Самая длинная смена</Text>
          </View>
          <Text style={styles.cardValue}>{bestHours.hoursWorked} ч</Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestHours.date), 'dd MMMM yyyy', { locale: ru })}
          </Text>
        </View>
      )}

      {bestMileage && courierType !== 'foot' && (
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons
              name={ICONS.mileage}
              size={ICON_SIZE}
              color={ICON_COLOR}
            />
            <Text style={styles.cardTitle}>Самый большой пробег</Text>
          </View>
          <Text style={styles.cardValue}>{bestMileage.mileage} км</Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestMileage.date), 'dd MMMM yyyy', { locale: ru })}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  card: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 13,
    color: '#999',
  },
});
