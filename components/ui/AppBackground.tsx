import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

type Props = {
  children: React.ReactNode;
};

export function AppBackground({ children }: Props) {
  const { colors, theme } = useTheme();
  const isDark =
    (theme === 'auto' && colors.background === '#121212') || theme === 'dark';

  const topColor = isDark ? '#22294b' : colors.primary;
  const bottomColor = isDark ? '#145a32' : colors.success;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* soft gradient-ish blobs */}
      <View
        style={[
          styles.blob,
          styles.blobTop,
          { backgroundColor: topColor, opacity: isDark ? 0.45 : 0.22 },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.blobMid,
          { backgroundColor: colors.primary, opacity: isDark ? 0.18 : 0.12 },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.blobBottom,
          { backgroundColor: bottomColor, opacity: isDark ? 0.38 : 0.18 },
        ]}
      />

      {/* subtle top overlay for depth */}
      <View
        style={[
          styles.overlay,
          {
            borderBottomColor: isDark
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(0,0,0,0.03)',
          },
        ]}
      />

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 0,
  },
  blob: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 320,
    filter: undefined as any, // ignored on native; keeps TS happy for web
  },
  blobTop: {
    top: -120,
    right: -40,
  },
  blobMid: {
    top: '35%',
    left: -120,
  },
  blobBottom: {
    bottom: -140,
    right: -80,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 72,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});


