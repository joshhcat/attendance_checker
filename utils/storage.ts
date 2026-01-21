// Cross-platform storage utility
import { Platform } from 'react-native';

const STORAGE_KEY = 'attendance_records';

// Web-compatible storage
const getStorage = () => {
  if (Platform.OS === 'web') {
    return {
      getItem: (key: string) => {
        try {
          return Promise.resolve(localStorage.getItem(key));
        } catch (e) {
          return Promise.resolve(null);
        }
      },
      setItem: (key: string, value: string) => {
        try {
          localStorage.setItem(key, value);
          return Promise.resolve();
        } catch (e) {
          return Promise.resolve();
        }
      },
      removeItem: (key: string) => {
        try {
          localStorage.removeItem(key);
          return Promise.resolve();
        } catch (e) {
          return Promise.resolve();
        }
      },
    };
  }
  // For native platforms, try to use AsyncStorage
  try {
    // Dynamic require to avoid build-time errors if package is not installed
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorageModule = require('@react-native-async-storage/async-storage');
    const AsyncStorage = AsyncStorageModule.default || AsyncStorageModule;
    if (AsyncStorage) {
      return AsyncStorage;
    }
    throw new Error('AsyncStorage not available');
  } catch {
    // Fallback to in-memory storage if AsyncStorage is not available
    const memoryStorage: { [key: string]: string } = {};
    return {
      getItem: (key: string) => Promise.resolve(memoryStorage[key] || null),
      setItem: (key: string, value: string) => {
        memoryStorage[key] = value;
        return Promise.resolve();
      },
      removeItem: (key: string) => {
        delete memoryStorage[key];
        return Promise.resolve();
      },
    };
  }
};

const storage = getStorage();

export const getAttendanceRecords = async (): Promise<any[]> => {
  try {
    const stored = await storage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting attendance records:', error);
    return [];
  }
};

export const saveAttendanceRecords = async (records: any[]): Promise<void> => {
  try {
    await storage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error('Error saving attendance records:', error);
  }
};

