import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { UiTopBar } from '../components/ui/UiTopBar';
import { UiCard } from '../components/ui/UiCard';
import { AttendanceRow, fetchHistory } from '../services/attendance';

interface HistoryScreenProps {
  onBack: () => void;
  userId: string;
}

export default function HistoryScreen({ onBack, userId }: HistoryScreenProps) {
  const { colors } = useTheme();
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAttendanceHistory();
  }, [userId]);

  const loadAttendanceHistory = async () => {
    try {
      const records = await fetchHistory(userId, 30);
      setAttendance(records);
    } catch (error: any) {
      console.error('Error loading attendance history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const dynamicStyles = StyleSheet.create({
    container: { backgroundColor: colors.background },
    centerContainer: { backgroundColor: colors.background },
    emptyText: { color: colors.textSecondary },
    dateText: { color: colors.text },
    timeLabel: { color: colors.textSecondary },
    timeValue: { color: colors.primary },
    statusText: { color: colors.success },
    pendingText: { color: colors.warning },
  });

  if (loading) {
    return (
      <View style={[styles.centerContainer, dynamicStyles.centerContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <UiTopBar title="History" leftText="← Back" onLeftPress={onBack} />

      <ScrollView style={styles.scrollView}>
        {attendance.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, dynamicStyles.emptyText]}>
              No attendance records found
            </Text>
          </View>
        ) : (
          attendance.map((record) => (
            <UiCard key={record.id} style={styles.recordCard}>
              <View style={styles.row}>
                <Text style={[styles.dateText, dynamicStyles.dateText]}>
                  {formatDate(record.date)}
                </Text>
                <View
                  style={[
                    styles.pill,
                    {
                      backgroundColor:
                        record.time_in && record.time_out
                          ? colors.success
                          : colors.warning,
                    },
                  ]}
                >
                  <Text style={styles.pillText}>
                    {record.time_in && record.time_out ? 'Complete' : 'Pending'}
                  </Text>
                </View>
              </View>

              <View style={styles.timeGrid}>
                <View style={styles.timeBox}>
                  <Text style={[styles.timeLabel, dynamicStyles.timeLabel]}>
                    Check-in
                  </Text>
                  <Text style={[styles.timeValue, dynamicStyles.timeValue]}>
                    {record.time_in || '—'}
                  </Text>
                </View>
                <View style={styles.timeBox}>
                  <Text style={[styles.timeLabel, dynamicStyles.timeLabel]}>
                    Check-out
                  </Text>
                  <Text style={[styles.timeValue, dynamicStyles.timeValue]}>
                    {record.time_out || '—'}
                  </Text>
                </View>
              </View>
            </UiCard>
          ))
        )}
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
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  recordCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateText: {
    fontSize: 16,
    fontWeight: '800',
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  timeValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  timeGrid: { flexDirection: 'row', gap: 12, marginTop: 12 },
  timeBox: { flex: 1 },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  pillText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});

