import { Text, View } from "react-native";
import { COLORS } from "../constants/colors";
import { formatCurrency } from "../lib/money";
import { styles } from "../styles/home.styles";
import type { Summary } from "../types/models";

export function BalanceCard({ summary }: { summary: Partial<Summary> }) {
    return (
        <View style={styles.balanceCard}>
            <Text style={styles.balanceTitle}>Total Balance</Text>
            <Text style={styles.balanceAmount} testID="balance-total">
                {formatCurrency(summary.balance)}
            </Text>
            <View style={styles.balanceStats}>
                <View style={styles.balanceStatItem}>
                    <Text style={styles.balanceStatLabel}>Income</Text>
                    <Text style={[styles.balanceStatAmount, { color: COLORS.income }]} testID="balance-income">
                        +{formatCurrency(summary.income)}
                    </Text>
                </View>
                <View style={[styles.balanceStatItem, styles.statDivider]} />
                <View style={styles.balanceStatItem}>
                    <Text style={styles.balanceStatLabel}>Expenses</Text>
                    <Text style={[styles.balanceStatAmount, { color: COLORS.expense }]} testID="balance-expenses">
                        -{formatCurrency(Math.abs(summary.expenses ?? 0))}
                    </Text>
                </View>
            </View>
        </View>
    );
}
