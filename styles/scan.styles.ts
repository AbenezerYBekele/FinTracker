import { StyleSheet } from "react-native";
import { COLORS } from "../constants/colors";

const shadow = {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
};

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingTop: 50,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: COLORS.text,
    },
    button: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 24,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        ...shadow,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    secondaryButton: {
        backgroundColor: COLORS.expense,
    },
    buttonText: {
        color: COLORS.white,
        fontWeight: "600",
        marginLeft: 6,
    },
    iconButton: {
        padding: 6,
    },
    list: {
        flex: 1,
        paddingHorizontal: 20,
    },
    listContent: {
        paddingBottom: 40,
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 12,
        marginTop: 12,
        ...shadow,
    },
    image: {
        width: "100%",
        height: 220,
        borderRadius: 12,
        backgroundColor: COLORS.border,
    },
    cardActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 12,
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    dateText: {
        color: COLORS.textLight,
    },
    emptyState: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 30,
        alignItems: "center",
        marginTop: 10,
        ...shadow,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: COLORS.text,
        marginTop: 12,
        marginBottom: 8,
    },
    emptyStateText: {
        color: COLORS.textLight,
        textAlign: "center",
        marginBottom: 20,
        lineHeight: 20,
    },
    footer: {
        marginTop: 24,
        alignItems: "center",
    },
});
