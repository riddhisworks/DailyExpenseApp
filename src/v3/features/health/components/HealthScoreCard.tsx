import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../core/theme/ThemeProvider';
import CircularScore from './CircularScore';

type HealthScoreCardProps = {
  score: number;
};

export default function HealthScoreCard({ score }: HealthScoreCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <Text style={styles.subtitle}>Overall Financial Health</Text>
      <CircularScore score={score} size={180} strokeWidth={14} />
      <Text style={styles.hint}>Higher score means stronger financial stability.</Text>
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
      gap: theme.spacing.md,
      alignItems: 'center',
    },
    subtitle: {
      color: theme.colors.textSecondary,
      ...theme.typography.bodyMedium,
    },
    hint: {
      color: theme.colors.textHint,
      ...theme.typography.caption,
      textAlign: 'center',
    },
  });
