import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getCatalogueHistory, type CatalogueRecord } from '@/features/catalogue/catalogue-mock';
import { colors, radii, spacing, typography } from '@/theme/app-theme';

export default function CatalogueHistoryScreen() {
  const router = useRouter();
  const [records, setRecords] = useState<CatalogueRecord[]>([]);

  useFocusEffect(useCallback(() => { getCatalogueHistory().then(setRecords); }, []));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} hitSlop={12}>
        <Text style={styles.link}>← Back</Text>
      </Pressable>
      <Text style={typography.title}>Catalogue History</Text>
      {records.length === 0 && <Text style={typography.body}>No catalogues yet.</Text>}
      {records.map((record) => (
        <Pressable key={record.id} style={styles.card}
          onPress={() => router.push({ pathname: '/catalogue/preview', params: { id: record.id } })}>
          <Text style={typography.heading}>{record.name}</Text>
          <Text style={typography.body}>
            {record.items.length} products · {record.language} · {new Date(record.createdAt).toLocaleString()}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: 16, gap: spacing.md },
  link: { ...typography.heading, color: colors.primary },
  card: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, gap: spacing.xs },
});
