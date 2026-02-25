import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  theme: AppTheme;
  title: string;
  body: string;
  tone?: 'success' | 'warning' | 'danger';
};

export default function InsightCard({ theme, title, body, tone = 'success' }: Props) {
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 320,
      delay: 80,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  const accent =
    tone === 'warning'
      ? theme.colors.warning
      : tone === 'danger'
      ? theme.colors.danger
      : theme.colors.success;

  return (
    <Animated.View style={[styles.card, { opacity: fade, backgroundColor: theme.colors.primaryLight, borderRadius: theme.radius.xl }]}>
      <View style={[styles.indicator, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.body, { color: theme.colors.textSecondary }]}>{body}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 18,
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
});
