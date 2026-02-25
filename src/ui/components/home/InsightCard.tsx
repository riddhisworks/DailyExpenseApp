import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../../theme/theme';

type InsightType = 'warning' | 'increase' | 'suggestion';

type InsightCardProps = {
  theme: AppTheme;
  type: InsightType;
  title: string;
  description: string;
};

export default function InsightCard({ theme, type, title, description }: InsightCardProps) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const accentStyle = type === 'warning' ? styles.accentWarning : type === 'increase' ? styles.accentIncrease : styles.accentSuggestion;
  const animatedCardStyle = useMemo(() => ({ opacity: fadeAnim }), [fadeAnim]);

  return (
    <Animated.View style={[styles.card, animatedCardStyle]}>
      <View style={[styles.accentBar, accentStyle]} />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </Animated.View>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.primaryLight,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
      flexDirection: 'row',
      alignItems: 'stretch',
      ...theme.shadows.subtle,
    },
    accentBar: {
      width: 5,
      borderRadius: 4,
      marginRight: theme.spacing.md,
    },
    accentWarning: {
      backgroundColor: '#D96C6C',
    },
    accentIncrease: {
      backgroundColor: '#E38C49',
    },
    accentSuggestion: {
      backgroundColor: theme.colors.primary,
    },
    content: {
      flex: 1,
      gap: 4,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      fontFamily: theme.typography.fontFamily.bold,
    },
    description: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      fontFamily: theme.typography.fontFamily.medium,
    },
  });
