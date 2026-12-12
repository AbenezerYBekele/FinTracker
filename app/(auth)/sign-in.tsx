import { useSignIn } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { AuthButton } from "../../components/AuthButton";
import { AuthInput } from "../../components/AuthInput";
import { COLORS } from "../../constants/colors";
import { errorMessage } from "../../lib/errors";
import { isValidEmail } from "../../lib/validation";
import { styles } from "../../styles/auth.styles";

export default function SignInScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const router = useRouter();

    const [emailAddress, setEmailAddress] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const onSignInPress = async () => {
        if (!isLoaded) return;
        if (!isValidEmail(emailAddress.trim()) || !password) {
            setError("Enter your email address and password.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            const attempt = await signIn.create({ identifier: emailAddress.trim(), password });

            if (attempt.status === "complete") {
                await setActive({ session: attempt.createdSessionId });
                router.replace("/");
            } else {
                // e.g. needs_second_factor when MFA is turned on in Clerk.
                setError("This account needs an extra verification step that the app doesn't support yet.");
            }
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAwareScrollView
            style={{ backgroundColor: COLORS.background }}
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Welcome Back!</Text>
                    <Text style={styles.subtitle}>Sign in to continue</Text>
                </View>

                <AuthInput
                    icon="mail-outline"
                    placeholder="Email Address"
                    value={emailAddress}
                    onChangeText={setEmailAddress}
                    autoCapitalize="none"
                    autoComplete="email"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                />
                <AuthInput
                    icon="lock-closed-outline"
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secure
                    autoComplete="current-password"
                    textContentType="password"
                    error={error}
                />

                <AuthButton label="Sign In" loading={loading} onPress={onSignInPress} />

                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>Don&apos;t have an account?</Text>
                    <TouchableOpacity onPress={() => router.push("/sign-up")} accessibilityRole="link">
                        <Text style={styles.linkText}>Sign Up</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAwareScrollView>
    );
}
