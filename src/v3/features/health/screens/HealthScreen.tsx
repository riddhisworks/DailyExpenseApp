import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ScreenContainer from '../../../components/ScreenContainer';
import { useTheme } from '../../../core/theme/ThemeProvider';
import HealthMetricItem from '../components/HealthMetricItem';
import HealthScoreCard from '../components/HealthScoreCard';
import { useHealthScore } from '../hooks/useHealthScore';

export default function HealthScreen() {
	const theme = useTheme();
	const styles = useMemo(() => createStyles(theme), [theme]);

	const {
		overallScore,
		savingsRatio,
		debtToIncome,
		liquidity,
		investmentConsistency,
	} = useHealthScore();

	const metrics = [
		{
			title: 'Savings Ratio',
			score: savingsRatio,
			explanation: `Your savings rate is ${savingsRatio}%. Aim for 20%+ for financial security.`,
		},
		{
			title: 'Debt to Income',
			score: debtToIncome,
			explanation:
				debtToIncome >= 70
					? 'Your debt burden is healthy compared to your income.'
					: 'Try reducing EMI obligations to improve debt-to-income strength.',
		},
		{
			title: 'Liquidity',
			score: liquidity,
			explanation:
				liquidity >= 70
					? 'You have a strong liquidity cushion for short-term needs.'
					: 'Build a larger reserve to cover monthly outflows reliably.',
		},
		{
			title: 'Investment Consistency',
			score: investmentConsistency,
			explanation:
				investmentConsistency >= 70
					? 'You are investing consistently. Keep this long-term habit.'
					: 'Invest regularly each month to improve long-term wealth growth.',
		},
	];

	return (
		<ScreenContainer>
			<ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
				<Text style={styles.header}>Financial Health</Text>
				<HealthScoreCard score={overallScore} />

				<View style={styles.metricsWrap}>
					{metrics.map((item) => (
						<HealthMetricItem
							key={item.title}
							title={item.title}
							score={item.score}
							explanation={item.explanation}
						/>
					))}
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
		header: {
			color: theme.colors.textPrimary,
			...theme.typography.title,
		},
		metricsWrap: {
			gap: theme.spacing.sm,
		},
	});
