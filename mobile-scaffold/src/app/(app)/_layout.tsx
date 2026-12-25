import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/app-theme';

export const unstable_settings = { initialRouteName: '(tabs)' };

export default function AppLayout() {
  // One top inset for every (app) screen, so content never scrolls under the status bar.
  const { top } = useSafeAreaInsets();
  // Other routes in (app) are registered automatically and open above the tabs.
  return (
    <Stack screenOptions={{
      headerShown: false,
      contentStyle: { paddingTop: top, backgroundColor: colors.background },
    }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
