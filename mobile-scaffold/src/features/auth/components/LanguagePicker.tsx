
import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';

import { languages, LanguageCode } from '@/features/localization/languages';

type Props = {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
};

export default function LanguagePicker({ value, onChange }: Props) {
  const [visible, setVisible] = useState(false);

  const selected = languages.find(item => item.code === value);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Preferred language</Text>

      <Pressable
        style={styles.selector}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.selectedText}>
          {selected?.nativeName ?? 'English'}
        </Text>
        <Text style={styles.arrow}>⌄</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.heading}>Choose your language</Text>

            <FlatList
              data={languages}
              keyExtractor={item => item.code}
              renderItem={({ item }) => (
                <Pressable
                  style={[
                    styles.option,
                    value === item.code && styles.selectedOption,
                  ]}
                  onPress={() => {
                    onChange(item.code);
                    setVisible(false);
                  }}
                >
                  <Text style={styles.optionText}>
                    {item.nativeName}
                  </Text>
                  <Text style={styles.englishName}>
                    {item.name}
                  </Text>
                  {value === item.code && (
                    <Text style={styles.check}>✓</Text>
                  )}
                </Pressable>
              )}
            />

            <Pressable onPress={() => setVisible(false)}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 7,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#343B32',
  },
  selector: {
    height: 54,
    borderWidth: 1,
    borderColor: '#DEDCD3',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedText: {
    color: '#343B32',
    fontSize: 15,
  },
  arrow: {
    fontSize: 20,
    color: '#28634D',
  },
  overlay: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'center',
    padding: 22,
  },
  modal: {
    backgroundColor: '#F8F6EF',
    borderRadius: 18,
    padding: 20,
    maxHeight: '75%',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#303A32',
    marginBottom: 16,
  },
  option: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 5,
    backgroundColor: '#FFFFFF',
  },
  selectedOption: {
    borderWidth: 1,
    borderColor: '#28634D',
  },
  optionText: {
    fontSize: 16,
    color: '#303A32',
    fontWeight: '600',
  },
  englishName: {
    fontSize: 12,
    color: '#858176',
    marginTop: 3,
  },
  check: {
    position: 'absolute',
    right: 14,
    top: 15,
    color: '#28634D',
    fontWeight: 'bold',
  },
  close: {
    color: '#28634D',
    fontWeight: '700',
    textAlign: 'center',
    padding: 14,
  },
});
