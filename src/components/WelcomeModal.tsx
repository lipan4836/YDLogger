import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { getSetting, setSetting } from '../db/database';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ICONS } from '../constants/icons';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function WelcomeModal() {
  const navigation = useNavigation<NavigationProp>();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    const hasSeenWelcome = await getSetting('hasSeenWelcome');
    if (hasSeenWelcome !== 'true') {
      setVisible(true);
    }
  };

  const handleClose = async () => {
    await setSetting('hasSeenWelcome', 'true');
    setVisible(false);
  };

  const handleLearnMore = async () => {
    await handleClose();
    navigation.navigate('About');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.iconWrapper}>
            <Ionicons name={ICONS.heart} size={48} color="#FF2D55" />
          </View>

          <Text style={styles.title}>Привет! 👋</Text>

          <Text style={styles.text}>Спасибо, что пользуешься YDLogger!</Text>

          <Text style={styles.text}>
            Это приложение для учёта смен курьеров — я сделал его сам, потому
            что мне не хватало удобного инструмента.
          </Text>

          <Text style={styles.text}>
            Здесь ты можешь отслеживать заработок, расходы, пробег и смотреть
            статистику по дням, неделям и месяцам.
          </Text>

          <Pressable style={styles.learnMoreButton} onPress={handleLearnMore}>
            <Text style={styles.learnMoreText}>Узнать больше о приложении</Text>
          </Pressable>

          <Pressable style={styles.closeButton} onPress={handleClose}>
            <Text style={styles.closeText}>Понятно, начать работу</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    maxWidth: 400,
    width: '100%',
  },
  iconWrapper: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#333',
  },
  text: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 12,
    textAlign: 'center',
  },
  learnMoreButton: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  learnMoreText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    textAlign: 'center',
  },
  closeButton: {
    marginTop: 12,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#007AFF',
  },
  closeText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
});
