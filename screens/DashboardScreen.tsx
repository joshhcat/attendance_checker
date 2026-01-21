import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {
  AttendanceRow,
  checkIn as checkInSupabase,
  checkOut as checkOutSupabase,
  fetchTodayAttendance,
} from '../services/attendance';
import { useTheme } from '../contexts/ThemeContext';
import { UiTopBar } from '../components/ui/UiTopBar';
import { UiCard } from '../components/ui/UiCard';
import { UiButton } from '../components/ui/UiButton';

interface DashboardScreenProps {
  onViewHistory: () => void;
  onLogout: () => void;
  userId: string;
}

export default function DashboardScreen({
  onViewHistory,
  onLogout,
  userId,
}: DashboardScreenProps) {
  const { colors, toggleTheme } = useTheme();
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadTodayAttendance();
  }, [userId]);

  const loadTodayAttendance = async () => {
    try {
      const record = await fetchTodayAttendance(userId);
      setTodayAttendance(record);
    } catch (error: any) {
      console.error('Error loading attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!userId) return;
    setActionLoading(true);
    try {
      const record = await checkInSupabase(userId);
      Alert.alert('Success', `Checked in at ${record.time_in}`);
      setTodayAttendance(record);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check in');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) return;

    setActionLoading(true);
    try {
      const record = await checkOutSupabase(userId);
      Alert.alert('Success', `Checked out at ${record.time_out}`);
      setTodayAttendance(record);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check out');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = () => {
    // No logout needed in demo mode
    onLogout();
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const canCheckIn = !todayAttendance || !todayAttendance.time_in;
  const canCheckOut =
    todayAttendance && todayAttendance.time_in && !todayAttendance.time_out;

  const dynamicStyles = StyleSheet.create({
    container: { backgroundColor: colors.background },
    title: { color: colors.text },
    subtitle: { color: colors.textSecondary },
    timeLabel: { color: colors.textSecondary },
    timeValue: { color: colors.text },
  });

  const today = new Date();
  const todayText = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <UiTopBar
        title="Dashboard"
        rightText={colors.background === '#121212' ? 'Light' : 'Dark'}
        onRightPress={toggleTheme}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.hero}>
          <Text style={[styles.heroTitle, dynamicStyles.title]}>
            Welcome back
          </Text>
          <Text style={[styles.heroSubtitle, dynamicStyles.subtitle]}>
            {todayText}
          </Text>
        </View>

        <View style={styles.grid}>
          <UiCard style={styles.statCard}>
            <Text style={[styles.statLabel, dynamicStyles.timeLabel]}>
              Check-in
            </Text>
            <Text style={[styles.statValue, dynamicStyles.timeValue]}>
              {todayAttendance?.time_in || '—'}
            </Text>
          </UiCard>
          <UiCard style={styles.statCard}>
            <Text style={[styles.statLabel, dynamicStyles.timeLabel]}>
              Check-out
            </Text>
            <Text style={[styles.statValue, dynamicStyles.timeValue]}>
              {todayAttendance?.time_out || '—'}
            </Text>
          </UiCard>
        </View>

        <UiCard style={styles.actionCard}>
          

          <View style={styles.actionGrid}>
            <UiButton
              title="Check in"
              variant="success"
              loading={Boolean(actionLoading && canCheckIn)}
              disabled={!canCheckIn || actionLoading}
              onPress={handleCheckIn}
              style={styles.actionBtn}
            />
            <UiButton
              title="Check out"
              variant="warning"
              loading={Boolean(actionLoading && canCheckOut)}
              disabled={!canCheckOut || actionLoading}
              onPress={handleCheckOut}
              style={styles.actionBtn}
            />
          </View>
        </UiCard>

        <UiButton
          title="View attendance history"
          variant="primary"
          onPress={onViewHistory}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 14, paddingBottom: 22 },
  hero: { gap: 4, marginTop: 2 },
  heroTitle: { fontSize: 24, fontWeight: '900' },
  heroSubtitle: { fontSize: 14, fontWeight: '700' },
  grid: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1 },
  statLabel: { fontSize: 12, fontWeight: '800' },
  statValue: { marginTop: 8, fontSize: 22, fontWeight: '900' },
  actionCard: {},
  sectionTitle: { fontSize: 16, fontWeight: '900' },
  sectionSubtitle: { marginTop: 4, fontSize: 13, lineHeight: 18 },
  actionGrid: { flexDirection: 'row', gap: 12, marginTop: 14 },
  actionBtn: { flex: 1 },
});

