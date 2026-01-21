import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { UiTopBar } from '../components/ui/UiTopBar';
import { UiCard } from '../components/ui/UiCard';
import { UiButton } from '../components/ui/UiButton';
import { AttendanceRow, fetchAllAttendance } from '../services/attendance';

type Props = {
  onViewHistory: () => void;
  onLogout: () => void;
};

export default function AdminDashboardScreen({ onViewHistory, onLogout }: Props) {
  const { colors, toggleTheme } = useTheme();
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const data = await fetchAllAttendance(50);
      setRows(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();
  const todayText = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const dynamicStyles = StyleSheet.create({
    subtitle: { color: colors.textSecondary },
    title: { color: colors.text },
    pill: { backgroundColor: colors.primary },
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <UiTopBar
        title="Admin Dashboard"
        rightText={colors.background === '#121212' ? 'Light' : 'Dark'}
        onRightPress={toggleTheme}
        leftText="Reload"
        onLeftPress={load}
      />

      {loading ? (
        <View style={[styles.center, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Text style={[styles.heroTitle, dynamicStyles.title]}>Welcome, Admin</Text>
            <Text style={[styles.heroSubtitle, dynamicStyles.subtitle]}>{todayText}</Text>
          </View>

          <UiCard style={styles.card}>
            <Text style={[styles.sectionTitle, dynamicStyles.title]}>Recent attendance</Text>
            <Text style={[styles.sectionSubtitle, dynamicStyles.subtitle]}>
              Latest 50 records
            </Text>

            {rows.length === 0 && (
              <Text style={[styles.empty, dynamicStyles.subtitle]}>
                No attendance records yet.
              </Text>
            )}

            {rows.map((r) => (
              <View key={r.id} style={styles.row}>
                <View style={styles.left}>
                  <Text style={[styles.date, dynamicStyles.title]}>{r.date}</Text>
                  <Text style={[styles.meta, dynamicStyles.subtitle]}>User: {r.user_id}</Text>
                </View>
                <View style={styles.times}>
                  <View style={[styles.pill, dynamicStyles.pill]}>
                    <Text style={styles.pillText}>{r.time_in || '—'}</Text>
                  </View>
                  <View style={[styles.pill, dynamicStyles.pill]}>
                    <Text style={styles.pillText}>{r.time_out || '—'}</Text>
                  </View>
                </View>
              </View>
            ))}
          </UiCard>

          <UiButton title="View my history" variant="primary" onPress={onViewHistory} />
          <UiButton title="Logout" variant="ghost" onPress={onLogout} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, gap: 12 },
  hero: { gap: 4, marginTop: 6 },
  heroTitle: { fontSize: 22, fontWeight: '900' },
  heroSubtitle: { fontSize: 13, fontWeight: '700' },
  card: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '900' },
  sectionSubtitle: { fontSize: 13 },
  empty: { fontSize: 14, marginTop: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  left: { flex: 1 },
  date: { fontSize: 15, fontWeight: '800' },
  meta: { fontSize: 12 },
  times: { flexDirection: 'row', gap: 8 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});


