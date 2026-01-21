import { supabase } from '../lib/supabase';
import { getAttendanceRecords, saveAttendanceRecords } from '../utils/storage';

export type AttendanceRow = {
  id: string;
  user_id: string;
  date: string;
  time_in: string | null;
  time_out: string | null;
  created_at?: string;
};

export type ProfileRow = {
  user_id: string;
  full_name: string | null;
  role: 'employee' | 'admin';
};

const todayDate = () => new Date().toISOString().slice(0, 10); // UTC date string YYYY-MM-DD
const nowTimeLocal = () =>
  new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' }); // HH:MM local

const isDemoUser = (userId: string) => !userId || userId.startsWith('demo-');

export async function fetchTodayAttendance(userId: string): Promise<AttendanceRow | null> {
  if (isDemoUser(userId)) {
    const today = todayDate();
    const records = await getAttendanceRecords();
    return records.find((r: any) => r.date === today) || null;
  }

  const { data, error } = await supabase
    .from<AttendanceRow>('attendance')
    .select('*')
    .eq('user_id', userId)
    .eq('date', todayDate())
    .maybeSingle();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }
  return data || null;
}

export async function fetchHistory(userId: string, limit = 30): Promise<AttendanceRow[]> {
  if (isDemoUser(userId)) {
    const records = await getAttendanceRecords();
    return records
      .sort((a: any, b: any) => b.date.localeCompare(a.date))
      .slice(0, limit);
  }

  const { data, error } = await supabase
    .from<AttendanceRow>('attendance')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function checkIn(userId: string): Promise<AttendanceRow> {
  if (isDemoUser(userId)) {
    const date = todayDate();
    const time_in = nowTimeLocal();
    const records = await getAttendanceRecords();
    const filtered = records.filter((r: any) => r.date !== date);
    const newRecord: AttendanceRow = {
      id: `attendance_${Date.now()}`,
      user_id: userId,
      date,
      time_in,
      time_out: null,
    };
    filtered.push(newRecord);
    await saveAttendanceRecords(filtered);
    return newRecord;
  }

  const date = todayDate();
  const time_in = nowTimeLocal();

  const { data, error } = await supabase
    .from<AttendanceRow>('attendance')
    .upsert({ user_id: userId, date, time_in }, { onConflict: 'user_id,date' })
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('Failed to create check-in record');
  }
  return data;
}

export async function checkOut(userId: string): Promise<AttendanceRow> {
  if (isDemoUser(userId)) {
    const date = todayDate();
    const time_out = nowTimeLocal();
    const records = await getAttendanceRecords();
    const updated = records.map((r: any) =>
      r.date === date ? { ...r, time_out } : r
    );
    await saveAttendanceRecords(updated);
    const record = updated.find((r: any) => r.date === date);
    if (!record) {
      throw new Error('No check-in found for today. Please check in first.');
    }
    return record as AttendanceRow;
  }

  const date = todayDate();
  const time_out = nowTimeLocal();

  const { data, error } = await supabase
    .from<AttendanceRow>('attendance')
    .update({ time_out })
    .eq('user_id', userId)
    .eq('date', date)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('No check-in found for today. Please check in first.');
  }
  return data;
}

export async function fetchProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from<ProfileRow>('profiles')
    .select('user_id, full_name, role')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchAllAttendance(limit = 50): Promise<AttendanceRow[]> {
  const { data, error } = await supabase
    .from<AttendanceRow>('attendance')
    .select('*')
    .order('date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}


