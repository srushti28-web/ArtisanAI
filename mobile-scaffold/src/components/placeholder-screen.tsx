import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/theme/app-theme';

export default function PlaceholderScreen(props: { title: string; note: string; back?: boolean }) {
  const router = useRouter();
  return (
    <View style={styles.screen}>
      {props.back && (
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>
      )}
      <Text style={typography.title}>{props.title}</Text>
      <Text style={[typography.body, styles.note]}>{props.note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, paddingTop: 16 },
  back: { ...typography.heading, color: colors.primary, marginBottom: spacing.lg },
  note: { marginTop: spacing.sm },
});
