import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useAuth } from '@/features/auth/context/AuthContext';
import ActionCard from '@/features/home/action-card';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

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
        <Text style={styles.greeting} numberOfLines={1}>{greeting()}</Text>
        <Pressable onPress={handleLogout} accessibilityRole="button" style={styles.logout}>
          <Text style={styles.link}>Log out</Text>
        </Pressable>
      </View>
      <Text style={typography.title} numberOfLines={2}>Welcome, {artisan?.full_name || 'Artisan'}!</Text>
      <Text style={typography.body}>What would you like to do today?</Text>

      <Text style={styles.section}>Quick Actions</Text>
      <ActionCard title="Add New Product" onPress={() => router.push('/add-product')}
        icon={{ ios: 'plus.square', android: 'add_box', web: 'add_box' }} />
      <ActionCard title="Make a Catalogue" onPress={() => router.push('/catalogue')}
        icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }} />

      <Pressable accessibilityRole="button" onPress={() => router.push('/image-studio')}
        style={({ pressed }) => [styles.featured, pressed && styles.pressed]}>
        <SymbolView name={{ ios: 'wand.and.stars', android: 'auto_fix_high', web: 'auto_fix_high' }}
          tintColor={colors.onPrimary} size={32} />
        <View style={styles.featuredText}>
          <Text style={styles.featuredTitle} numberOfLines={1}>AI Image Studio</Text>
          <Text style={styles.featuredSubtitle} numberOfLines={1}>Enhance your product photos</Text>
        </View>
      </Pressable>

      <Text style={styles.section}>Your Tools</Text>
      <View style={styles.grid}>
        <ActionCard tile title="AI Content Creation" onPress={() => router.push('/content')}
          icon={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} />
        <ActionCard tile title="Smart Pricing" onPress={() => router.push('/pricing')}
          icon={{ ios: 'tag', android: 'sell', web: 'sell' }} />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { ...typography.label, color: colors.muted },
  section: { ...typography.heading, marginTop: spacing.md },
  grid: { flexDirection: 'row', gap: spacing.md },
  featured: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 88,
    padding: spacing.md, marginTop: spacing.md, borderRadius: radii.lg, backgroundColor: colors.primary },
  featuredText: { flex: 1, gap: spacing.xs },
  featuredTitle: { ...typography.heading, fontSize: 19, color: colors.onPrimary },
  featuredSubtitle: { ...typography.body, color: colors.onPrimary },
  pressed: { opacity: 0.8 },
  logout: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radii.sm,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  link: { ...typography.label, color: colors.primary },
});

// import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
// import { useRouter } from 'expo-router';
// import { SymbolView } from 'expo-symbols';
// import { useAuth } from '@/features/auth/context/AuthContext';
// import ActionCard from '@/features/home/action-card';
// import { colors, radii, spacing, typography } from '@/theme/app-theme';

// function greeting() {
//   const hour = new Date().getHours();
//   if (hour < 12) return 'GOOD MORNING';
//   return hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
// }

// export default function HomeScreen() {
//   const router = useRouter();
//   const { artisan, logout } = useAuth();

//   async function handleLogout() {
//     await logout();
//     router.replace('/');
//   }

//   return (
//     <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
//       <View style={styles.topRow}>
//         <Text style={styles.greeting} numberOfLines={1}>{greeting()}</Text>
//         <Pressable onPress={handleLogout} accessibilityRole="button" style={styles.logout}>
//           <Text style={styles.link}>Log out</Text>
//         </Pressable>
//       </View>
//       <Text style={typography.title} numberOfLines={2}>Welcome, {artisan?.full_name || 'Artisan'}!</Text>
//       <Text style={typography.body}>What would you like to do today?</Text>

//       <Text style={styles.section}>Quick Actions</Text>
//       <ActionCard title="Add New Product" onPress={() => router.push('/add-product')}
//         icon={{ ios: 'plus.square', android: 'add_box', web: 'add_box' }} />
//       <ActionCard title="Take a Photo" onPress={() => router.push('/take-photo')}
//         icon={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }} />
//       <ActionCard title="Make a Catalogue" onPress={() => router.push('/catalogue')}
//         icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }} />

//       <Pressable accessibilityRole="button" onPress={() => router.push('/image-studio')}
//         style={({ pressed }) => [styles.featured, pressed && styles.pressed]}>
//         <SymbolView name={{ ios: 'wand.and.stars', android: 'auto_fix_high', web: 'auto_fix_high' }}
//           tintColor={colors.onPrimary} size={32} />
//         <View style={styles.featuredText}>
//           <Text style={styles.featuredTitle} numberOfLines={1}>AI Image Studio</Text>
//           <Text style={styles.featuredSubtitle} numberOfLines={1}>Enhance your product photos</Text>
//         </View>
//       </Pressable>

//       <Text style={styles.section}>Your Tools</Text>
//       <View style={styles.grid}>
//         <ActionCard tile title="AI Content Creation" onPress={() => router.push('/content')}
//           icon={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} />
//         <ActionCard tile title="Smart Pricing" onPress={() => router.push('/pricing')}
//           icon={{ ios: 'tag', android: 'sell', web: 'sell' }} />
//       </View>

//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   screen: { flex: 1, backgroundColor: colors.background },
//   content: { padding: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
//   topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   greeting: { ...typography.label, color: colors.muted },
//   section: { ...typography.heading, marginTop: spacing.md },
//   grid: { flexDirection: 'row', gap: spacing.md },
//   featured: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 88,
//     padding: spacing.md, marginTop: spacing.md, borderRadius: radii.lg, backgroundColor: colors.primary },
//   featuredText: { flex: 1, gap: spacing.xs },
//   featuredTitle: { ...typography.heading, fontSize: 19, color: colors.onPrimary },
//   featuredSubtitle: { ...typography.body, color: colors.onPrimary },
//   pressed: { opacity: 0.8 },
//   logout: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radii.sm,
//     borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
//   link: { ...typography.label, color: colors.primary },
// });
