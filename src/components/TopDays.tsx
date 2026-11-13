import { View, Text, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Shift } from '../types';

interface TopDaysProps {
  bestEarnings: Shift | null;
  bestOrders: Shift | null;
  bestHours: Shift | null;
  bestMileage: Shift | null;
}

export function TopDays({bestEarnings,bestHours,bestMileage,bestOrders}: TopDaysProps) {
  if (!bestEarnings && !bestOrders && !bestHours && !bestMileage) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏆 Топ-дни</Text>
      
      {bestEarnings && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💰 Лучший заработок</Text>
          <Text style={styles.cardValue}>{bestEarnings.earnings.toLocaleString()} ₽</Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestEarnings.date), 'dd MMMM yyyy', { locale: ru })}
          </Text>
        </View>
      )}

      {bestOrders && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📦 Больше всего заказов</Text>
          <Text style={styles.cardValue}>{bestOrders.ordersCount} заказов</Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestOrders.date), 'dd MMMM yyyy', { locale: ru })}
          </Text>
        </View>
      )}

      {bestHours && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>⏱️ Самая длинная смена</Text>
          <Text style={styles.cardValue}>{bestHours.hoursWorked} ч</Text>
          <Text style={styles.cardDate}>
            {format(new Date(bestHours.date), 'dd MMMM yyyy', { locale: ru })}
          </Text>
        </View>
      )}

      {bestMileage && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🚗 Самый большой пробег</Text>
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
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
