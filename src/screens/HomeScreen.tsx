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
  useWindowDimensions,
} from 'react-native';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useCallback } from 'react';
import { resetDatabase } from '../db/database';
import { seedTestData } from '../utils/mockData';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ICONS } from '../constants/icons';
import { useSettings } from '../hooks/useSettings';
import { WelcomeModal } from '../components/WelcomeModal';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { shifts, loading, deleteShift, refresh } = useShifts();
  const { settings } = useSettings();
  const { width } = useWindowDimensions();

  const optionFontSize = width < 340 ? 12 : width < 380 ? 13 : 14;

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
          <Text style={[styles.buttonText, { fontSize: optionFontSize }]}>
            Добавить смену
          </Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.secondaryButton]}
          onPress={() => navigation.navigate('Stats')}
        >
          <Text style={[styles.buttonText, { fontSize: optionFontSize }]}>
            Статистика
          </Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.settingsButton]}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons name={ICONS.settings} size={22} color="#000" />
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
                    style={styles.iconButton}
                  >
                    <Ionicons name={ICONS.edit} size={22} color="#007AFF" />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteShift(item.id)}
                    style={styles.iconButton}
                  >
                    <Ionicons name={ICONS.delete} size={22} color="#FF3B30" />
                  </Pressable>
                </View>
              </View>
              <View style={styles.shiftStats}>
                {settings.courierType !== 'foot' && (
                  <View style={styles.statItem}>
                    <Ionicons name={ICONS.mileage} size={14} color="#666" />
                    <Text style={styles.detailText}>{item.mileage} км</Text>
                  </View>
                )}
                <View style={styles.statItem}>
                  <Ionicons name={ICONS.orders} size={14} color="#666" />
                  <Text style={styles.detailText}>{item.ordersCount}</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name={ICONS.hours} size={14} color="#666" />
                  <Text style={styles.detailText}>{item.hoursWorked}ч</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name={ICONS.earnings} size={14} color="#666" />
                  <Text style={styles.detailText}>
                    {Math.round(item.netProfit || 0)}₽
                  </Text>
                </View>
              </View>
              {item.notes ? (
                <Text style={styles.notesText}>{item.notes}</Text>
              ) : null}
            </View>
          )}
        />
      )}
      <WelcomeModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
    marginBottom: 16,
    padding: 0,
  },
  button: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: { backgroundColor: '#34C759' },
  settingsButton: {
    backgroundColor: 'transparent',
    flex: 0.3,
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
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
    marginBottom: 12,
  },
  shiftDate: { fontSize: 16, fontWeight: '600' },
  actionButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  iconButton: {
    padding: 4,
  },
  shiftStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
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
    borderWidth: 2,
    borderColor: '#FF6B00',
    borderStyle: 'dashed',
    flex: 1,
  },
  devButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  notesText: {
    marginTop: 10,
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
  },
});
