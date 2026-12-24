import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/features/auth/context/AuthContext';
import ActionCard from '@/features/home/action-card';
import { colors, spacing, typography } from '@/theme/app-theme';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'GOOD MORNING';
  return hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
}

export default function HomeScreen() {
  const router = useRouter();
  const { artisan, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace('/');
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.topRow}>
        <Text style={styles.greeting}>{greeting()}</Text>
        <Pressable onPress={handleLogout} hitSlop={12}>
          <Text style={styles.link}>Log out</Text>
        </Pressable>
      </View>
      <Text style={typography.title}>Welcome, {artisan?.full_name || 'Artisan'}!</Text>
      <Text style={typography.body}>What would you like to do today?</Text>

      <Text style={styles.section}>Quick Actions</Text>
      <ActionCard title="Add New Product" onPress={() => router.push('/add-product')}
        icon={{ ios: 'plus.square', android: 'add_box', web: 'add_box' }} />
      <ActionCard title="Take a Photo" onPress={() => router.push('/take-photo')}
        icon={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }} />
      <ActionCard title="Make a Catalogue" onPress={() => router.push('/catalogue')}
        icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }} />

      <Text style={styles.section}>Your Tools</Text>
      <View style={styles.grid}>
        <ActionCard tile title="AI Content Creation" onPress={() => router.push('/content')}
          icon={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} />
        <ActionCard tile title="Smart Pricing" onPress={() => router.push('/pricing')}
          icon={{ ios: 'tag', android: 'sell', web: 'sell' }} />
      </View>

      <Pressable style={styles.studio} onPress={() => router.push('/image-studio')}>
        <Text style={styles.link}>Open AI Image Studio</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 55, gap: spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { ...typography.label, color: colors.muted },
  section: { ...typography.heading, marginTop: spacing.md },
  grid: { flexDirection: 'row', gap: spacing.md },
  studio: { alignItems: 'center', padding: spacing.md },
  link: { ...typography.label, color: colors.primary },
});
