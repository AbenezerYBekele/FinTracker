import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View, type TextInputProps } from "react-native";
import type { IconName } from "../constants/categories";
import { COLORS } from "../constants/colors";
import { styles } from "../styles/auth.styles";

interface AuthInputProps extends TextInputProps {
    icon: IconName;
    error?: string;
    /** Hide the value and show a visibility toggle (passwords, codes). */
    secure?: boolean;
}

/** Text field for the auth screens: leading icon, optional show/hide toggle for secrets, inline error. */
export function AuthInput({ icon, error, secure = false, ...inputProps }: AuthInputProps) {
    const [isHidden, setIsHidden] = useState(secure);

    return (
        <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
                <Ionicons name={icon} size={22} color={COLORS.textLight} style={styles.inputIcon} />
                <TextInput
                    style={styles.input}
                    placeholderTextColor={COLORS.textLight}
                    secureTextEntry={isHidden}
                    accessibilityLabel={inputProps.placeholder}
                    {...inputProps}
                />
                {secure ? (
                    <TouchableOpacity
                        onPress={() => setIsHidden((hidden) => !hidden)}
                        style={styles.passwordVisibilityIcon}
                        accessibilityRole="button"
                        accessibilityLabel={isHidden ? "Show password" : "Hide password"}
                    >
                        <Ionicons
                            name={isHidden ? "eye-outline" : "eye-off-outline"}
                            size={22}
                            color={COLORS.textLight}
                        />
                    </TouchableOpacity>
                ) : null}
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
    );
}
