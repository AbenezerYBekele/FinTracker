import { useSignUp } from "@clerk/clerk-expo";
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

const MIN_PASSWORD_LENGTH = 8;

type SignUpErrors = Partial<Record<"email" | "password" | "confirmPassword" | "code" | "form", string>>;

interface SignUpFields {
    emailAddress: string;
    password: string;
    confirmPassword: string;
}

function validate({ emailAddress, password, confirmPassword }: SignUpFields): SignUpErrors {
    const errors: SignUpErrors = {};
    if (!emailAddress) errors.email = "Email is required";
    else if (!isValidEmail(emailAddress)) errors.email = "Email is invalid";

    if (!password) errors.password = "Password is required";
    else if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }

    if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match";
    return errors;
}

export default function SignUpScreen() {
    const { isLoaded, signUp, setActive } = useSignUp();
    const router = useRouter();

    const [emailAddress, setEmailAddress] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<SignUpErrors>({});
    const [loading, setLoading] = useState(false);

    // Clerk emails a one-time code; we collect it on a second step.
    const [pendingVerification, setPendingVerification] = useState(false);
    const [code, setCode] = useState("");

    const finish = async (result: { createdSessionId: string | null }) => {
        await setActive?.({ session: result.createdSessionId });
        router.replace("/");
    };

    const onSignUpPress = async () => {
        if (!isLoaded) return;
        const nextErrors = validate({ emailAddress: emailAddress.trim(), password, confirmPassword });
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setLoading(true);
        try {
            const result = await signUp.create({ emailAddress: emailAddress.trim(), password });
            if (result.status === "complete") {
                await finish(result);
                return;
            }
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            setPendingVerification(true);
        } catch (err) {
            setErrors({ form: errorMessage(err) });
        } finally {
            setLoading(false);
        }
    };

    const onVerifyPress = async () => {
        if (!isLoaded) return;
        if (!code.trim()) {
            setErrors({ code: "Enter the code we emailed you" });
            return;
        }

        setLoading(true);
        try {
            const result = await signUp.attemptEmailAddressVerification({ code: code.trim() });
            if (result.status === "complete") {
                await finish(result);
            } else {
                setErrors({ code: "Verification isn't complete yet. Please try again." });
            }
        } catch (err) {
            setErrors({ code: errorMessage(err) });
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
                {pendingVerification ? (
                    <>
                        <View style={styles.header}>
                            <Text style={styles.title}>Verify your email</Text>
                            <Text style={styles.subtitle}>We sent a code to {emailAddress.trim()}</Text>
                        </View>
                        <AuthInput
                            icon="key-outline"
                            placeholder="Verification code"
                            value={code}
                            onChangeText={setCode}
                            keyboardType="number-pad"
                            autoComplete="one-time-code"
                            textContentType="oneTimeCode"
                            error={errors.code}
                        />
                        <AuthButton label="Verify" loading={loading} onPress={onVerifyPress} />
                    </>
                ) : (
                    <>
                        <View style={styles.header}>
                            <Text style={styles.title}>Create Account</Text>
                            <Text style={styles.subtitle}>Let&apos;s get you started</Text>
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
                            error={errors.email}
                        />
                        <AuthInput
                            icon="lock-closed-outline"
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            secure
                            autoComplete="new-password"
                            textContentType="newPassword"
                            error={errors.password}
                        />
                        <AuthInput
                            icon="shield-checkmark-outline"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secure
                            autoComplete="new-password"
                            textContentType="newPassword"
                            error={errors.confirmPassword || errors.form}
                        />
                        <AuthButton label="Create Account" loading={loading} onPress={onSignUpPress} />
                    </>
                )}

                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>Already have an account?</Text>
                    <TouchableOpacity onPress={() => router.replace("/sign-in")} accessibilityRole="link">
                        <Text style={styles.linkText}>Sign In</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAwareScrollView>
    );
}
