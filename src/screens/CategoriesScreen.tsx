import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Keyboard,
  useColorScheme,
} from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { TransactionType } from '../types/expense';
import { getTheme } from '../ui/theme/theme';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

export default function CategoriesScreen() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const { isCompactAndroid } = useCompactLayout();
  const getCategoriesByType = useExpenseStore((s) => s.getCategoriesByType);
  const addCategory = useExpenseStore((s) => s.addCategory);
  const updateCategory = useExpenseStore((s) => s.updateCategory);
  const deleteCategory = useExpenseStore((s) => s.deleteCategory);

  const [selectedTab, setSelectedTab] = useState<TransactionType>('expense');
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const inactiveTabTextStyle = { color: theme.colors.textSecondary };

  const typeCategories = getCategoriesByType(selectedTab);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    if (typeCategories.some((c) => c.name.toLowerCase() === newCategoryName.toLowerCase())) {
      Alert.alert('Duplicate', 'This category already exists');
      return;
    }

    if (isEditMode && editingId) {
      await updateCategory(editingId, newCategoryName.trim());
      setIsEditMode(false);
      setEditingId(null);
    } else {
      await addCategory(newCategoryName.trim(), selectedTab);
    }

    setNewCategoryName('');
    setIsAddModalVisible(false);
    Keyboard.dismiss();
  };

  const handleEditCategory = (id: string, name: string) => {
    setEditingId(id);
    setNewCategoryName(name);
    setIsEditMode(true);
    setIsAddModalVisible(true);
  };

  const handleDeleteCategory = (id: string, name: string) => {
    Alert.alert('Delete category?', `Remove "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCategory(id),
      },
    ]);
  };

  const handleCloseModal = () => {
    setIsAddModalVisible(false);
    setIsEditMode(false);
    setEditingId(null);
    setNewCategoryName('');
    Keyboard.dismiss();
  };

  const renderCategoryItem = ({ item }: { item: any }) => (
    <View style={[styles.categoryItem, { backgroundColor: theme.colors.card, borderColor: theme.colors.divider, borderRadius: theme.radius.lg }, theme.shadows.subtle]}>
      <Text style={[styles.categoryName, { color: theme.colors.textPrimary }]}>{item.name}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.colors.primaryLight }]} onPress={() => handleEditCategory(item.id, item.name)}>
          <Text style={styles.actionText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.deleteActionBtn]} onPress={() => handleDeleteCategory(item.id, item.name)}>
          <Text style={styles.actionText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, isCompactAndroid && styles.containerCompact, { backgroundColor: theme.colors.background }]}> 
      <View style={[styles.tabs, { borderRadius: theme.radius.lg, borderColor: theme.colors.divider }]}> 
        <TouchableOpacity
          style={[styles.tab, isCompactAndroid && styles.tabCompact, styles.tabLeft, selectedTab === 'expense' && { backgroundColor: theme.colors.primary }]}
          onPress={() => setSelectedTab('expense')}
        >
          <Text style={[styles.tabText, isCompactAndroid && styles.tabTextCompact, selectedTab === 'expense' ? styles.tabTextActive : inactiveTabTextStyle]}>Expenses</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, isCompactAndroid && styles.tabCompact, styles.tabRight, selectedTab === 'income' && { backgroundColor: theme.colors.success }]}
          onPress={() => setSelectedTab('income')}
        >
          <Text style={[styles.tabText, isCompactAndroid && styles.tabTextCompact, selectedTab === 'income' ? styles.tabTextActive : inactiveTabTextStyle]}>Income</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.addButton, isCompactAndroid && styles.addButtonCompact, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill }]}
        onPress={() => {
          setIsEditMode(false);
          setNewCategoryName('');
          setIsAddModalVisible(true);
        }}
      >
        <Text style={styles.addButtonText}>+ Add Category</Text>
      </TouchableOpacity>

      {typeCategories.length === 0 ? (
        <Text style={[styles.empty, isCompactAndroid && styles.emptyCompact, { color: theme.colors.textSecondary }]}>No categories yet</Text>
      ) : (
        <FlatList data={typeCategories} keyExtractor={(item) => item.id} renderItem={renderCategoryItem} />
      )}

      <Modal visible={isAddModalVisible} animationType="slide" transparent onRequestClose={handleCloseModal}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isCompactAndroid && styles.modalContentCompact, { backgroundColor: theme.colors.card, borderTopLeftRadius: theme.radius.xl, borderTopRightRadius: theme.radius.xl }]}> 
            <Text style={[styles.modalTitle, isCompactAndroid && styles.modalTitleCompact, { color: theme.colors.textPrimary }]}>{isEditMode ? 'Edit Category' : '+ Add Category'}</Text>
            <TextInput
              style={[styles.input, isCompactAndroid && styles.inputCompact, { borderColor: theme.colors.divider, color: theme.colors.textPrimary, borderRadius: theme.radius.lg }]}
              placeholder="Category name"
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholderTextColor={theme.colors.textSecondary}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.colors.primaryLight, borderRadius: theme.radius.pill }]} onPress={handleCloseModal}>
                <Text style={[styles.modalBtnText, { color: theme.colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill }]} onPress={handleAddCategory}>
                <Text style={[styles.modalBtnText, styles.saveBtnText]}>{isEditMode ? 'Update' : 'Add'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  containerCompact: { padding: 12 },
  tabs: { flexDirection: 'row', marginBottom: 16, overflow: 'hidden', borderWidth: 1 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#f5f5f5' },
  tabCompact: { paddingVertical: 10 },
  tabLeft: { borderRightWidth: 0.5, borderRightColor: '#ddd' },
  tabRight: { borderLeftWidth: 0.5, borderLeftColor: '#ddd' },
  tabText: { fontSize: 16, fontWeight: '600', fontFamily: 'SF Pro Display' },
  tabTextCompact: { fontSize: 14 },
  tabTextActive: { color: '#fff' },
  addButton: { paddingVertical: 12, alignItems: 'center', marginBottom: 12 },
  addButtonCompact: { paddingVertical: 10 },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 16, fontFamily: 'SF Pro Display' },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16, fontFamily: 'SF Pro Display' },
  emptyCompact: { marginTop: 28, fontSize: 14 },
  categoryItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12,
    paddingHorizontal: 12, marginBottom: 8, borderWidth: 1,
  },
  categoryName: { fontSize: 16, fontWeight: '600', flex: 1, fontFamily: 'SF Pro Display' },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { paddingHorizontal: 8, paddingVertical: 8, borderRadius: 8 },
  deleteActionBtn: { backgroundColor: '#FFEBEE' },
  actionText: { fontSize: 16 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  modalContent: { padding: 20, paddingBottom: 30 },
  modalContentCompact: { padding: 14, paddingBottom: 22 },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16, textAlign: 'center', fontFamily: 'SF Pro Display' },
  modalTitleCompact: { fontSize: 18, marginBottom: 12 },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 16,
    fontFamily: 'SF Pro Display',
  },
  inputCompact: {
    paddingVertical: 8,
    fontSize: 14,
  },
  modalButtons: { flexDirection: 'row', gap: 8 },
  modalBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  modalBtnText: { fontSize: 16, fontWeight: '600', fontFamily: 'SF Pro Display' },
  saveBtnText: { color: '#fff' },
});
