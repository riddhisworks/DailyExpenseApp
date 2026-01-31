import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert, TouchableOpacity } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

const APP_VERSION =  '1.0.0';

export default function SettingsScreen() {
  const clearAllExpenses = useExpenseStore((s) => s.clearAllExpenses);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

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
      <TouchableOpacity style={styles.button} onPress={handleClear}>
        <Text style={styles.buttonText}>Clear all expenses</Text>
      </TouchableOpacity>

      <Text style={styles.section}>USAGE</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Daily reminder</Text>
        <Switch
          value={reminderEnabled}
          onValueChange={setReminderEnabled}
        />
      </View>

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
