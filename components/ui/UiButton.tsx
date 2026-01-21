import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  PressableProps,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

type Variant = 'primary' | 'success' | 'warning' | 'ghost';
type Size = 'md' | 'lg';

type Props = Omit<PressableProps, 'style'> & {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  style?: any;
};

const variantToColor = (
  variant: Variant,
  colors: ReturnType<typeof useTheme>['colors']
) => {
  switch (variant) {
    case 'success':
      return colors.success;
    case 'warning':
      return colors.warning;
    case 'ghost':
      return 'transparent';
    case 'primary':
    default:
      return colors.primary;
  }
};

export function UiButton({
  title,
  variant = 'primary',
  size = 'lg',
  loading,
  disabled,
  style,
  ...rest
}: Props) {
  const { colors } = useTheme();
  const isGhost = variant === 'ghost';
  const bg = variantToColor(variant, colors);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      {...rest}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' ? styles.lg : styles.md,
        {
          backgroundColor: isGhost ? 'transparent' : bg,
          borderColor: isGhost ? colors.border : 'transparent',
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={isGhost ? colors.primary : '#fff'} />
        ) : (
          <Text
            style={[
              styles.text,
              { color: isGhost ? colors.primary : '#fff' },
            ]}
          >
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lg: { paddingVertical: 16, paddingHorizontal: 16 },
  md: { paddingVertical: 12, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
});


