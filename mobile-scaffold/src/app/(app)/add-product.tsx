
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';

import { createProduct } from '@/features/products/services/product-mock';

export default function AddProductScreen() {
  const router = useRouter();

  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    const trimmedName = productName.trim();
    const parsedQuantity = Number(quantity);

    if (!trimmedName) {
      Alert.alert('Missing information', 'Enter a product name.');
      return;
    }

    if (
      !quantity.trim() ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 0
    ) {
      Alert.alert(
        'Invalid quantity',
        'Enter a whole number greater than or equal to zero.'
      );
      return;
    }

    try {
      setIsSaving(true);

      await createProduct({
        product_name: trimmedName,
        category: category.trim() || null,
        quantity: parsedQuantity,
      });

      Alert.alert('Success', 'Product added to your inventory.', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Unable to add product',
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.backText}>← Back to dashboard</Text>
      </Pressable>

      <Text style={styles.heading}>Add Product</Text>

      <Text style={styles.subtitle}>
        Add a finished product to your inventory.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Product name *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Handmade Pottery Vase"
          placeholderTextColor="#A39F94"
          value={productName}
          onChangeText={setProductName}
          maxLength={150}
        />

        <Text style={styles.label}>Category</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Pottery"
          placeholderTextColor="#A39F94"
          value={category}
          onChangeText={setCategory}
          maxLength={100}
        />

        <Text style={styles.label}>Available quantity *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter number of units"
          placeholderTextColor="#A39F94"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="number-pad"
        />

        <Pressable
          style={[
            styles.saveButton,
            isSaving && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Product</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F6EF',
  },
  content: {
    padding: 24,
    paddingTop: 55,
    paddingBottom: 40,
  },
  backText: {
    color: '#28634D',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 30,
  },
  heading: {
    color: '#303A32',
    fontSize: 27,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#858176',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 30,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EEECE4',
  },
  label: {
    color: '#303A32',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#F8F6EF',
    borderWidth: 1,
    borderColor: '#EEECE4',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#303A32',
  },
  saveButton: {
    backgroundColor: '#28634D',
    borderRadius: 11,
    padding: 15,
    alignItems: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
