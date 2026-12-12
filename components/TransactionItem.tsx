import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { getCategoryIcon, getCategoryName } from "../constants/categories";
import { COLORS } from "../constants/colors";
import { formatDate } from "../lib/format";
import { formatCurrency } from "../lib/money";
import { styles } from "../styles/home.styles";
import type { Transaction } from "../types/models";

interface TransactionItemProps {
    item: Transaction;
    onDelete: (id: Transaction["id"]) => void;
}

function TransactionItemComponent({ item, onDelete }: TransactionItemProps) {
    const isIncome = item.type === "income";
    const color = isIncome ? COLORS.income : COLORS.expense;
    const displayDate = formatDate(item.timestamp || item.created_at);

    return (
        <View style={styles.transactionCard}>
            <View style={styles.transactionContent}>
                <View style={styles.categoryIconContainer}>
                    <Ionicons name={getCategoryIcon(item.category)} size={22} color={color} />
                </View>

                <View style={styles.transactionLeft}>
                    <Text style={styles.transactionTitle} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={styles.transactionCategory}>{getCategoryName(item.category)}</Text>
                </View>

                <View style={styles.transactionRight}>
                    <Text style={[styles.transactionAmount, { color }]}>
                        {isIncome ? "+" : "-"}
                        {formatCurrency(Math.abs(Number(item.amount)))}
                    </Text>
                    {displayDate ? <Text style={styles.transactionDate}>{displayDate}</Text> : null}
                </View>
            </View>

            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => onDelete(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.title}`}
            >
                <Ionicons name="trash-outline" size={20} color={COLORS.expense} />
            </TouchableOpacity>
        </View>
    );
}

export const TransactionItem = memo(TransactionItemComponent);
