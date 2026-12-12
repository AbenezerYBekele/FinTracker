import { ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { COLORS, styles } from "../styles/auth.styles";

export function AuthButton({ label, loading, onPress }) {
    return (
        <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={onPress}
            disabled={loading}
            accessibilityRole="button"
            accessibilityState={{ busy: loading }}
        >
            {loading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
                <Text style={styles.buttonText}>{label}</Text>
            )}
        </TouchableOpacity>
    );
}
