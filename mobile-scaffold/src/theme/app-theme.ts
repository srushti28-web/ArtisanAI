import { Platform } from 'react-native';

export const colors = {
  primary: '#28634D',
  background: '#F8F6EF',
  surface: '#FFFFFF',
  text: '#303A32',
  muted: '#66625A',
  danger: '#A33A2B',
  border: '#EEECE4',
  onPrimary: '#FFFFFF',
};
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radii = { sm: 10, md: 12, lg: 16 };

const fontFamily = Platform.select({ android: 'sans-serif', ios: 'System', default: 'sans-serif' });
export const typography = {
  title: { fontFamily, fontSize: 27, fontWeight: '700' as const, color: colors.text },
  heading: { fontFamily, fontSize: 17, fontWeight: '700' as const, color: colors.text },
  body: { fontFamily, fontSize: 14, color: colors.muted },
  label: { fontFamily, fontSize: 13, fontWeight: '600' as const },
};
