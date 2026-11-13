import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useShifts } from '../hooks/useShifts';
import {
  ActivityIndicator,
  Pressable,
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useCallback } from 'react';
import { resetDatabase } from '../db/database';
import { seedTestData } from '../utils/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { shifts, loading, deleteShift, refresh } = useShifts();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const handleSeedTestData = async () => {
    Alert.alert(
      'Добавить тестовые смены?',
      'В базу данных будут добавлены тестовые смены за последние 2 месяца',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Добавить',
          onPress: async () => {
            try {
              await seedTestData();
              (await refresh(),
                Alert.alert('Успех', 'Тестовые данные добавлены'));
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось добавить тестовые данные');
            }
          },
        },
      ],
    );
  };

  const handleResetDB = async () => {
    Alert.alert(
      'Удалить базу данных?',
      'Все данные будут удалены. Это действие влечёт необратимы последствия!',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetDatabase();
              await refresh();
              Alert.alert('Успех', 'База данных удалена');
            } catch (err) {
              Alert.alert('Ошибка', 'Удалить базу данных не удалось');
            }
          },
        },
      ],
    );
  };

  const handleDeleteShift = (id: number) => {
    Alert.alert('Удалить смену?', 'Это действие нельзя отменить. Вы уверены?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => deleteShift(id),
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.buttons}>
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('AddShift')}
        >
          <Text style={styles.buttonText}>Добавить смену</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.secondaryButton]}
          onPress={() => navigation.navigate('Stats')}
        >
          <Text style={styles.buttonText}>Статистика</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.backupButton]}
          onPress={() => navigation.navigate('Backup')}
        >
          <Text style={styles.buttonText}>💾</Text>
        </Pressable>
      </View>

      {__DEV__ && (
        <View style={styles.devToolsContainer}>
          <Pressable style={styles.devButton} onPress={handleResetDB}>
            <Text style={styles.devButtonText}>Сбросить БД</Text>
          </Pressable>
          <Pressable
            style={[styles.devButton, styles.seedButton]}
            onPress={handleSeedTestData}
          >
            <Text style={styles.devButtonText}>Заполнить базу</Text>
          </Pressable>
        </View>
      )}

      {shifts.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Пока нет смен</Text>
          <Text style={styles.emptySubtext}>Добавь первую смену!</Text>
        </View>
      ) : (
        <FlatList
          data={shifts}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.shiftCard}>
              <View style={styles.shiftHeader}>
                <Text style={styles.shiftDate}>
                  {format(new Date(item.date), 'dd MMMM yyyy', { locale: ru })}
                </Text>
                <View style={styles.actionButtons}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('AddShift', { shiftId: item.id })
                    }
                  >
                    <Text style={styles.editButton}>✏️</Text>
                  </Pressable>
                  <Pressable onPress={() => handleDeleteShift(item.id)}>
                    <Text style={styles.deleteButton}>✕</Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.shiftStats}>
                <Text style={styles.detailText}>🚗 {item.mileage} км</Text>
                <Text style={styles.detailText}>
                  📦 {item.ordersCount} заказов
                </Text>
                <Text style={styles.detailText}>⏱️ {item.hoursWorked}ч</Text>
                <Text style={styles.detailText}>
                  💰 {Math.round(item.netProfit || 0)}₽ / {item.earnings}₽
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  buttons: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  button: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: { backgroundColor: '#34C759' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#666' },
  shiftCard: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shiftDate: { fontSize: 16, fontWeight: '600' },
  deleteButton: { fontSize: 20, color: '#FF3B30' },
  shiftStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  shiftDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  detailText: {
    fontSize: 12,
    color: '#666',
  },
  devToolsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  seedButton: {
    backgroundColor: '#34C759',
    borderColor: '#28A745',
  },
  devButton: {
    backgroundColor: '#FF9500',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FF6B00',
    borderStyle: 'dashed',
  },
  devButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    fontSize: 18,
  },
  backupButton: {
    backgroundColor: '#8E8E93',
    flex: 0.3,
  },
});
