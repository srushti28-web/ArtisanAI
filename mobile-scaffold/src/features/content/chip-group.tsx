import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

type Props<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

export default function ChipGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View style={styles.group}>
      <Text style={typography.heading}>{label}</Text>
      <View style={styles.row}>
        {options.map((option) => (
          <Pressable key={option} onPress={() => onChange(option)}
            accessibilityState={{ selected: option === value }}
            style={[styles.chip, option === value && styles.active]}>
            <Text style={[typography.label, { color: option === value ? colors.onPrimary : colors.text }]}>
              {option}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
});
