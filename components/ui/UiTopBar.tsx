import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

type Props = {
  title: string;
  leftText?: string;
  onLeftPress?: () => void;
  rightText?: string;
  onRightPress?: () => void;
};

export function UiTopBar({
  title,
  leftText,
  onLeftPress,
  rightText,
  onRightPress,
}: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderBottomColor: colors.border },
      ]}
    >
      <Pressable
        onPress={onLeftPress}
        disabled={!onLeftPress}
        style={({ pressed }) => [
          styles.sideHit,
          pressed && onLeftPress ? styles.pressed : null,
        ]}
      >
        <Text style={[styles.sideText, { color: colors.primary }]}>
          {leftText || ''}
        </Text>
      </Pressable>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>

      <Pressable
        onPress={onRightPress}
        disabled={!onRightPress}
        style={({ pressed }) => [
          styles.sideHit,
          pressed && onRightPress ? styles.pressed : null,
        ]}
      >
        <Text style={[styles.sideText, { color: colors.primary }]}>
          {rightText || ''}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sideHit: {
    width: 80,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  sideText: { fontSize: 14, fontWeight: '700' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800' },
  pressed: { opacity: 0.7 },
});


