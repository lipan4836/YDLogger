import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { File } from 'expo-file-system';
import { exportBackup, importBackup } from '../utils/backup';
import { useShifts } from '../hooks/useShifts';
import { useSettings } from '../hooks/useSettings';
import { useState } from 'react';
import { CourierType, VehicleOwnership } from '../types';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ICONS } from '../constants/icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useNavigation } from '@react-navigation/native';

const ICON_COLOR = '#007AFF';
const ICON_SIZE = 22;

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'About'>;

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { refresh } = useShifts();
  const { settings, updateSettings } = useSettings();
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();

  const optionFontSize = width < 340 ? 12 : width < 380 ? 13 : 14;

  const handleExport = async () => {
    try {
      setLoading(true);
      await exportBackup();
    } catch (err: any) {
      Alert.alert('Ошибка экспорта', err.message || 'Не удалось созбать бэкап');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    Alert.alert(
      'Импорт данных',
      'Все текущие данные будут заменены данными из файла. Это действие нельзя отменить.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Импортировать',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);

              const pickResult = await File.pickFileAsync({});

              if (pickResult.canceled) {
                setLoading(false);
                return;
              }

              const pickedFile = pickResult.result;

              const content = await pickedFile.text();

              const count = await importBackup(content);
              await refresh();

              Alert.alert('Успех', `Импортировано смен: ${count}`);
            } catch (error: any) {
              console.error('Import error:', error);
              Alert.alert(
                'Ошибка импорта',
                error.message || 'Не удалось импортировать данные',
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const courierTypeOptions: { value: CourierType; label: string }[] = [
    { value: 'auto', label: 'Автомобиль' },
    { value: 'bike', label: 'Велосипед' },
    { value: 'foot', label: 'Пеший' },
  ];

  const vehicleOwnershipOptions: { value: VehicleOwnership; label: string }[] =
    [
      { value: 'owned', label: 'Личная' },
      { value: 'rented', label: 'Арендованная' },
    ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name={ICONS.profile} size={ICON_SIZE} color={ICON_COLOR} />
          <Text style={styles.sectionTitle}>Профиль</Text>
        </View>

        <Text style={styles.label}>Тип курьера</Text>
        <View style={styles.optionsContainer}>
          {courierTypeOptions.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.optionButton,
                settings.courierType === option.value &&
                  styles.optionButtonActive,
              ]}
              onPress={() => updateSettings({ courierType: option.value })}
            >
              <Text
                style={[
                  styles.optionText,
                  { fontSize: optionFontSize },
                  settings.courierType === option.value &&
                    styles.optionTextActive,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Техника</Text>
        <View style={styles.optionsContainer}>
          {vehicleOwnershipOptions.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.optionButton,
                settings.vehicleOwnership === option.value &&
                  styles.optionButtonActive,
              ]}
              onPress={() => updateSettings({ vehicleOwnership: option.value })}
            >
              <Text
                style={[
                  styles.optionText,
                  { fontSize: optionFontSize },
                  settings.vehicleOwnership === option.value &&
                    styles.optionTextActive,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name={ICONS.backup} size={ICON_SIZE} color={ICON_COLOR} />
          <Text style={styles.sectionTitle}>Бэкап данных</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Экспорт</Text>
          <Text style={styles.cardDescription}>
            Создать JSON-файл со всеми сменами. Его можно сохранить в облако,
            отправить себе в мессенджер или перенести на компьютер.
          </Text>
          <Pressable
            style={[
              styles.button,
              styles.exportButton,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleExport}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Экспорт...' : 'Экспортировать в JSON'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Импорт</Text>
          <Text style={styles.cardDescription}>
            Восстановить данные из ранее сохранённого JSON-файла.
            <Text style={styles.warning}>
              {' '}
              Все текущие данные будут удалены!
            </Text>
          </Text>
          <Pressable
            style={[
              styles.button,
              styles.importButton,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleImport}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Импорт...' : 'Импортировать из JSON'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.hint}>
          Рекомендуем регулярно делать экспорт, чтобы не потерять данные в
          случае переустановки приложения или смены устройства.
        </Text>
      </View>
      <View style={styles.section}>
        <Pressable
          style={styles.aboutButton}
          onPress={() => navigation.navigate('About')}
        >
          <Ionicons name={ICONS.info} size={22} color="#007AFF" />
          <Text style={styles.aboutButtonText}>О приложении</Text>
        </Pressable>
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
  section: {
    marginBottom: 24,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  optionButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  optionTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  warning: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  button: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  exportButton: {
    backgroundColor: '#007AFF',
  },
  importButton: {
    backgroundColor: '#FF9500',
  },
  buttonDisabled: {
    backgroundColor: '#999',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    marginTop: 8,
    fontSize: 13,
    color: '#666',
    backgroundColor: '#FFF9E6',
    padding: 12,
    borderRadius: 8,
    lineHeight: 18,
    borderWidth: 1,
    borderColor: '#FFE08A',
  },
  aboutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  aboutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
});
