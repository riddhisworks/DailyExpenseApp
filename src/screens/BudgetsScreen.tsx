import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Modal, TextInput, useColorScheme } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { Budget, BudgetPeriod } from '../types/expense';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

export default function BudgetsScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const styles = useMemo(() => createStyles(isCompactAndroid), [isCompactAndroid]);
  const getCategoriesByType = useExpenseStore((state) => state.getCategoriesByType);
  const categories = useMemo(() => getCategoriesByType('expense').map((c) => c.name), [getCategoriesByType]);
  const budgets = useExpenseStore((state) => state.budgets);
  const addBudget = useExpenseStore((state) => state.addBudget);
  const updateBudget = useExpenseStore((state) => state.updateBudget);
  const deleteBudget = useExpenseStore((state) => state.deleteBudget);
  const calculateCategorySpent = useExpenseStore((state) => state.calculateCategorySpent);

  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [selectedPeriod, setSelectedPeriod] = useState<BudgetPeriod>('monthly');
  const defaultTextColor = { color: theme.colors.textPrimary };

  const expenseCategories = useMemo(() => (categories.length > 0 ? categories : ['Other']), [categories]);

  const handleAddNew = () => {
    setEditingBudget(null);
    setAmount('');
    setSelectedCategory(expenseCategories[0]);
    setSelectedPeriod('monthly');
    setShowModal(true);
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setAmount(budget.amount.toString());
    setSelectedCategory(budget.category);
    setSelectedPeriod(budget.period);
    setShowModal(true);
  };

  const handleDelete = (budget: Budget) => {
    Alert.alert('Delete budget?', `${budget.category} - ₹${budget.amount.toFixed(2)}/${budget.period}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => deleteBudget(budget.id) },
    ]);
  };

  const handleSave = async () => {
    if (!amount.trim() || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (editingBudget) {
      await updateBudget(editingBudget.id, {
        amount: parseFloat(amount),
        period: selectedPeriod,
      });
    } else {
      const existing = budgets.find((b) => b.category === selectedCategory && b.period === selectedPeriod);
      if (existing) {
        Alert.alert('Error', `Budget already exists for ${selectedCategory} (${selectedPeriod})`);
        return;
      }

      await addBudget({
        id: `budget_${Date.now()}`,
        category: selectedCategory,
        amount: parseFloat(amount),
        period: selectedPeriod,
        createdAt: Date.now(),
      });
    }
    setShowModal(false);
  };

  const getBudgetStatus = (budget: Budget) => {
    const spent = calculateCategorySpent(budget.category, budget.period);
    const percentage = Math.round((spent / budget.amount) * 100);
    let status = '✅ On track';
    let statusColor = theme.colors.success;

    if (percentage >= 100) {
      status = '⚠️ Exceeded';
      statusColor = theme.colors.danger;
    } else if (percentage >= 80) {
      status = '🟡 Warning';
      statusColor = theme.colors.warning;
    }

    return { spent, percentage, status, statusColor };
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Budgets</Text>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {budgets.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No budgets yet</Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>Create one to track spending</Text>
          </View>
        ) : (
          budgets.map((budget) => {
            const { spent, percentage, status, statusColor } = getBudgetStatus(budget);
            return (
              <View key={budget.id} style={[styles.budgetCard, { backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
                <View style={styles.budgetHeader}>
                  <View style={styles.categoryInfo}>
                    <Text style={[styles.category, { color: theme.colors.textPrimary }]}>{budget.category}</Text>
                    <Text style={[styles.period, { color: theme.colors.textSecondary }]}>{budget.period}</Text>
                  </View>
                  <Text style={[styles.status, { color: statusColor }]}>{status}</Text>
                </View>

                <View style={[styles.budgetBar, { backgroundColor: theme.colors.divider }]}>
                  <View style={[styles.budgetProgress, { width: `${Math.min(percentage, 100)}%`, backgroundColor: statusColor }]} />
                </View>

                <View style={styles.budgetDetails}>
                  <Text style={[styles.spent, { color: theme.colors.textPrimary }]}>₹{spent.toFixed(2)} / ₹{budget.amount.toFixed(2)}</Text>
                  <Text style={[styles.percentage, { color: theme.colors.primaryDark }]}>{percentage}%</Text>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.colors.primary }]} onPress={() => handleEdit(budget)}>
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.colors.danger }]} onPress={() => handleDelete(budget)}>
                    <Text style={styles.actionText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill }]} onPress={handleAddNew}>
        <Text style={styles.addButtonText}>+ Add Budget</Text>
      </TouchableOpacity>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card, borderTopLeftRadius: theme.radius.xl, borderTopRightRadius: theme.radius.xl }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.textPrimary }]}>{editingBudget ? 'Edit Budget' : 'New Budget'}</Text>

            {!editingBudget && (
              <>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Category</Text>
                <View style={styles.categoryGrid}>
                  {expenseCategories.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.categoryOption, { borderRadius: theme.radius.lg, borderColor: theme.colors.divider, backgroundColor: theme.colors.primaryLight }, selectedCategory === cat && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text style={[styles.categoryOptionText, selectedCategory === cat ? styles.selectedOptionText : defaultTextColor]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Amount</Text>
            <TextInput
              style={[styles.input, { borderRadius: theme.radius.lg, borderColor: theme.colors.divider, color: theme.colors.textPrimary }]}
              placeholder="Enter budget amount"
              placeholderTextColor={theme.colors.textSecondary}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Period</Text>
            <View style={styles.periodRow}>
              {(['daily', 'weekly', 'monthly'] as BudgetPeriod[]).map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[styles.periodButton, { borderRadius: theme.radius.lg, borderColor: theme.colors.divider, backgroundColor: theme.colors.primaryLight }, selectedPeriod === period && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}
                  onPress={() => setSelectedPeriod(period)}
                >
                  <Text style={[styles.periodButtonText, selectedPeriod === period ? styles.selectedOptionText : defaultTextColor]}>
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.colors.primaryLight, borderRadius: theme.radius.pill }]} onPress={() => setShowModal(false)}>
                <Text style={[styles.cancelButtonText, { color: theme.colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill }]} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (compact: boolean) => StyleSheet.create({
  container: { flex: 1, paddingHorizontal: compact ? 12 : 16, paddingTop: compact ? 12 : 16 },
  title: { fontSize: compact ? 24 : 28, fontWeight: '700', marginBottom: compact ? 12 : 16, fontFamily: 'SF Pro Display' },
  list: { flex: 1 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: compact ? 48 : 60 },
  emptyText: { fontSize: compact ? 16 : 18, fontWeight: '600', fontFamily: 'SF Pro Display' },
  emptySubtext: { fontSize: compact ? 13 : 14, marginTop: 8, fontFamily: 'SF Pro Display' },
  budgetCard: { padding: compact ? 12 : 16, marginBottom: compact ? 10 : 12 },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: compact ? 10 : 12 },
  categoryInfo: { flex: 1 },
  category: { fontSize: compact ? 15 : 16, fontWeight: '700', fontFamily: 'SF Pro Display' },
  period: { fontSize: compact ? 11 : 12, marginTop: 4, textTransform: 'capitalize', fontFamily: 'SF Pro Display' },
  status: { fontSize: compact ? 11 : 12, fontWeight: '600', fontFamily: 'SF Pro Display' },
  budgetBar: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  budgetProgress: { height: '100%', borderRadius: 4 },
  budgetDetails: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: compact ? 10 : 12 },
  spent: { fontSize: compact ? 13 : 14, fontWeight: '600', fontFamily: 'SF Pro Display' },
  percentage: { fontSize: compact ? 13 : 14, fontWeight: '700', fontFamily: 'SF Pro Display' },
  actions: { flexDirection: 'row', gap: 8 },
  actionButton: { flex: 1, paddingVertical: compact ? 7 : 8, borderRadius: 10, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: '700', fontSize: compact ? 11 : 12, fontFamily: 'SF Pro Display' },
  addButton: { paddingVertical: compact ? 12 : 14, alignItems: 'center', marginBottom: compact ? 18 : 24 },
  addButtonText: { color: '#fff', fontSize: compact ? 15 : 16, fontWeight: '700', fontFamily: 'SF Pro Display' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { padding: compact ? 14 : 16, paddingBottom: compact ? 24 : 32 },
  modalTitle: { fontSize: compact ? 18 : 20, fontWeight: '700', marginBottom: compact ? 12 : 16, textAlign: 'center', fontFamily: 'SF Pro Display' },
  label: { fontSize: compact ? 13 : 14, fontWeight: '700', marginBottom: 8, fontFamily: 'SF Pro Display' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  categoryOption: { width: '48%', paddingVertical: compact ? 8 : 10, paddingHorizontal: 12, borderWidth: 1.5, alignItems: 'center' },
  categoryOptionText: { fontSize: compact ? 13 : 14, fontWeight: '600', fontFamily: 'SF Pro Display' },
  input: { borderWidth: 1, paddingVertical: compact ? 8 : 10, paddingHorizontal: 12, marginBottom: 16, fontSize: compact ? 13 : 14, fontFamily: 'SF Pro Display' },
  periodRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  periodButton: { flex: 1, paddingVertical: compact ? 8 : 10, borderWidth: 1.5, alignItems: 'center' },
  periodButtonText: { fontSize: compact ? 11 : 12, fontWeight: '600', fontFamily: 'SF Pro Display' },
  selectedOptionText: { color: '#fff' },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalButton: { flex: 1, paddingVertical: compact ? 10 : 12, alignItems: 'center' },
  cancelButtonText: { fontWeight: '700', fontFamily: 'SF Pro Display' },
  saveButtonText: { color: '#fff', fontWeight: '700', fontFamily: 'SF Pro Display' },
});
