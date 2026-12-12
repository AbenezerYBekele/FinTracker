import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { Alert, TouchableOpacity } from "react-native";
import { styles } from "../styles/home.styles";

export function SignOutButton() {
    const { isLoaded, signOut } = useAuth();

    if (!isLoaded) return null;

    const confirmSignOut = () => {
        Alert.alert("Sign Out", "Are you sure you want to sign out?", [
            { text: "Cancel", style: "cancel" },
            { text: "Sign Out", style: "destructive", onPress: () => signOut() },
        ]);
    };

    return (
        <TouchableOpacity
            style={styles.iconButton}
            onPress={confirmSignOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
        >
            <Ionicons name="log-out-outline" size={22} color="#FFF" />
        </TouchableOpacity>
    );
}
