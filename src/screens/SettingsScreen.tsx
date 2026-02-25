import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert, TouchableOpacity, Platform, ScrollView, useColorScheme } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { notificationService } from '../services/notificationService';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

const APP_VERSION = '2.0.0';

export default function SettingsScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const clearAllExpenses = useExpenseStore((s) => s.clearAllExpenses);
  const reminderEnabled = useExpenseStore((s) => s.reminderEnabled);
  const reminderTime = useExpenseStore((s) => s.reminderTime);
  const setReminderEnabled = useExpenseStore((s) => s.setReminderEnabled);
  const setReminderTime = useExpenseStore((s) => s.setReminderTime);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleReminderToggle = async (value: boolean) => {
    if (value) {
      const hasPermission = await notificationService.requestPermission();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Please enable notifications in device settings to use reminders.');
        return;
      }
      await notificationService.scheduleDailyReminder(reminderTime.hour, reminderTime.minute);
      await setReminderEnabled(true);
    } else {
      await notificationService.cancelDailyReminder();
      await setReminderEnabled(false);
    }
  };

  const handleTimeChange = async (event: any, selectedDate?: Date) => {
    const shouldShowPicker = Platform.OS === 'ios';
    setShowTimePicker(shouldShowPicker);

    if (event.type === 'set' && selectedDate) {
      const hour = selectedDate.getHours();
      const minute = selectedDate.getMinutes();
      await setReminderTime(hour, minute);
      if (reminderEnabled) {
        await notificationService.scheduleDailyReminder(hour, minute);
      }
    }
  };

  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const displayMinute = minute.toString().padStart(2, '0');
    return `${displayHour}:${displayMinute} ${period}`;
  };

  const handleClear = () => {
    Alert.alert('Clear all expenses?', 'This will permanently delete all data. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearAllExpenses },
    ]);
  };

  const quickOptions = [
    { label: 'Dashboard', route: 'Dashboard' as keyof RootStackParamList },
    { label: 'Summary', route: 'Summary' as keyof RootStackParamList },
    { label: 'Budgets', route: 'Budgets' as keyof RootStackParamList },
    { label: 'Categories', route: 'Categories' as keyof RootStackParamList },
    { label: 'Recurring', route: 'RecurringExpenses' as keyof RootStackParamList },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={[styles.content, isCompactAndroid && styles.contentCompact]}>
      <Text style={[styles.title, isCompactAndroid && styles.titleCompact, { color: theme.colors.textPrimary }]}>Settings & Controls</Text>

      <Text style={[styles.section, isCompactAndroid && styles.sectionCompact, { color: theme.colors.textSecondary }]}>Quick Access</Text>
      <View style={[styles.quickGrid, isCompactAndroid && styles.quickGridCompact]}>
        {quickOptions.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.quickCard, isCompactAndroid && styles.quickCardCompact, { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg }, theme.shadows.subtle]}
            onPress={() => navigation.navigate(item.route as never)}
          >
            <Text style={[styles.quickLabel, { color: theme.colors.textPrimary }]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.card, isCompactAndroid && styles.cardCompact, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Reminders</Text>
        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Daily reminder</Text>
          <Switch
            value={reminderEnabled}
            onValueChange={handleReminderToggle}
            trackColor={{ false: theme.colors.divider, true: theme.colors.primaryLight }}
            thumbColor={reminderEnabled ? theme.colors.primary : '#fff'}
          />
        </View>
        {reminderEnabled && (
          <TouchableOpacity style={[styles.timeRow, { backgroundColor: theme.colors.primaryLight }]} onPress={() => setShowTimePicker(true)}>
            <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>Reminder time</Text>
            <Text style={[styles.timeValue, { color: theme.colors.primaryDark }]}>{formatTime(reminderTime.hour, reminderTime.minute)}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.card, isCompactAndroid && styles.cardCompact, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Input</Text>
        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.colors.textPrimary }]}>Voice input</Text>
          <Switch
            value={voiceEnabled}
            onValueChange={setVoiceEnabled}
            disabled
            trackColor={{ false: theme.colors.divider, true: theme.colors.primaryLight }}
            thumbColor={voiceEnabled ? theme.colors.primary : '#fff'}
          />
        </View>
      </View>

      <View style={[styles.card, isCompactAndroid && styles.cardCompact, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Data</Text>
        <TouchableOpacity style={[styles.dangerButton, { backgroundColor: theme.colors.danger }]} onPress={handleClear}>
          <Text style={styles.dangerButtonText}>Clear all expenses</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, isCompactAndroid && styles.cardCompact, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>App Info</Text>
        <View style={styles.infoRow}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Currency</Text><Text style={[styles.infoValue, { color: theme.colors.textPrimary }]}>₹</Text></View>
        <View style={styles.infoRow}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Version</Text><Text style={[styles.infoValue, { color: theme.colors.textPrimary }]}>{APP_VERSION}</Text></View>
        <View style={styles.infoRow}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Contact</Text><Text style={[styles.infoValue, { color: theme.colors.textPrimary }]}>support@dailyexpense.app</Text></View>
      </View>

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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  contentCompact: { padding: 14, paddingBottom: 24 },
  title: { fontSize: 24, fontWeight: '700', fontFamily: 'SF Pro Display', marginBottom: 14 },
  titleCompact: { fontSize: 22, marginBottom: 10 },
  section: { fontSize: 13, fontWeight: '600', fontFamily: 'SF Pro Display', marginBottom: 10 },
  sectionCompact: { fontSize: 12, marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'SF Pro Display', marginBottom: 14 },
  card: { padding: 18, marginBottom: 16 },
  cardCompact: { padding: 14, marginBottom: 12 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  quickGridCompact: { marginBottom: 8 },
  quickCard: { width: '31%', paddingVertical: 12, alignItems: 'center' },
  quickCardCompact: { paddingVertical: 10 },
  quickLabel: { fontSize: 13, fontWeight: '600', fontFamily: 'SF Pro Display' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 16, fontFamily: 'SF Pro Display', fontWeight: '500' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 14, marginTop: 12 },
  timeLabel: { fontSize: 14, fontFamily: 'SF Pro Display' },
  timeValue: { fontSize: 14, fontWeight: '700', fontFamily: 'SF Pro Display' },
  dangerButton: { paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  dangerButtonText: { color: '#fff', fontFamily: 'SF Pro Display', fontWeight: '700', fontSize: 15 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  infoLabel: { fontFamily: 'SF Pro Display', fontSize: 14 },
  infoValue: { fontFamily: 'SF Pro Display', fontSize: 14, fontWeight: '600' },
});
