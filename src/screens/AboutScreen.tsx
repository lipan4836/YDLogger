import Ionicons from '@react-native-vector-icons/ionicons';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Linking,
} from 'react-native';
import { ICONS } from '../constants/icons';

const PRIMARY_COLOR = '#007aff';
const HEART_COLOR = '#ff2d55';
const TELEGRAM_USERNAME = 'lipan48';

export default function AboutScreen() {
  const handleRate = () => {
    // Когда будет ссылка: Linking.openURL('https://apps.rustore.ru/app/приложение');
    Alert.alert(
      'Скоро',
      'Ссылка на RuStore будет добавлена после публикации приложения',
    );
  };

  const handleDonate = () => {
    // Когда будет ссылка: Linking.openURL('https://boosty.to/профиль' или номер карты);
    Alert.alert(
      'Донат',
      'Здесь будет ссылка на Boosty или номер для перевода по СБП',
    );
  };

  const handleContact = () => {
    const url = `https://t.me/${TELEGRAM_USERNAME}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Ошибка', 'Не удалось открыть ссылку');
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Ionicons name={ICONS.info} size={48} color={PRIMARY_COLOR} />
        <Text style={styles.appName}>YDLogger</Text>
        <Text style={styles.version}>Версия 1.0.0</Text>
      </View>

      <View style={styles.messageCard}>
        <Text style={styles.greeting}>Привет! 👋</Text>
        <Text style={styles.text}>
          Это приложение я делал сам — в свободное время, по вечерам. Поработал
          я курьером в большой жёлтой компании. Как отследить свои финансы - не
          понял. Отсюда и родилась идея сделать это приложение, чтобы чётко
          видеть и понимать свой заработок.
        </Text>
        <Text style={styles.text}>
          Если оно помогло тебе, буду рад, если ты:
        </Text>

        <View style={styles.listItem}>
          <Ionicons
            name={ICONS.star}
            size={20}
            color={PRIMARY_COLOR}
            style={styles.listIcon}
          />
          <Text style={styles.listText}>
            Оставишь честный отзыв в RuStore — это очень помогает продвижению
          </Text>
        </View>

        <View style={styles.listItem}>
          <Ionicons
            name={ICONS.share}
            size={20}
            color={PRIMARY_COLOR}
            style={styles.listIcon}
          />
          <Text style={styles.listText}>Поделишься с коллегами-курьерами</Text>
        </View>

        <View style={styles.listItem}>
          <Ionicons
            name={ICONS.heart}
            size={20}
            color={HEART_COLOR}
            style={styles.listIcon}
          />
          <Text style={styles.listText}>
            Поддержишь разработку донатом — на кофе и энергосы :)
          </Text>
        </View>

        <Text style={[styles.text, styles.thanks]}>
          Спасибо, что пользуешься! 🙏 Ссылки ниже.
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.actionButton} onPress={handleRate}>
          <Ionicons name={ICONS.star} size={22} color="#fff" />
          <Text style={styles.actionButtonText}>Оценить в RuStore</Text>
        </Pressable>

        <Pressable
          style={[styles.actionButton, styles.donateButton]}
          onPress={handleDonate}
        >
          <Ionicons name={ICONS.heart} size={22} color="#fff" />
          <Text style={styles.actionButtonText}>Поддержать разработчика</Text>
        </Pressable>

        <Pressable
          style={[styles.actionButton, styles.contactButton]}
          onPress={handleContact}
        >
          <Ionicons name={ICONS.mail} size={22} color="#fff" />
          <Text style={styles.actionButtonText}>Написать мне</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  version: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  messageCard: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  text: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  listIcon: {
    marginTop: 2,
    marginRight: 10,
  },
  listText: {
    flex: 1,
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
  },
  thanks: {
    marginTop: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PRIMARY_COLOR,
    padding: 16,
    borderRadius: 12,
    gap: 10,
  },
  donateButton: {
    backgroundColor: HEART_COLOR,
  },
  contactButton: {
    backgroundColor: '#34C759',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
