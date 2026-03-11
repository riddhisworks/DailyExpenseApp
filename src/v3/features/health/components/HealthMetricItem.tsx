import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';

type HealthMetricItemProps = {
  title: string;
  score: number;
  explanation: string;
};

export default function HealthMetricItem({ title, score, explanation }: HealthMetricItemProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const getStatusColor = (value: number) => {
    if (value >= 75) {
      return theme.colors.success;
    }
    if (value >= 50) {
      return theme.colors.warning;
    }
    return theme.colors.danger;
  };

  const statusColor = getStatusColor(score);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <View style={[styles.indicator, { backgroundColor: statusColor }]} />
          <Text style={styles.title}>{title}</Text>
        </View>
        <Text style={[styles.scoreText, { color: statusColor }]}>{score}</Text>
      </View>
      <Text style={styles.explanation}>{explanation}</Text>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    titleWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      flex: 1,
    },
    indicator: {
      width: 10,
      height: 10,
      borderRadius: theme.radius.full,
    },
    title: {
      color: theme.colors.textPrimary,
      ...theme.typography.bodyMedium,
    },
    scoreText: {
      ...theme.typography.sectionTitle,
    },
    explanation: {
      color: theme.colors.textSecondary,
      ...theme.typography.caption,
    },
  });
