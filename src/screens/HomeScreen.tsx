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
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { endOfWeek, format, startOfWeek } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useCallback, useMemo, useState } from 'react';
import { resetDatabase } from '../db/database';
import { seedTestData } from '../utils/mockData';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ICONS } from '../constants/icons';
import { useSettings } from '../hooks/useSettings';
import { WelcomeModal } from '../components/WelcomeModal';
import { Shift } from '../types';
import { pluralize } from '../utils/pluralize';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;
type GroupPeriod = 'day' | 'week' | 'month';

interface ShiftGroup {
  id: string;
  title: string;
  summary: string;
  totalEarnings: number;
  shifts: Shift[];
}

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { shifts, loading, deleteShift, refresh } = useShifts();
  const { settings } = useSettings();
  const { width } = useWindowDimensions();

  const [period, setPeriod] = useState<GroupPeriod>('week');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(),
  );

  const optionFontSize = width < 340 ? 12 : width < 380 ? 13 : 14;

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // группировка
  const groupedShifts = useMemo(() => {
    const groups: ShiftGroup[] = [];

    shifts.forEach((shift) => {
      const date = new Date(shift.date);
      let groupId = '';
      let title = '';

      if (period === 'day') {
        groupId = format(date, 'yyyy-MM-dd');
        title = format(date, 'd MMMM yyyy', { locale: ru });
      } else if (period === 'week') {
        const start = startOfWeek(date, { weekStartsOn: 1 });
        const end = endOfWeek(date, { weekStartsOn: 1 });
        groupId = `week-${format(start, 'yyyy-MM-dd')}`;
        title = `${format(start, 'd MMM')} – ${format(end, 'd MMM yyyy', { locale: ru })}`;
      } else {
        groupId = format(date, 'yyyy-MM');
        title = format(date, 'MMMM yyyy', { locale: ru });
      }

      let group = groups.find((g) => g.id === groupId);
      if (!group) {
        group = {
          id: groupId,
          title,
          summary: '',
          totalEarnings: 0,
          shifts: [],
        };
        groups.push(group);
      }

      group.shifts.push(shift);
      group.totalEarnings += shift.earnings;
    });

    groups.sort((a, b) => b.id.localeCompare(a.id));

    // summary для каждой группы
    groups.forEach((group) => {
      const shiftsCount = group.shifts.length;
      const shiftsWord = pluralize(shiftsCount, 'смена', 'смены', 'смен');
      group.summary = `${shiftsCount} ${shiftsWord} • ${Math.round(group.totalEarnings).toLocaleString()} ₽`;

      group.shifts.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
    });

    return groups;
  }, [shifts, period]);

  const toggleSection = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const newSet = new Set(expandedSections);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedSections(newSet);
  };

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
        <>
          {/* Фильтр периодов */}
          <View style={styles.periodSelector}>
            {(['day', 'week', 'month'] as GroupPeriod[]).map((p) => (
              <Pressable
                key={p}
                style={[
                  styles.periodButton,
                  period === p && styles.periodButtonActive,
                ]}
                onPress={() => setPeriod(p)}
              >
                <Text
                  style={[
                    styles.periodButtonText,
                    period === p && styles.periodButtonTextActive,
                  ]}
                >
                  {p === 'day' ? 'День' : p === 'week' ? 'Неделя' : 'Месяц'}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Список с группировкой */}
          <FlatList
            data={groupedShifts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item: group }) => {
              const isExpanded = expandedSections.has(group.id);
              return (
                <View style={styles.groupContainer}>
                  <Pressable
                    style={styles.groupHeader}
                    onPress={() => toggleSection(group.id)}
                  >
                    <View style={styles.groupTitleContainer}>
                      <Text style={styles.groupTitle}>{group.title}</Text>
                      <Text style={styles.groupSummary}>{group.summary}</Text>
                    </View>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color="#666"
                    />
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.shiftsList}>
                      {group.shifts.map((shift) => (
                        <View key={shift.id} style={styles.shiftCard}>
                          <View style={styles.shiftHeader}>
                            <Text style={styles.shiftDate}>
                              {format(new Date(shift.date), 'dd MMMM yyyy', {
                                locale: ru,
                              })}
                            </Text>
                            <View style={styles.actionButtons}>
                              <Pressable
                                onPress={() =>
                                  navigation.navigate('AddShift', {
                                    shiftId: shift.id,
                                  })
                                }
                                style={styles.iconButton}
                              >
                                <Ionicons
                                  name={ICONS.edit}
                                  size={20}
                                  color="#007AFF"
                                />
                              </Pressable>
                              <Pressable
                                onPress={() => handleDeleteShift(shift.id)}
                                style={styles.iconButton}
                              >
                                <Ionicons
                                  name={ICONS.delete}
                                  size={20}
                                  color="#FF3B30"
                                />
                              </Pressable>
                            </View>
                          </View>

                          <View style={styles.shiftStats}>
                            {settings.courierType !== 'foot' && (
                              <View style={styles.statItem}>
                                <Ionicons
                                  name={ICONS.mileage}
                                  size={14}
                                  color="#666"
                                />
                                <Text style={styles.detailText}>
                                  {shift.mileage} км
                                </Text>
                              </View>
                            )}
                            <View style={styles.statItem}>
                              <Ionicons
                                name={ICONS.orders}
                                size={14}
                                color="#666"
                              />
                              <Text style={styles.detailText}>
                                {shift.ordersCount}
                              </Text>
                            </View>
                            <View style={styles.statItem}>
                              <Ionicons
                                name={ICONS.hours}
                                size={14}
                                color="#666"
                              />
                              <Text style={styles.detailText}>
                                {shift.hoursWorked}ч
                              </Text>
                            </View>
                            <View style={styles.statItem}>
                              <Ionicons
                                name={ICONS.earnings}
                                size={14}
                                color="#666"
                              />
                              <Text style={styles.detailText}>
                                {shift.netProfit === shift.earnings
                                  ? `${shift.earnings}₽`
                                  : `${Math.round(shift.netProfit || 0)}₽ / ${shift.earnings}₽`}
                              </Text>
                            </View>
                          </View>

                          {shift.notes ? (
                            <Text style={styles.notesText}>{shift.notes}</Text>
                          ) : null}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            }}
          />
        </>
      )}
      <WelcomeModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
    padding: 16,
    paddingBottom: 0,
  },
  button: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: { backgroundColor: '#34C759' },
  settingsButton: { backgroundColor: 'transparent', flex: 0.3 },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#666' },

  // Фильтр периодов
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 4,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
  },
  periodButton: { flex: 1, padding: 8, borderRadius: 8, alignItems: 'center' },
  periodButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  periodButtonText: { fontSize: 13, color: '#666', fontWeight: '500' },
  periodButtonTextActive: { color: '#007AFF', fontWeight: '600' },

  // Группы
  listContainer: { paddingHorizontal: 16, paddingBottom: 32 },
  groupContainer: {
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  groupTitleContainer: { flex: 1 },
  groupTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  groupSummary: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
    marginTop: 2,
  },

  // Карточки смен внутри группы
  shiftsList: { borderTopWidth: 1, borderTopColor: '#e0e0e0' },
  shiftCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  shiftDate: { fontSize: 15, fontWeight: '600', color: '#333' },
  actionButtons: { flexDirection: 'row', gap: 12 },
  iconButton: { padding: 4 },
  shiftStats: { flexDirection: 'row', justifyContent: 'space-between' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailText: { fontSize: 13, color: '#666', fontWeight: '500' },
  notesText: {
    marginTop: 10,
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
  },

  // Dev tools
  devToolsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  seedButton: { backgroundColor: '#34C759', borderColor: '#28A745' },
  devButton: {
    backgroundColor: '#FF9500',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF6B00',
    borderStyle: 'dashed',
    flex: 1,
  },
  devButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
