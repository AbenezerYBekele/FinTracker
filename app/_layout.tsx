import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { Slot } from "expo-router";
import { config } from "../lib/config";

if (!config.clerkPublishableKey) {
    throw new Error(
        "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Copy .env.example to .env.local and add your Clerk key."
    );
}

export default function RootLayout() {
    return (
        <ClerkProvider publishableKey={config.clerkPublishableKey} tokenCache={tokenCache}>
            <Slot />
        </ClerkProvider>
    );
}
