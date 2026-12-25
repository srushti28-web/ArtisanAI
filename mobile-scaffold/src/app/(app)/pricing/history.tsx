import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getPricingHistory, type PricingRecord } from '@/features/pricing/pricing-mock';
import ResultCards from '@/features/pricing/result-cards';
import { colors, spacing, typography } from '@/theme/app-theme';

export default function PricingHistoryScreen() {
  const router = useRouter();
  const [records, setRecords] = useState<PricingRecord[]>([]);

  useFocusEffect(useCallback(() => { getPricingHistory().then(setRecords); }, []));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>
      <Text style={typography.title}>Pricing History</Text>
      {records.length === 0 && <Text style={typography.body}>No saved pricing yet.</Text>}
      {records.map(({ id, productName, savedAt, input, result }) => (
        <View key={id} style={styles.entry}>
          <Text style={typography.heading}>{productName}</Text>
          <Text style={typography.body}>
            {new Date(savedAt).toLocaleString()} · Batch of {input.quantity} · Costs {input.mode.toLowerCase()}
          </Text>
          <Text style={typography.body}>
            Material ₹{input.material} · Labour ₹{input.labour} · Other ₹{input.other}
          </Text>
          <Text style={typography.body}>
            Margin {input.margin}% · Discount {input.discount}% · Commission {input.commission}%
          </Text>
          <ResultCards result={result} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 55, gap: spacing.lg },
  link: { ...typography.heading, color: colors.primary },
  entry: { gap: spacing.sm },
});
