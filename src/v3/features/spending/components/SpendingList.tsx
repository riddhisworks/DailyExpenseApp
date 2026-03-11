import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';
import SpendingItem from './SpendingItem';

type SpendingListItem = {
  id: string;
  title: string;
  amount: number;
  date: number;
  category: string;
  notes?: string;
};

type SpendingListProps = {
  sectionTitle: string;
  items: SpendingListItem[];
  emptyMessage: string;
  onAddPress: () => void;
  onEditPress: (item: SpendingListItem) => void;
  onDeletePress: (item: SpendingListItem) => void;
};

export default function SpendingList({
  sectionTitle,
  items,
  emptyMessage,
  onAddPress,
  onEditPress,
  onDeletePress,
}: SpendingListProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{sectionTitle}</Text>
        <Pressable style={styles.plusButton} onPress={onAddPress}>
          <Text style={styles.plusButtonText}>+</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>{emptyMessage}</Text>}
        renderItem={({ item }) => (
          <SpendingItem
            title={item.title}
            amount={item.amount}
            date={item.date}
            category={item.category}
            notes={item.notes}
            onPress={() => onEditPress(item)}
            onDelete={() => onDeletePress(item)}
          />
        )}
      />
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    section: {
      gap: theme.spacing.sm,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      color: theme.colors.textPrimary,
      ...theme.typography.sectionTitle,
    },
    plusButton: {
      width: 28,
      height: 28,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plusButtonText: {
      color: theme.colors.primary,
      ...theme.typography.sectionTitle,
      lineHeight: theme.font.lg,
    },
    listContent: {
      gap: theme.spacing.sm,
    },
    emptyText: {
      textAlign: 'center',
      color: theme.colors.textSecondary,
      ...theme.typography.body,
      paddingVertical: theme.spacing.md,
    },
  });
