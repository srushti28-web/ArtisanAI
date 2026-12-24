import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

type Props = {
  title: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  tile?: boolean;
};

export default function ActionCard({ title, icon, onPress, tile }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, tile && styles.tile, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <SymbolView name={icon} tintColor={colors.primary} size={28} />
      </View>
      <Text style={[typography.heading, tile ? styles.tileText : styles.rowText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 80,
    padding: spacing.md, backgroundColor: colors.surface, borderWidth: 1,
    borderColor: colors.border, borderRadius: radii.lg },
  tile: { flex: 1, flexDirection: 'column', justifyContent: 'center', minHeight: 128 },
  pressed: { opacity: 0.7 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  tileText: { textAlign: 'center' },
});
