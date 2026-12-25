import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/app-theme';
import type { PricingResult } from './calculate';

export default function ResultCards({ result }: { result: PricingResult }) {
  const rows: [string, number][] = [
    ['Total production cost', result.totalCost],
    ['Cost per product', result.costPerUnit],
    ['Minimum selling price (break-even, per product)', result.minimumPrice],
    ['Recommended selling price (per product)', result.recommendedPrice],
    ['Projected profit (whole batch)', result.projectedProfit],
  ];
  return (
    <View style={styles.list}>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.card}>
          <Text style={typography.body}>{label}</Text>
          <Text style={typography.title}>₹{value.toFixed(2)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md },
});
