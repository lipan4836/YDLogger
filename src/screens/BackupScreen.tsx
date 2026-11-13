import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { File } from 'expo-file-system';
import { exportBackup, importBackup } from '../utils/backup';
import { useShifts } from '../hooks/useShifts';
import { useState } from 'react';

export default function BackupScreen() {
  const { refresh } = useShifts();
  const [loading, setLoading] = useState(false);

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

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Бэкап данных</Text>
      <Text style={styles.description}>
        Экспортируйте данные, чтобы сохранить их или перенести на другое
        устройство. Импортируйте ранее сохранённый файл для восстановления.
      </Text>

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
          <Text style={styles.warning}> Все текущие данные будут удалены!</Text>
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
        Рекомендуем регулярно делать экспорт, чтобы не потерять данные в случае
        переустановки приложения или смены устройства.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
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
});
