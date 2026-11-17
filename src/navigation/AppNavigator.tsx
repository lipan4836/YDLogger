import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import AddShiftScreen from '../screens/AddShiftScreen';
import StatsScreen from '../screens/StatsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AboutScreen from '../screens/AboutScreen';

export type RootStackParamList = {
  Home: undefined;
  AddShift: { shiftId?: number } | undefined;
  Stats: undefined;
  Settings: undefined;
  About: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Мои смены' }}
        />
        <Stack.Screen
          name="AddShift"
          component={AddShiftScreen}
          options={{ title: 'Добавить смену' }}
        />
        <Stack.Screen
          name="Stats"
          component={StatsScreen}
          options={{ title: 'Статистика' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Настройки' }}
        />
        <Stack.Screen
          name="About"
          component={AboutScreen}
          options={{ title: 'О приложении' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
