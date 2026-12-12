import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useEffect, useRef, useState } from "react";

export interface SavedReceipt {
    id: string;
    /** file:// URI in the app's document directory */
    uri: string;
    createdAt: string;
}

const STORAGE_KEY = "receipts:v2";
const LEGACY_STORAGE_KEY = "savedReceipts"; // v1 stored whole base64 images here
const RECEIPTS_DIR = `${FileSystem.documentDirectory}receipts/`;

async function ensureReceiptsDir() {
    const info = await FileSystem.getInfoAsync(RECEIPTS_DIR);
    if (!info.exists) await FileSystem.makeDirectoryAsync(RECEIPTS_DIR, { intermediates: true });
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Receipt photos saved on the device. Images are kept as files in the app's
 * document directory; AsyncStorage only holds a small index of
 * { id, uri, createdAt } so it never hits its size limit.
 */
export function useReceipts() {
    const [receipts, setReceipts] = useState<SavedReceipt[]>([]);
    const receiptsRef = useRef(receipts);

    const persist = useCallback(async (next: SavedReceipt[]) => {
        receiptsRef.current = next;
        setReceipts(next);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }, []);

    useEffect(() => {
        (async () => {
            try {
                await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
                const saved = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? "[]") as SavedReceipt[];
                receiptsRef.current = saved;
                setReceipts(saved);
            } catch {
                // A corrupt index should not crash the screen; start empty.
                receiptsRef.current = [];
                setReceipts([]);
            }
        })();
    }, []);

    /** Opens the camera. Returns false if the user cancelled or denied access. */
    const captureReceipt = useCallback(async (): Promise<boolean> => {
        const { granted } = await ImagePicker.requestCameraPermissionsAsync();
        if (!granted) {
            throw new Error("Camera access is needed to scan receipts. You can enable it in Settings.");
        }

        const result = await ImagePicker.launchCameraAsync({ quality: 0.5 });
        if (result.canceled || !result.assets?.[0]?.uri) return false;

        await ensureReceiptsDir();
        const id = newId();
        const uri = `${RECEIPTS_DIR}${id}.jpg`;
        await FileSystem.copyAsync({ from: result.assets[0].uri, to: uri });

        await persist([{ id, uri, createdAt: new Date().toISOString() }, ...receiptsRef.current]);
        return true;
    }, [persist]);

    const removeReceipt = useCallback(
        async (id: string) => {
            const receipt = receiptsRef.current.find((item) => item.id === id);
            if (receipt) await FileSystem.deleteAsync(receipt.uri, { idempotent: true });
            await persist(receiptsRef.current.filter((item) => item.id !== id));
        },
        [persist]
    );

    const clearReceipts = useCallback(async () => {
        await FileSystem.deleteAsync(RECEIPTS_DIR, { idempotent: true });
        await persist([]);
    }, [persist]);

    return { receipts, captureReceipt, removeReceipt, clearReceipts };
}

export function readReceiptAsBase64(uri: string): Promise<string> {
    return FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
}
