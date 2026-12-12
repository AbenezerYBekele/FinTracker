import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../constants/colors";
import { formatDate } from "../../lib/format";
import { readReceiptAsBase64, type SavedReceipt, useReceipts } from "../../hooks/useReceipts";
import { errorMessage } from "../../lib/errors";
import { scanReceipt } from "../../services/receiptScanner";
import { styles } from "../../styles/scan.styles";

function EmptyState({ onScan }: { onScan: () => void }) {
    return (
        <View style={styles.emptyState}>
            <Ionicons name="camera-outline" size={56} color={COLORS.textLight} />
            <Text style={styles.emptyStateTitle}>No receipts yet</Text>
            <Text style={styles.emptyStateText}>
                Take a photo of a receipt and FinTracker will read the merchant, total and category for you to
                review.
            </Text>
            <TouchableOpacity style={styles.button} onPress={onScan} accessibilityRole="button">
                <Ionicons name="scan-outline" size={20} color={COLORS.white} />
                <Text style={styles.buttonText}>Scan a receipt</Text>
            </TouchableOpacity>
        </View>
    );
}

export default function ScanReceiptScreen() {
    const router = useRouter();
    const { getToken } = useAuth();
    const { receipts, captureReceipt, removeReceipt, clearReceipts } = useReceipts();
    const [scanningId, setScanningId] = useState<string | null>(null);

    const handleCapture = useCallback(async () => {
        try {
            await captureReceipt();
        } catch (err) {
            Alert.alert("Camera", errorMessage(err));
        }
    }, [captureReceipt]);

    const handleExtract = useCallback(
        async (receipt: SavedReceipt) => {
            setScanningId(receipt.id);
            try {
                const base64 = await readReceiptAsBase64(receipt.uri);
                const result = await scanReceipt(base64, { getToken });
                // Hand the result to the form so the user can correct it before anything is saved.
                router.push({
                    pathname: "/create",
                    params: {
                        source: "receipt",
                        title: result.title,
                        amount: result.amount != null ? String(result.amount) : "",
                        type: result.type,
                        category: result.category,
                    },
                });
            } catch (err) {
                Alert.alert("Could not read receipt", errorMessage(err));
            } finally {
                setScanningId(null);
            }
        },
        [getToken, router]
    );

    const confirmRemove = useCallback(
        (id: string) => {
            Alert.alert("Delete photo", "Remove this receipt photo from your device?", [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => removeReceipt(id) },
            ]);
        },
        [removeReceipt]
    );

    const confirmClear = useCallback(() => {
        Alert.alert("Delete all photos", "Remove every saved receipt photo from your device?", [
            { text: "Cancel", style: "cancel" },
            { text: "Delete all", style: "destructive", onPress: () => clearReceipts() },
        ]);
    }, [clearReceipts]);

    const renderReceipt = ({ item }: { item: SavedReceipt }) => {
        const isScanning = scanningId === item.id;
        return (
            <View style={styles.card}>
                <Image source={{ uri: item.uri }} style={styles.image} resizeMode="cover" />
                <View style={styles.cardActions}>
                    <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
                    <View style={styles.actionsRow}>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => confirmRemove(item.id)}
                            accessibilityRole="button"
                            accessibilityLabel="Delete receipt photo"
                        >
                            <Ionicons name="trash-outline" size={20} color={COLORS.expense} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.button, scanningId && styles.buttonDisabled]}
                            onPress={() => handleExtract(item)}
                            disabled={Boolean(scanningId)}
                            accessibilityRole="button"
                        >
                            {isScanning ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Ionicons name="sparkles-outline" size={18} color={COLORS.white} />
                            )}
                            <Text style={styles.buttonText}>{isScanning ? "Reading..." : "Extract"}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Receipt Scanner</Text>
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleCapture}
                    accessibilityRole="button"
                    accessibilityLabel="Take a photo of a receipt"
                >
                    <Ionicons name="camera-outline" size={20} color={COLORS.white} />
                </TouchableOpacity>
            </View>

            <FlatList
                style={styles.list}
                contentContainerStyle={styles.listContent}
                data={receipts}
                keyExtractor={(item) => item.id}
                renderItem={renderReceipt}
                extraData={scanningId}
                ListEmptyComponent={<EmptyState onScan={handleCapture} />}
                ListFooterComponent={
                    receipts.length > 1 ? (
                        <View style={styles.footer}>
                            <TouchableOpacity
                                style={[styles.button, styles.secondaryButton]}
                                onPress={confirmClear}
                                accessibilityRole="button"
                            >
                                <Ionicons name="trash-outline" size={20} color={COLORS.white} />
                                <Text style={styles.buttonText}>Delete all photos</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}
