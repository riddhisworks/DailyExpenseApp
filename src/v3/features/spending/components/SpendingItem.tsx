import React, { useMemo, useRef } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';

type SpendingItemProps = {
  title: string;
  amount: number;
  date: number;
  notes?: string;
  category: string;
  onPress: () => void;
  onDelete: () => void;
};

const categoryIconMap: Record<string, string> = {
  Food: '🍔',
  Transport: '🚌',
  Shopping: '🛍️',
  Bills: '🧾',
  Entertainment: '🎬',
  Health: '🩺',
};

export default function SpendingItem({
  title,
  amount,
  date,
  notes,
  category,
  onPress,
  onDelete,
}: SpendingItemProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const translateX = useRef(new Animated.Value(0)).current;

  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 15 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy),
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          translateX.setValue(Math.max(gestureState.dx, -80));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -60) {
          Animated.timing(translateX, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }).start();
          onDelete();
          return;
        }

        Animated.timing(translateX, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }).start();
      },
    }),
  ).current;

  const icon = categoryIconMap[category] || '💸';

  return (
    <View style={styles.wrapper}>
      <View style={styles.deleteBg}>
        <Text style={styles.deleteBgText}>Delete</Text>
      </View>
      <Animated.View
        style={[styles.cardContainer, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        <Pressable style={styles.card} onPress={onPress}>
          <View style={styles.row}>
            <View style={styles.titleWrap}>
              <Text style={styles.icon}>{icon}</Text>
              <View style={styles.titleTextWrap}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.date}>{formattedDate}</Text>
              </View>
            </View>
            <Text style={styles.amount}>{formatCurrency(amount)}</Text>
          </View>
          {notes ? <Text style={styles.notes}>{notes}</Text> : null}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    wrapper: {
      borderRadius: theme.radius.md,
      overflow: 'hidden',
    },
    deleteBg: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.danger,
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingRight: theme.spacing.md,
    },
    deleteBgText: {
      color: theme.colors.surface,
      ...theme.typography.captionMedium,
    },
    cardContainer: {
      backgroundColor: theme.colors.surface,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.xs,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    titleWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flex: 1,
    },
    titleTextWrap: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    icon: {
      fontSize: theme.font.xl,
    },
    title: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    date: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
    amount: {
      color: theme.colors.danger,
      ...theme.typography.bodyMedium,
    },
    notes: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
  });
