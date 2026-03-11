import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';
import { useFinanceStore } from '../../../state/useFinanceStore';
import type { IncomeEntry, IncomeSourceType } from '../../../domain/models/financial';

type AddIncomeSheetProps = {
  visible: boolean;
  onClose: () => void;
};

const SOURCE_OPTIONS: { label: string; value: IncomeSourceType }[] = [
  { label: 'Salary', value: 'salary' },
  { label: 'Side Income', value: 'side-income' },
  { label: 'Bonus', value: 'bonus' },
];

export default function AddIncomeSheet({ visible, onClose }: AddIncomeSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const addIncome = useFinanceStore((state) => state.addIncome);

  const [amount, setAmount] = useState('');
  const [source, setSource] = useState<IncomeSourceType>('salary');
  const [notes, setNotes] = useState('');

  const resetState = () => {
    setAmount('');
    setSource('salary');
    setNotes('');
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleSave = () => {
    const numericAmount = parseFloat(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Please enter a valid amount');
      return;
    }

    const now = Date.now();
    const entry: IncomeEntry = {
      id: now.toString(),
      source,
      amount: numericAmount,
      creditedOn: now,
      category: source,
      date: now,
      notes: notes.trim() || undefined,
    };

    addIncome(entry);
    resetState();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <View style={styles.overlay} />
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <Text style={styles.title}>Add Income</Text>
            <Pressable onPress={handleClose} hitSlop={8}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Amount</Text>
            <View style={styles.amountInputWrap}>
              <Text style={styles.currency}>₹</Text>
              <TextInput
                value={amount}
                onChangeText={(text) => {
                  setAmount(text.replace(/[^0-9.]/g, ''));
                }}
                placeholder="0"
                placeholderTextColor={theme.colors.textHint}
                keyboardType="numeric"
                style={styles.amountInput}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Source</Text>
            <View style={styles.pillsRow}>
              {SOURCE_OPTIONS.map((option) => {
                const selected = source === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setSource(option.value)}
                    style={[
                      styles.pill,
                      selected && styles.pillSelected,
                    ]}
                  >
                    <Text style={[styles.pillText, selected && styles.pillTextSelected]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              placeholder="Add a note (optional)"
              placeholderTextColor={theme.colors.textHint}
              style={styles.notesInput}
            />
          </View>

          <Pressable
            style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>Save Income</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.textPrimary,
      opacity: 0.35,
    },
    sheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.lg,
      gap: theme.spacing.sm,
    },
    handle: {
      alignSelf: 'center',
      width: 44,
      height: 5,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.border,
      marginBottom: theme.spacing.sm,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.xs,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: theme.font.xl,
      fontWeight: theme.fontWeight.bold,
    },
    closeText: {
      color: theme.colors.textSecondary,
      fontSize: theme.font.xl,
      fontWeight: theme.fontWeight.bold,
    },
    fieldGroup: {
      gap: theme.spacing.xs,
    },
    label: {
      color: theme.colors.textSecondary,
      fontSize: theme.font.sm,
      fontWeight: theme.fontWeight.medium,
    },
    amountInputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    currency: {
      color: theme.colors.textPrimary,
      fontSize: theme.font.xxl,
      fontWeight: theme.fontWeight.bold,
      marginRight: theme.spacing.xs,
    },
    amountInput: {
      flex: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.font.xxxl,
      fontWeight: theme.fontWeight.bold,
      textAlign: 'center',
      paddingVertical: 0,
    },
    pillsRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      flexWrap: 'wrap',
    },
    pill: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.divider,
    },
    pillSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    pillText: {
      color: theme.colors.textPrimary,
      fontSize: theme.font.sm,
      fontWeight: theme.fontWeight.medium,
    },
    pillTextSelected: {
      color: theme.colors.surface,
    },
    notesInput: {
      minHeight: 88,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      color: theme.colors.textPrimary,
      fontSize: theme.font.md,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      textAlignVertical: 'top',
    },
    saveButton: {
      marginTop: theme.spacing.sm,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.sm,
    },
    saveButtonPressed: {
      backgroundColor: theme.colors.primaryDark,
    },
    saveButtonText: {
      color: theme.colors.surface,
      fontSize: theme.font.md,
      fontWeight: theme.fontWeight.bold,
    },
  });
