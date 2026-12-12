import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, Image, RefreshControl, Text, TouchableOpacity, View } from "react-native";
import logo from "../../assets/images/icons.png";
import { BalanceCard } from "../../components/BalanceCard";
import NoTransactionsFound from "../../components/NoTransactionsFound";
import PageLoader from "../../components/PageLoader";
import { SignOutButton } from "../../components/SignOutButton";
import { TransactionItem } from "../../components/TransactionItem";
import { useTransactions } from "../../hooks/useTransactions";
import { errorMessage } from "../../lib/errors";
import { styles } from "../../styles/home.styles";
import type { Transaction } from "../../types/models";

type ClerkUser = ReturnType<typeof useUser>["user"];

function displayName(user: ClerkUser): string {
    return user?.firstName || user?.primaryEmailAddress?.emailAddress?.split("@")[0] || "";
}

export default function HomeScreen() {
    const { user } = useUser();
    const router = useRouter();
    const [refreshing, setRefreshing] = useState(false);
    const { transactions, summary, isLoading, error, loadData, removeTransaction } = useTransactions(user?.id);

    // Refetch whenever the screen comes back into focus, e.g. after adding a transaction.
    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await loadData();
        } finally {
            setRefreshing(false);
        }
    }, [loadData]);

    const handleDelete = useCallback(
        (id: Transaction["id"]) => {
            Alert.alert("Delete transaction", "Are you sure you want to delete this transaction?", [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await removeTransaction(id);
                        } catch (err) {
                            Alert.alert("Could not delete", errorMessage(err));
                        }
                    },
                },
            ]);
        },
        [removeTransaction]
    );

    const renderItem = useCallback(
        ({ item }: { item: Transaction }) => <TransactionItem item={item} onDelete={handleDelete} />,
        [handleDelete]
    );

    if (isLoading) return <PageLoader />;

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <Image source={logo} style={styles.headerLogo} />
                        <View style={styles.welcomeContainer}>
                            <Text style={styles.welcomeText}>Welcome</Text>
                            <Text style={styles.usernameText}>{displayName(user)}</Text>
                        </View>
                    </View>
                    <View style={styles.headerContainer}>
                        <SignOutButton />
                        <View style={styles.rowButtons}>
                            <TouchableOpacity
                                style={styles.button}
                                onPress={() => router.push("/create")}
                                accessibilityRole="button"
                                accessibilityLabel="Add transaction"
                            >
                                <Ionicons name="add" size={20} color="#FFF" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.button}
                                onPress={() => router.push("/scan")}
                                accessibilityRole="button"
                                accessibilityLabel="Scan a receipt"
                            >
                                <Ionicons name="scan" size={20} color="#FFF" />
                                <Text style={styles.addButtonText}>Scanner</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <BalanceCard summary={summary} />
            </View>

            {error ? (
                <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>{error}</Text>
                    <TouchableOpacity onPress={onRefresh} accessibilityRole="button">
                        <Text style={styles.errorBannerAction}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : null}

            <FlatList
                style={styles.transactionsList}
                contentContainerStyle={styles.transactionsListContent}
                data={transactions}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItem}
                ListEmptyComponent={error ? null : <NoTransactionsFound />}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            />
        </View>
    );
}
