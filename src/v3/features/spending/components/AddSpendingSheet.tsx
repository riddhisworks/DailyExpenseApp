import React, { useEffect, useMemo, useState } from 'react';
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
import type { FlexibleSpendingEntry } from '../../../domain/models/financial';

type AddSpendingSheetProps = {
  visible: boolean;
  onClose: () => void;
  editingItem?: FlexibleSpendingEntry | null;
};

const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health'] as const;

export default function AddSpendingSheet({ visible, onClose, editingItem }: AddSpendingSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const addFlexibleSpending = useFinanceStore((state) => state.addFlexibleSpending);
  const updateFlexibleSpending = useFinanceStore((state) => state.updateFlexibleSpending);

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('Food');
  const [date, setDate] = useState(Date.now());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingItem) {
      setAmount(String(editingItem.amount));
      setCategory((categories.find((item) => item === editingItem.category) || 'Food') as (typeof categories)[number]);
      setDate(editingItem.date);
      setNotes(editingItem.notes || '');
      return;
    }

    setAmount('');
    setCategory('Food');
    setDate(Date.now());
    setNotes('');
  }, [editingItem, visible]);

  const formatDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const changeDateByDays = (days: number) => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    setDate(next.getTime());
  };

  const handleSave = () => {
    const parsed = parseFloat(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      Alert.alert('Please enter a valid amount');
      return;
    }

    if (editingItem) {
      updateFlexibleSpending({
        ...editingItem,
        amount: parsed,
        category,
        date,
        notes: notes.trim() || undefined,
      });
      onClose();
      return;
    }

    const entry: FlexibleSpendingEntry = {
      id: Date.now().toString(),
      amount: parsed,
      category,
      date,
      notes: notes.trim() || undefined,
    };

    addFlexibleSpending(entry);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.overlay} />
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.handle} />
          <Text style={styles.title}>{editingItem ? 'Edit Spending' : 'Add Spending'}</Text>

          <Text style={styles.label}>Amount</Text>
          <TextInput
            value={amount}
            onChangeText={(text) => setAmount(text.replace(/[^0-9.]/g, ''))}
            placeholder="0"
            placeholderTextColor={theme.colors.textHint}
            keyboardType="numeric"
            style={styles.amountInput}
          />

          <Text style={styles.label}>Category</Text>
          <View style={styles.pillWrap}>
            {categories.map((item) => {
              const selected = category === item;
              return (
                <Pressable
                  key={item}
                  style={[styles.pill, selected && styles.pillSelected]}
                  onPress={() => setCategory(item)}
                >
                  <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Date</Text>
          <View style={styles.dateRow}>
            <Pressable style={styles.dateButton} onPress={() => changeDateByDays(-1)}>
              <Text style={styles.dateButtonText}>-1 day</Text>
            </Pressable>
            <Text style={styles.dateText}>{formatDate(date)}</Text>
            <Pressable style={styles.dateButton} onPress={() => changeDateByDays(1)}>
              <Text style={styles.dateButtonText}>+1 day</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Notes</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Add a note (optional)"
            placeholderTextColor={theme.colors.textHint}
            style={styles.notesInput}
          />

          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save</Text>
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
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 5,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.border,
      marginBottom: theme.spacing.xs,
    },
    title: {
      color: theme.colors.textPrimary,
      ...theme.typography.sectionTitle,
    },
    label: {
      color: theme.colors.textSecondary,
      ...theme.typography.captionMedium,
    },
    amountInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      color: theme.colors.textPrimary,
      ...theme.typography.title,
      textAlign: 'center',
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    pillWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    pill: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.divider,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    pillSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    pillText: {
      color: theme.colors.textPrimary,
      ...theme.typography.captionMedium,
    },
    pillTextSelected: {
      color: theme.colors.surface,
    },
    dateRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    dateButton: {
      backgroundColor: theme.colors.primaryLight,
      borderRadius: theme.radius.sm,
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
    },
    dateButtonText: {
      color: theme.colors.primary,
      ...theme.typography.captionMedium,
    },
    dateText: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    notesInput: {
      minHeight: 90,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      color: theme.colors.textPrimary,
      ...theme.typography.body,
      padding: theme.spacing.sm,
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
    saveButtonText: {
      color: theme.colors.surface,
      ...theme.typography.bodyMedium,
    },
  });
