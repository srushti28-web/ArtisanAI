
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Pressable,
} from 'react-native';

type AuthInputProps = TextInputProps & {
  label: string;
  error?: string;
  secure?: boolean;
};

export default function AuthInput({
  label,
  error,
  secure = false,
  ...props
}: AuthInputProps) {
  const [hidden, setHidden] = useState(secure);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputWrapper, error && styles.errorBorder]}>
        <TextInput
          style={styles.input}
          placeholderTextColor="#99958C"
          secureTextEntry={hidden}
          autoCapitalize="none"
          {...props}
        />

        {secure && (
          <Pressable onPress={() => setHidden(!hidden)}>
            <Text style={styles.toggle}>
              {hidden ? 'Show' : 'Hide'}
            </Text>
          </Pressable>
        )}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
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
  inputWrapper: {
    height: 54,
    borderWidth: 1,
    borderColor: '#DEDCD3',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#343B32',
  },
  toggle: {
    color: '#28634D',
    fontWeight: '600',
    padding: 5,
  },
  errorBorder: {
    borderColor: '#C64B43',
  },
  error: {
    color: '#C64B43',
    fontSize: 12,
  },
});
