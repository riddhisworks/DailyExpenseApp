import AsyncStorage from '@react-native-async-storage/async-storage';
import { createMMKV } from 'react-native-mmkv';

let mmkvStorage: ReturnType<typeof createMMKV> | null = null;

try {
  mmkvStorage = createMMKV({ id: 'spendary-v3' });
} catch {
  mmkvStorage = null;
}

export const zustandStorage = {
  getItem: (name: string): string | Promise<string | null> | null => {
    if (mmkvStorage) {
      const value = mmkvStorage.getString(name);
      return value ?? null;
    }
    return AsyncStorage.getItem(name);
  },
  setItem: (name: string, value: string): void | Promise<void> => {
    if (mmkvStorage) {
      mmkvStorage.set(name, value);
      return;
    }
    return AsyncStorage.setItem(name, value);
  },
  removeItem: (name: string): void | Promise<void> => {
    if (mmkvStorage) {
      mmkvStorage.remove(name);
      return;
    }
    return AsyncStorage.removeItem(name);
  },
};
