import { useAuth, useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CATEGORIES, type IconName, isCategoryId } from "../../constants/categories";
import { COLORS } from "../../constants/colors";
import { parseAmount, toSignedAmount } from "../../lib/money";
import { errorMessage } from "../../lib/errors";
import { validateTransaction } from "../../lib/validation";
import { createTransaction } from "../../services/transactions";
import { styles } from "../../styles/create.styles";
import type { CategoryId, TransactionType } from "../../types/models";

type ReviewParams = {
    source?: string;
    title?: string;
    amount?: string;
    type?: string;
    category?: string;
};

const TYPE_OPTIONS: { value: TransactionType; label: string; icon: IconName; colorKey: "expense" | "income" }[] = [
    { value: "expense", label: "Expense", icon: "arrow-down-circle", colorKey: "expense" },
    { value: "income", label: "Income", icon: "arrow-up-circle", colorKey: "income" },
];

/**
 * Add a transaction by hand, or review one pre-filled from a scanned receipt
 * (the scan screen passes title/amount/type/category as route params).
 * Nothing from the AI is saved until the user taps Save here.
 */
export default function CreateTransactionScreen() {
    const router = useRouter();
    const { user } = useUser();
    const { getToken } = useAuth();
    const params = useLocalSearchParams<ReviewParams>();
    const isReview = params.source === "receipt";

    const [title, setTitle] = useState(params.title ?? "");
    const [amount, setAmount] = useState(params.amount ?? "");
    const [category, setCategory] = useState<CategoryId | "">(
        isCategoryId(params.category) ? params.category : ""
    );
    const [type, setType] = useState<TransactionType>(params.type === "income" ? "income" : "expense");
    const [isSaving, setIsSaving] = useState(false);

    const goHome = () => (router.canDismiss() ? router.dismissAll() : router.replace("/"));

    const handleSave = async () => {
        const errors = validateTransaction({ title, amount, category, type });
        const firstError = Object.values(errors)[0];
        if (firstError || !user || !category) {
            Alert.alert("Check your transaction", firstError ?? "Please complete the form");
            return;
        }

        setIsSaving(true);
        try {
            await createTransaction(
                {
                    user_id: user.id,
                    title: title.trim(),
                    amount: toSignedAmount(parseAmount(amount), type),
                    category,
                    type,
                },
                getToken
            );
            goHome();
        } catch (err) {
            Alert.alert("Could not save", errorMessage(err));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{isReview ? "Review Receipt" : "New Transaction"}</Text>
                <TouchableOpacity
                    style={[styles.saveButtonContainer, isSaving && styles.saveButtonDisabled]}
                    onPress={handleSave}
                    disabled={isSaving}
                    accessibilityRole="button"
                >
                    <Text style={styles.saveButton}>{isSaving ? "Saving..." : "Save"}</Text>
                    {!isSaving && <Ionicons name="checkmark" size={18} color={COLORS.primary} />}
                </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
                {isReview ? (
                    <View style={styles.reviewNotice}>
                        <Ionicons name="sparkles-outline" size={18} color={COLORS.primary} />
                        <Text style={styles.reviewNoticeText}>
                            These details were read from your receipt. Check them before saving.
                        </Text>
                    </View>
                ) : null}

                <View style={styles.card}>
                    <View style={styles.typeSelector}>
                        {TYPE_OPTIONS.map((option) => {
                            const active = type === option.value;
                            return (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[styles.typeButton, active && styles.typeButtonActive]}
                                    onPress={() => setType(option.value)}
                                    accessibilityRole="radio"
                                    accessibilityState={{ selected: active }}
                                >
                                    <Ionicons
                                        name={option.icon}
                                        size={22}
                                        color={active ? COLORS.white : COLORS[option.colorKey]}
                                        style={styles.typeIcon}
                                    />
                                    <Text style={[styles.typeButtonText, active && styles.typeButtonTextActive]}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <View style={styles.amountContainer}>
                        <Text style={styles.currencySymbol}>$</Text>
                        <TextInput
                            style={styles.amountInput}
                            placeholder="0.00"
                            placeholderTextColor={COLORS.textLight}
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="decimal-pad"
                            accessibilityLabel="Amount"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Ionicons name="create-outline" size={22} color={COLORS.textLight} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Transaction Title"
                            placeholderTextColor={COLORS.textLight}
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                            accessibilityLabel="Title"
                        />
                    </View>

                    <View style={styles.categoryGrid}>
                        {CATEGORIES.map((item) => {
                            const active = category === item.id;
                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[styles.categoryButton, active && styles.categoryButtonActive]}
                                    onPress={() => setCategory(item.id)}
                                    accessibilityRole="radio"
                                    accessibilityState={{ selected: active }}
                                >
                                    <Ionicons
                                        name={item.icon}
                                        size={20}
                                        color={active ? COLORS.white : COLORS.text}
                                        style={styles.categoryIcon}
                                    />
                                    <Text style={[styles.categoryButtonText, active && styles.categoryButtonTextActive]}>
                                        {item.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </ScrollView>

            {isSaving && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            )}
        </View>
    );
}
