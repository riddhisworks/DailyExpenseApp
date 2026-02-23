/**
 * Settings Screen
 * 
 * Purpose: User preferences and app configuration
 * 
 * Features:
 * - Monthly summary report access
 * - Clear all expenses (with confirmation)
 * - Daily reminder toggle with time picker
 * - Voice input toggle (coming soon)
 * - App information (version, contact, etc.)
 * 
 * Daily Reminder Implementation:
 * - Requests permission only when user enables toggle
 * - Time picker appears when reminder enabled
 * - Persists settings via Zustand store
 * - Schedules/cancels notifications accordingly
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert, TouchableOpacity, Platform } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { notificationService } from '../services/notificationService';
import DateTimePicker from '@react-native-community/datetimepicker';

const APP_VERSION =  '1.0.0';

export default function SettingsScreen() {
  // Zustand store selectors
  const clearAllExpenses = useExpenseStore((s) => s.clearAllExpenses);
  const reminderEnabled = useExpenseStore((s) => s.reminderEnabled);
  const reminderTime = useExpenseStore((s) => s.reminderTime);
  const setReminderEnabled = useExpenseStore((s) => s.setReminderEnabled);
  const setReminderTime = useExpenseStore((s) => s.setReminderTime);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  // Local state
  const [voiceEnabled, setVoiceEnabled] = useState(false); // Future feature
  const [showTimePicker, setShowTimePicker] = useState(false);

  /**
   * Handle daily reminder toggle
   * - Requests permission when enabling
   * - Schedules notification if permission granted
   * - Shows error alert if permission denied
   * - Cancels notification when disabling
   */
  const handleReminderToggle = async (value: boolean) => {
    if (value) {
      // Request permission only when enabling (privacy-first approach)
      const hasPermission = await notificationService.requestPermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission Denied',
          'Please enable notifications in your device settings to use daily reminders.',
          [{ text: 'OK' }]
        );
        return;
      }
      // Schedule notification at current reminder time
      await notificationService.scheduleDailyReminder(reminderTime.hour, reminderTime.minute);
      await setReminderEnabled(true);
    } else {
      // Cancel all scheduled notifications
      await notificationService.cancelDailyReminder();
      await setReminderEnabled(false);
    }
  };

  /**
   * Handle time picker changes
   * - Updates reminder time in store
   * - Reschedules notification if reminder is enabled
   */
  const handleTimeChange = async (event: any, selectedDate?: Date) => {
    // On Android, picker closes automatically; on iOS, keep it open
    const shouldShowPicker = Platform.OS === 'ios';
    setShowTimePicker(shouldShowPicker);
    
    // Only update time if user confirmed selection (not cancelled)
    if (event.type === 'set' && selectedDate) {
      const hour = selectedDate.getHours();
      const minute = selectedDate.getMinutes();
      await setReminderTime(hour, minute);
      // Reschedule notification with new time if already enabled
      if (reminderEnabled) {
        await notificationService.scheduleDailyReminder(hour, minute);
      }
    }
  };

  /**
   * Format time for display (12-hour format with AM/PM)
   */
  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const displayMinute = minute.toString().padStart(2, '0');
    return `${displayHour}:${displayMinute} ${period}`;
  };

  const handleClear = () => {
    Alert.alert(
      'Clear all expenses?',
      'This will permanently delete all your expenses. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearAllExpenses },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.section}>REPORTS</Text>
      <TouchableOpacity 
        style={[styles.button, styles.summaryButton]} 
        onPress={() => navigation.navigate('Summary')}
      >
        <Text style={[styles.buttonText, styles.summaryButtonText]}>📊 View Monthly Summary</Text>
      </TouchableOpacity>

      <Text style={styles.section}>DATA</Text>
      <TouchableOpacity
        style={[styles.button, styles.secondaryButton]}
        onPress={() => navigation.navigate('Budgets')}
      >
        <Text style={styles.buttonText}>Manage budgets</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, styles.secondaryButton]}
        onPress={() => navigation.navigate('RecurringExpenses')}
      >
        <Text style={styles.buttonText}>Manage recurring expenses</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={handleClear}>
        <Text style={styles.buttonText}>Clear all expenses</Text>
      </TouchableOpacity>

      <Text style={styles.section}>USAGE</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Daily reminder</Text>
        <Switch
          value={reminderEnabled}
          onValueChange={handleReminderToggle}
        />
      </View>
      {reminderEnabled && (
        <TouchableOpacity style={styles.timeRow} onPress={() => setShowTimePicker(true)}>
          <Text style={styles.timeLabel}>Reminder time</Text>
          <Text style={styles.timeValue}>{formatTime(reminderTime.hour, reminderTime.minute)}</Text>
        </TouchableOpacity>
      )}
      {showTimePicker && (
        <DateTimePicker
          value={(() => {
            const date = new Date();
            date.setHours(reminderTime.hour);
            date.setMinutes(reminderTime.minute);
            date.setSeconds(0);
            date.setMilliseconds(0);
            return date;
          })()}
          mode="time"
          is24Hour={false}
          display="default"
          onChange={handleTimeChange}
        />
      )}

      <Text style={styles.section}>INPUT</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Voice input</Text>
        <Switch
          value={voiceEnabled}
          onValueChange={setVoiceEnabled}
          disabled
        />
      </View>

      <Text style={styles.section}>APP INFO</Text>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Currency</Text><Text style={styles.infoValue}>₹</Text></View>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Version</Text><Text style={styles.infoValue}>{APP_VERSION}</Text></View>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Privacy policy</Text><Text style={styles.infoValue}>Coming soon</Text></View>
      <View style={styles.infoRow}><Text style={styles.infoLabel}>Contact</Text><Text style={styles.infoValue}>support@dailyexpense.app</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  section: {
    marginTop: 24,
    marginBottom: 8,
    fontWeight: 'bold',
    fontSize: 14,
    color: '#444',
    letterSpacing: 1,
  },
  button: {
    backgroundColor: '#f44',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 8,
  },
  secondaryButton: {
    backgroundColor: '#222',
  },
  summaryButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  summaryButtonText: {
    color: '#fff',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    color: '#222',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 15,
    color: '#666',
  },
  timeValue: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  infoLabel: {
    color: '#666',
    fontSize: 15,
  },
  infoValue: {
    color: '#222',
    fontSize: 15,
  },
});
