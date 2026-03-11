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
import type { FixedCommitment } from '../../../domain/models/financial';

type AddCommitmentSheetProps = {
  visible: boolean;
  onClose: () => void;
  editingItem?: FixedCommitment | null;
};

const categories = ['Rent', 'Utilities', 'EMI', 'Subscription', 'Other'] as const;

export default function AddCommitmentSheet({ visible, onClose, editingItem }: AddCommitmentSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const addCommitment = useFinanceStore((state) => state.addCommitment);
  const updateCommitment = useFinanceStore((state) => state.updateCommitment);

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('Rent');
  const [dueDay, setDueDay] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name || '');
      setAmount(String(editingItem.amount));
      setCategory((categories.find((item) => item === editingItem.category) || 'Rent') as (typeof categories)[number]);
      setDueDay(editingItem.dueDay || new Date(editingItem.date).getDate());
      setNotes(editingItem.notes || '');
      return;
    }

    setName('');
    setAmount('');
    setCategory('Rent');
    setDueDay(1);
    setNotes('');
  }, [editingItem, visible]);

  const incrementDueDay = (step: number) => {
    setDueDay((current) => {
      const next = current + step;
      if (next < 1) {
        return 1;
      }
      if (next > 31) {
        return 31;
      }
      return next;
    });
  };

  const handleSave = () => {
    const parsed = parseFloat(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      Alert.alert('Please enter a valid amount');
      return;
    }

    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth(), dueDay).getTime();

    if (editingItem) {
      updateCommitment({
        ...editingItem,
        name: name.trim() || category,
        amount: parsed,
        category,
        dueDay,
        date,
        notes: notes.trim() || undefined,
      });
      onClose();
      return;
    }

    const entry: FixedCommitment = {
      id: Date.now().toString(),
      name: name.trim() || category,
      amount: parsed,
      category,
      dueDay,
      date,
      notes: notes.trim() || undefined,
    };

    addCommitment(entry);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.overlay} />
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.handle} />
          <Text style={styles.title}>{editingItem ? 'Edit Commitment' : 'Add Commitment'}</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Monthly Rent"
            placeholderTextColor={theme.colors.textHint}
            style={styles.input}
          />

          <Text style={styles.label}>Amount</Text>
          <TextInput
            value={amount}
            onChangeText={(text) => setAmount(text.replace(/[^0-9.]/g, ''))}
            placeholder="0"
            placeholderTextColor={theme.colors.textHint}
            keyboardType="numeric"
            style={styles.input}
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

          <Text style={styles.label}>Due day</Text>
          <View style={styles.dueDayRow}>
            <Pressable style={styles.stepButton} onPress={() => incrementDueDay(-1)}>
              <Text style={styles.stepButtonText}>-</Text>
            </Pressable>
            <Text style={styles.dueDayText}>Due day {dueDay}</Text>
            <Pressable style={styles.stepButton} onPress={() => incrementDueDay(1)}>
              <Text style={styles.stepButtonText}>+</Text>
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
    input: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.background,
      color: theme.colors.textPrimary,
      ...theme.typography.body,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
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
    dueDayRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    stepButton: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepButtonText: {
      color: theme.colors.primary,
      ...theme.typography.sectionTitle,
      lineHeight: theme.font.lg,
    },
    dueDayText: {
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
