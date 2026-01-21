import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import DashboardScreen from './screens/DashboardScreen';
import HistoryScreen from './screens/HistoryScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import LoginScreen from './screens/LoginScreen';
import { supabase } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { AppBackground } from './components/ui/AppBackground';
import { fetchProfile } from './services/attendance';

type Screen = 'dashboard' | 'history';

const SCREEN_STORAGE_KEY = 'current_screen';
const DISABLE_LOGIN_SCREEN = true; // Toggle to bypass login while testing

function AppContent() {
  const { colors } = useTheme();
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [isInitialized, setIsInitialized] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<'employee' | 'admin'>('employee');

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const newSession = data.session ?? null;
      setSession(newSession);
      if (newSession?.user?.id) {
        const profile = await fetchProfile(newSession.user.id);
        if (profile?.role === 'admin') {
          setRole('admin');
        } else {
          setRole('employee');
        }
      } else {
        setRole('employee');
      }
    setScreen('dashboard');
    setIsInitialized(true);
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setRole('employee');
        if (newSession?.user?.id) {
          fetchProfile(newSession.user.id)
            .then((profile) => {
              if (profile?.role === 'admin') {
                setRole('admin');
              }
            })
            .catch(() => setRole('employee'));
        }
        if (newSession) {
          setScreen('dashboard');
        }
      }
    );

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const handleViewHistory = () => {
    setScreen('history');
    // Optionally save to storage for persistence during session
    if (typeof window !== 'undefined' && (window as any).localStorage) {
      (window as any).localStorage.setItem(SCREEN_STORAGE_KEY, 'history');
    }
  };

  const handleBackToDashboard = () => {
    setScreen('dashboard');
    // Clear stored screen state
    if (typeof window !== 'undefined' && (window as any).localStorage) {
      (window as any).localStorage.removeItem(SCREEN_STORAGE_KEY);
    }
  };

  const handleLogout = () => {
    supabase.auth.signOut();
  };

  // Don't render until initialized to prevent flash of wrong screen
  if (!isInitialized) {
    return null;
  }

  if (!session && !DISABLE_LOGIN_SCREEN) {
    return (
      <AppBackground>
        <SafeAreaView style={styles.container}>
          <LoginScreen onLogin={() => setScreen('dashboard')} />
          <StatusBar style={colors.background === '#121212' ? 'light' : 'dark'} />
        </SafeAreaView>
      </AppBackground>
    );
  }

  const effectiveUserId = session?.user.id ?? 'demo-user';

  return (
    <AppBackground>
      <SafeAreaView style={styles.container}>
        {screen === 'dashboard' && role === 'admin' && (
          <AdminDashboardScreen
          onViewHistory={handleViewHistory}
          onLogout={handleLogout}
        />
      )}
        {screen === 'dashboard' && role === 'employee' && (
          <DashboardScreen
            onViewHistory={handleViewHistory}
            onLogout={handleLogout}
            userId={effectiveUserId}
          />
        )}
      {screen === 'history' && (
          <HistoryScreen onBack={handleBackToDashboard} userId={effectiveUserId} />
      )}
      <StatusBar style={colors.background === '#121212' ? 'light' : 'dark'} />
      </SafeAreaView>
    </AppBackground>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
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
    backgroundColor: '#f5f5f5',
  },
});
