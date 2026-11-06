import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useShifts } from '../hooks/useShifts';
import { useEffect, useState } from 'react';
import { DatePicker } from '../components/DatePicker';
import { getLastShift } from '../db/database';

export default function AddShiftScreen() {
  const navigation = useNavigation();
  const { addShift } = useShifts();

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState('');
  const [orders, setOrders] = useState('');
  const [fuelConsumption, setFuelConsumption] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');
  const [earnings, setEarnings] = useState('');
  const [hoursWorked, setHoursWorked] = useState('');

  const handleSave = async () => {
    if (
      !mileage ||
      !orders ||
      !fuelConsumption ||
      !fuelPrice ||
      !earnings ||
      !hoursWorked
    ) {
      Alert.alert('Ошибка', 'Заполни все поля');
      return;
    }

    await addShift({
      date,
      mileage: Number(mileage),
      ordersCount: Number(orders),
      fuelConsumption: Number(fuelConsumption),
      fuelPrice: Number(fuelPrice),
      earnings: Number(earnings),
      hoursWorked: Number(hoursWorked),
    });

    navigation.goBack();
  };

  useEffect(() => {
    const loadDefaults = async () => {
      const lastShift = await getLastShift();

      if (lastShift) {
        if (lastShift.fuelPrice > 0) {
          setFuelPrice(lastShift.fuelPrice.toString());
        }
        if (lastShift.fuelConsumption > 0) {
          setFuelConsumption(lastShift.fuelConsumption.toString());
        }
      }
    };

    loadDefaults();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <DatePicker label="Дата" value={date} onChange={setDate} />

      <Text style={styles.label}>Пробег(км)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={mileage}
        onChangeText={setMileage}
        placeholder="0"
      />

      <Text style={styles.label}>Количество заказов</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={orders}
        onChangeText={setOrders}
        placeholder="0"
      />

      <Text style={styles.label}>Отработано часов</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={hoursWorked}
        onChangeText={setHoursWorked}
        placeholder="0.0"
      />

      <Text style={styles.label}>Расход топлива(л/100км)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={fuelConsumption}
        onChangeText={setFuelConsumption}
        placeholder="0.0"
      />

      <Text style={styles.label}>Цена бензина(₽/л)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={fuelPrice}
        onChangeText={setFuelPrice}
        placeholder="0.0"
      />

      <Text style={styles.label}>Заработок(₽)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={earnings}
        onChangeText={setEarnings}
        placeholder="0"
      />

      <Pressable style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Сохранить</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  label: { fontSize: 16, marginBottom: 4, marginTop: 12, fontWeight: '500' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
