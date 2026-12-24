import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { colors, typography } from '@/theme/app-theme';

export const unstable_settings = {
  initialRouteName: 'dashboard',
};

const icon =
  (name: SymbolViewProps['name']) =>
    ({ color }: { color: ColorValue }) => <SymbolView name={name} tintColor={color} size={24} />;

export default function TabsLayout() {
  return (
    <Tabs
      //initialRouteName="dashboard"
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: typography.label,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="products" options={{
        title: 'Products',
        tabBarIcon: icon({ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' })
      }} />
      <Tabs.Screen name="dashboard" options={{
        title: 'Home',
        tabBarIcon: icon({ ios: 'house', android: 'home', web: 'home' })
      }} />
      <Tabs.Screen name="mitra" options={{
        title: 'ChatBot AI',
        tabBarIcon: icon({ ios: 'message', android: 'chat', web: 'chat' })
      }} />
    </Tabs>
  );
}
