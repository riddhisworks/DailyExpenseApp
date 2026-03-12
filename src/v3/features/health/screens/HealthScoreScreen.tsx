import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ScreenContainer from '../../../components/ScreenContainer';
import { useTheme } from '../../../core/theme/ThemeProvider';
import CircularScore from '../components/CircularScore';
import HealthMetricItem from '../components/HealthMetricItem';
import { useHealthScore } from '../hooks/useHealthScore';

export default function HealthScoreScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const {
    overallScore,
    savingsRatio,
    debtToIncome,
    liquidity,
    investmentConsistency,
  } = useHealthScore();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Financial Health</Text>

        <View style={styles.scoreCard}>
          <CircularScore score={overallScore} size={180} strokeWidth={14} />
        </View>

        <View style={styles.metricsWrap}>
          <HealthMetricItem
            title="Savings Ratio"
            score={savingsRatio}
            explanation={`Your savings rate is ${savingsRatio}%. Aim for 20%+ for financial security.`}
          />
          <HealthMetricItem
            title="Debt to Income"
            score={debtToIncome}
            explanation="Lower debt-to-income ratio means better repayment comfort and resilience."
          />
          <HealthMetricItem
            title="Liquidity"
            score={liquidity}
            explanation="Liquidity reflects how long your cash can cover monthly spending."
          />
          <HealthMetricItem
            title="Investment Consistency"
            score={investmentConsistency}
            explanation="Consistent monthly investing strengthens long-term wealth outcomes."
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    content: {
      padding: theme.spacing.md,
      gap: theme.spacing.md,
    },
    title: {
      color: theme.colors.textPrimary,
      ...theme.typography.title,
    },
    scoreCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    metricsWrap: {
      gap: theme.spacing.sm,
    },
  });
