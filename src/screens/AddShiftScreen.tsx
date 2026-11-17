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
import { useSettings } from '../hooks/useSettings';

type AddShiftRouteProp = RouteProp<RootStackParamList, 'AddShift'>;

export default function AddShiftScreen() {
  const navigation = useNavigation();
  const route = useRoute<AddShiftRouteProp>();
  const { addShift, refresh } = useShifts();
  const { settings } = useSettings();

  const shiftId = route.params?.shiftId;
  const isEditing = !!shiftId;

  const isAuto = settings.courierType === 'auto';
  const isRented = settings.vehicleOwnership === 'rented';

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState('');
  const [orders, setOrders] = useState('');
  const [fuelConsumption, setFuelConsumption] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');
  const [rentalCost, setRentalCost] = useState('');
  const [earnings, setEarnings] = useState('');
  const [hoursWorked, setHoursWorked] = useState('');
  const [notes, setNotes] = useState('');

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
      setRentalCost((shift.rentalCost || 0).toString());
      setEarnings(shift.earnings.toString());
      setHoursWorked(shift.hoursWorked.toString());
      setNotes(shift.notes || '');
    }
  };

  const loadDefaults = async () => {
    const lastShift = await getLastShift();
    if (lastShift) {
      if (isAuto) {
        if (lastShift.fuelPrice > 0) {
          setFuelPrice(lastShift.fuelPrice.toString());
        }
        if (lastShift.fuelConsumption > 0) {
          setFuelConsumption(lastShift.fuelConsumption.toString());
        }
      }
      if (isRented && lastShift.rentalCost > 0) {
        setRentalCost(lastShift.rentalCost.toString());
      }
    }
  };

  const handleSave = async () => {
    const errors: string[] = [];

    if (!orders) errors.push('количество заказов');
    if (!hoursWorked) errors.push('отработанные часы');
    if (!earnings) errors.push('заработок');

    if (isAuto) {
      if (!mileage) errors.push('пробег');
      if (!fuelConsumption) errors.push('расход топлива');
      if (!fuelPrice) errors.push('цену бензина');
    }

    if (isRented && !rentalCost) errors.push('стоимость аренды');

    if (errors.length > 0) {
      Alert.alert('Ошибка', `Заполни поля: ${errors.join(', ')}`);
      return;
    }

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
      mileage: isAuto ? Number(mileage) : 0,
      ordersCount: Number(orders),
      fuelConsumption: isAuto ? Number(fuelConsumption) : 0,
      fuelPrice: isAuto ? Number(fuelPrice) : 0,
      earnings: Number(earnings),
      hoursWorked: Number(hoursWorked),
      rentalCost: isRented ? Number(rentalCost) : 0,
      notes: notes.trim() || null,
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <DatePicker label="Дата" value={date} onChange={setDate} />

      {isAuto && (
        <>
          <Text style={styles.label}>Пробег (км)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={mileage}
            onChangeText={setMileage}
            placeholder="0"
          />

          <Text style={styles.label}>Расход топлива (л/100км)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={fuelConsumption}
            onChangeText={setFuelConsumption}
            placeholder="0.0"
          />

          <Text style={styles.label}>Цена бензина (₽/л)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={fuelPrice}
            onChangeText={setFuelPrice}
            placeholder="0.0"
          />
        </>
      )}

      {isRented && (
        <>
          <Text style={styles.label}>Аренда за смену (₽)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={rentalCost}
            onChangeText={setRentalCost}
            placeholder="0"
          />
        </>
      )}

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

      <Text style={styles.label}>Заработок (₽)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={earnings}
        onChangeText={setEarnings}
        placeholder="0"
      />

      <Text style={styles.label}>Заметки (необязательно)</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Комментарий к смене"
        multiline
        numberOfLines={3}
        textAlignVertical="top"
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
  notesInput: {
    minHeight: 80,
  },
});
