// The one predefined template. A future PDF renderer must follow this structure.
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/app-theme';
import type { CatalogueDocument } from './catalogue-mock';

const LABELS = {
  English: { materials: 'Materials', price: 'Price', ask: 'Contact for price' },
  Hindi: { materials: 'सामग्री', price: 'मूल्य', ask: 'मूल्य के लिए संपर्क करें' },
};

export default function CatalogueTemplate({ document }: { document: CatalogueDocument }) {
  const text = LABELS[document.language];
  return (
    <View style={styles.page}>
      <View style={styles.cover}>
        <Text style={styles.name}>{document.name}</Text>
        <Text style={styles.identity}>{document.identity}</Text>
      </View>
      {document.items.map((item) => (
        <View key={item.id} style={styles.item}>
          <Image source={{ uri: item.images[0] }} style={styles.image} />
          <Text style={typography.heading}>{item.product_name}</Text>
          {!!item.category && <Text style={typography.body}>{item.category}</Text>}
          {!!item.description && <Text style={typography.body}>{item.description}</Text>}
          {!!item.materials && <Text style={typography.body}>{text.materials}: {item.materials}</Text>}
          {document.showPrice && (
            <Text style={styles.price}>
              {item.selling_price === null ? text.ask : `${text.price}: ₹${item.selling_price}`}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radii.md, overflow: 'hidden', paddingBottom: spacing.md },
  cover: { backgroundColor: colors.primary, padding: spacing.lg, gap: spacing.xs },
  name: { ...typography.title, color: colors.onPrimary },
  identity: { ...typography.heading, color: colors.onPrimary },
  item: { padding: spacing.md, gap: spacing.xs },
  image: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.sm },
  price: { ...typography.heading, color: colors.primary },
});
