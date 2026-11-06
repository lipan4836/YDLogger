import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useShifts } from '../hooks/useShifts';
import { useEffect, useState } from 'react';
import { DatePicker } from '../components/DatePicker';
import { getLastShift, getShiftById, updateShift } from '../db/database';
import { RootStackParamList } from '../navigation/AppNavigator';

type AddShiftRouteProp = RouteProp<RootStackParamList, 'AddShift'>;

export default function AddShiftScreen() {
  const navigation = useNavigation();
  const route = useRoute<AddShiftRouteProp>();
  const { addShift, refresh } = useShifts();

  const shiftId = route.params?.shiftId;
  const isEditing = !!shiftId;

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState('');
  const [orders, setOrders] = useState('');
  const [fuelConsumption, setFuelConsumption] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');
  const [earnings, setEarnings] = useState('');
  const [hoursWorked, setHoursWorked] = useState('');

  useEffect(() => {
    if (isEditing && shiftId) {
      loadShiftData(shiftId);
    } else {
      loadDefaults();
    }
  }, [shiftId]);

  const loadShiftData = async (id: number) => {
    const shift = await getShiftById(id);
    if (shift) {
      setDate(shift.date);
      setMileage(shift.mileage.toString());
      setOrders(shift.ordersCount.toString());
      setFuelConsumption(shift.fuelConsumption.toString());
      setFuelPrice(shift.fuelPrice.toString());
      setEarnings(shift.earnings.toString());
      setHoursWorked(shift.hoursWorked.toString());
    }
  };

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

    const shiftData = {
      date,
      mileage: Number(mileage),
      ordersCount: Number(orders),
      fuelConsumption: Number(fuelConsumption),
      fuelPrice: Number(fuelPrice),
      earnings: Number(earnings),
      hoursWorked: Number(hoursWorked),
    };

    try {
      if (isEditing && shiftId) {
        await updateShift(shiftId, shiftData);
      } else {
        await addShift(shiftData);
      }
      await refresh();
      navigation.goBack();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось сохранить смену');
    }
  };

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
        <Text style={styles.buttonText}>
          {isEditing ? 'Сохранить изменения' : 'Сохранить'}
        </Text>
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
