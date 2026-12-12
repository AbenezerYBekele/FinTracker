import { ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { COLORS } from "../constants/colors";
import { styles } from "../styles/auth.styles";

interface AuthButtonProps {
    label: string;
    loading: boolean;
    onPress: () => void;
}

export function AuthButton({ label, loading, onPress }: AuthButtonProps) {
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
