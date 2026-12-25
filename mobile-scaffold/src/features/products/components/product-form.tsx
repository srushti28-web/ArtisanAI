import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { colors, radii, spacing, typography } from '@/theme/app-theme';
import type { Product, ProductInput } from '../types';

type Props = {
  title: string;
  initial?: Product;
  initialPhotoUri?: string;
  onSubmit: (input: ProductInput) => Promise<void>;
};

function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={typography.heading}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, props.multiline && styles.multiline]}
        {...props}
      />
    </View>
  );
}

export default function ProductForm({
  title,
  initial,
  initialPhotoUri,
  onSubmit,
}: Props) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(() => {
    const base = initial?.images ?? [];
    if (!initialPhotoUri) return base;
    return [initialPhotoUri, ...base.filter((uri) => uri !== initialPhotoUri)];
  });
  const [name, setName] = useState(initial?.product_name ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [materials, setMaterials] = useState(initial?.materials ?? '');
  const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : '');
  const [price, setPrice] = useState(initial?.selling_price?.toString() ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!initialPhotoUri) return;
    setImages((current) =>
      current.includes(initialPhotoUri)
        ? current
        : [initialPhotoUri, ...current]
    );
  }, [initialPhotoUri]);

  async function addImages(source: 'camera' | 'library') {
    try {
      if (
        source === 'camera' &&
        !(await ImagePicker.requestCameraPermissionsAsync()).granted
      ) {
        Alert.alert(
          'Camera access needed',
          'Allow camera access in your phone settings.'
        );
        return;
      }
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              quality: 0.8,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              quality: 0.8,
              allowsMultipleSelection: true,
            });
      if (!result.canceled) {
        setImages((current) => [
          ...new Set([...current, ...result.assets.map((a) => a.uri)]),
        ]);
      }
    } catch {
      Alert.alert('Unable to add photo', 'Please try again.');
    }
  }

  async function save() {
    const units = Number(quantity);
    const amount = price.trim();
    const error = !images.length
      ? 'Add at least one product image.'
      : !name.trim()
      ? 'Enter a product name.'
      : !category.trim()
      ? 'Enter a category.'
      : !/^\d+$/.test(quantity.trim())
      ? 'Enter quantity as a whole number (0 or more).'
      : amount && !/^\d+(\.\d{1,2})?$/.test(amount)
      ? 'Enter a valid price, or leave it empty.'
      : null;
    if (error) {
      Alert.alert('Check your details', error);
      return;
    }
    try {
      setSaving(true);
      await onSubmit({
        images,
        product_name: name.trim(),
        category: category.trim(),
        description: description.trim() || null,
        materials: materials.trim() || null,
        quantity: units,
        selling_price: amount ? Number(amount) : null,
      });
    } catch (err) {
      Alert.alert(
        'Unable to save',
        err instanceof Error ? err.message : 'Something went wrong.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.link}>← Back</Text>
        </Pressable>
        <Text style={typography.title}>{title}</Text>

        <Text style={typography.heading}>Product images *</Text>
        <View style={styles.row}>
          {images.map((uri) => (
            <Pressable
              key={uri}
              accessibilityLabel="Remove photo"
              onPress={() =>
                setImages((current) => current.filter((item) => item !== uri))
              }
            >
              <Image source={{ uri }} style={styles.thumb} />
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Pressable
            onPress={() => addImages('library')}
            style={styles.secondary}
          >
            <Text style={styles.link}>Gallery</Text>
          </Pressable>
          <Pressable
            onPress={() => addImages('camera')}
            style={styles.secondary}
          >
            <Text style={styles.link}>Camera</Text>
          </Pressable>
        </View>

        <Field
          label="Product name *"
          value={name}
          onChangeText={setName}
          maxLength={150}
        />
        <Field
          label="Category *"
          value={category}
          onChangeText={setCategory}
          maxLength={100}
        />
        <Field
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
        />
        <Field
          label="Materials used"
          value={materials}
          onChangeText={setMaterials}
          multiline
        />
        <Field
          label="Available quantity *"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="number-pad"
        />
        <Field
          label="Selling price (₹)"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
        />

        <Pressable
          style={[styles.button, saving && styles.disabled]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? 'Saving...' : 'Save Product'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.lg,
    paddingTop: 16,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  link: { ...typography.heading, color: colors.primary },
  field: { gap: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    padding: spacing.md,
    color: colors.text,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  thumb: { width: 84, height: 84, borderRadius: radii.sm },
  remove: {
    ...typography.label,
    color: colors.primary,
    textAlign: 'center',
    padding: spacing.xs,
  },
  secondary: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonText: { ...typography.heading, color: colors.onPrimary },
  disabled: { opacity: 0.6 },
});

// import { useState } from 'react';
// import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet,
//   Text, TextInput, View, type TextInputProps } from 'react-native';
// import { useRouter } from 'expo-router';
// import * as ImagePicker from 'expo-image-picker';
// import { colors, radii, spacing, typography } from '@/theme/app-theme';
// import type { Product, ProductInput } from '../types';

// type Props = { title: string; initial?: Product; onSubmit: (input: ProductInput) => Promise<void> };

// function Field({ label, ...props }: TextInputProps & { label: string }) {
//   return (
//     <View style={styles.field}>
//       <Text style={typography.heading}>{label}</Text>
//       <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted}
//         style={[styles.input, props.multiline && styles.multiline]} {...props} />
//     </View>
//   );
// }

// export default function ProductForm({ title, initial, onSubmit }: Props) {
//   const router = useRouter();
//   const [images, setImages] = useState<string[]>(initial?.images ?? []);
//   const [name, setName] = useState(initial?.product_name ?? '');
//   const [category, setCategory] = useState(initial?.category ?? '');
//   const [description, setDescription] = useState(initial?.description ?? '');
//   const [materials, setMaterials] = useState(initial?.materials ?? '');
//   const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : '');
//   const [price, setPrice] = useState(initial?.selling_price?.toString() ?? '');
//   const [saving, setSaving] = useState(false);

//   async function addImages(source: 'camera' | 'library') {
//     try {
//       if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
//         Alert.alert('Camera access needed', 'Allow camera access in your phone settings.');
//         return;
//       }
//       const result = source === 'camera'
//         ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
//         : await ImagePicker.launchImageLibraryAsync({
//             mediaTypes: ['images'], quality: 0.8, allowsMultipleSelection: true });
//       if (!result.canceled) {
//         setImages((current) => [...new Set([...current, ...result.assets.map((a) => a.uri)])]);
//       }
//     } catch {
//       Alert.alert('Unable to add photo', 'Please try again.');
//     }
//   }

//   async function save() {
//     const units = Number(quantity);
//     const amount = price.trim();
//     const error =
//       !images.length ? 'Add at least one product image.'
//       : !name.trim() ? 'Enter a product name.'
//       : !category.trim() ? 'Enter a category.'
//       : !/^\d+$/.test(quantity.trim()) ? 'Enter quantity as a whole number (0 or more).'
//       : amount && !/^\d+(\.\d{1,2})?$/.test(amount) ? 'Enter a valid price, or leave it empty.'
//       : null;
//     if (error) {
//       Alert.alert('Check your details', error);
//       return;
//     }
//     try {
//       setSaving(true);
//       await onSubmit({
//         images,
//         product_name: name.trim(),
//         category: category.trim(),
//         description: description.trim() || null,
//         materials: materials.trim() || null,
//         quantity: units,
//         selling_price: amount ? Number(amount) : null,
//       });
//     } catch (err) {
//       Alert.alert('Unable to save', err instanceof Error ? err.message : 'Something went wrong.');
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <KeyboardAvoidingView style={styles.screen} behavior="padding">
//       <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
//         <Pressable onPress={() => router.back()} hitSlop={12}>
//           <Text style={styles.link}>← Back</Text>
//         </Pressable>
//         <Text style={typography.title}>{title}</Text>

//         <Text style={typography.heading}>Product images *</Text>
//         <View style={styles.row}>
//           {images.map((uri) => (
//             <Pressable key={uri} accessibilityLabel="Remove photo"
//               onPress={() => setImages((current) => current.filter((item) => item !== uri))}>
//               <Image source={{ uri }} style={styles.thumb} />
//               <Text style={styles.remove}>Remove</Text>
//             </Pressable>
//           ))}
//         </View>
//         <View style={styles.row}>
//           <Pressable onPress={() => addImages('library')} style={styles.secondary}>
//             <Text style={styles.link}>Gallery</Text>
//           </Pressable>
//           <Pressable onPress={() => addImages('camera')} style={styles.secondary}>
//             <Text style={styles.link}>Camera</Text>
//           </Pressable>
//         </View>

//         <Field label="Product name *" value={name} onChangeText={setName} maxLength={150} />
//         <Field label="Category *" value={category} onChangeText={setCategory} maxLength={100} />
//         <Field label="Description" value={description} onChangeText={setDescription} multiline />
//         <Field label="Materials used" value={materials} onChangeText={setMaterials} multiline />
//         <Field label="Available quantity *" value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />
//         <Field label="Selling price (₹)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />

//         <Pressable style={[styles.button, saving && styles.disabled]} onPress={save} disabled={saving}>
//           <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save Product'}</Text>
//         </Pressable>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   screen: { flex: 1, backgroundColor: colors.background },
//   content: { padding: spacing.lg, paddingTop: 16, paddingBottom: spacing.xl, gap: spacing.md },
//   link: { ...typography.heading, color: colors.primary },
//   field: { gap: spacing.sm },
//   input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
//     borderRadius: radii.sm, padding: spacing.md, color: colors.text },
//   multiline: { minHeight: 90, textAlignVertical: 'top' },
//   row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
//   thumb: { width: 84, height: 84, borderRadius: radii.sm },
//   remove: { ...typography.label, color: colors.primary, textAlign: 'center', padding: spacing.xs },
//   secondary: { flex: 1, alignItems: 'center', padding: spacing.md, borderRadius: radii.md,
//     borderWidth: 1, borderColor: colors.primary },
//   button: { backgroundColor: colors.primary, borderRadius: radii.md, padding: spacing.md, alignItems: 'center' },
//   buttonText: { ...typography.heading, color: colors.onPrimary },
//   disabled: { opacity: 0.6 },
// });
