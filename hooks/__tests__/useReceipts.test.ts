import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useReceipts } from "../useReceipts";

jest.mock("expo-file-system", () => ({
    documentDirectory: "file:///docs/",
    getInfoAsync: jest.fn().mockResolvedValue({ exists: true }),
    makeDirectoryAsync: jest.fn(),
    copyAsync: jest.fn(),
    deleteAsync: jest.fn(),
    readAsStringAsync: jest.fn(),
    EncodingType: { Base64: "base64" },
}));
jest.mock("expo-image-picker", () => ({
    requestCameraPermissionsAsync: jest.fn(),
    launchCameraAsync: jest.fn(),
}));

const picker = jest.mocked(ImagePicker);
const fs = jest.mocked(FileSystem);

beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true } as never);
});

/** Renders the hook and lets its initial AsyncStorage load finish. */
async function renderReceipts() {
    const rendered = renderHook(() => useReceipts());
    await act(async () => {});
    return rendered;
}

describe("useReceipts", () => {
    it("copies a captured photo into app storage and remembers it", async () => {
        picker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///tmp/cam.jpg" }] } as never);
        const { result } = await renderReceipts();

        let saved = false;
        await act(async () => {
            saved = await result.current.captureReceipt();
        });

        expect(saved).toBe(true);
        expect(fs.copyAsync).toHaveBeenCalledWith({
            from: "file:///tmp/cam.jpg",
            to: expect.stringMatching(/^file:\/\/\/docs\/receipts\/.+\.jpg$/),
        });
        expect(result.current.receipts).toHaveLength(1);
        const stored = JSON.parse((await AsyncStorage.getItem("receipts:v2")) ?? "[]");
        expect(stored[0].uri).toBe(result.current.receipts[0].uri);
    });

    it("does nothing when the user cancels the camera", async () => {
        picker.launchCameraAsync.mockResolvedValue({ canceled: true, assets: null } as never);
        const { result } = await renderReceipts();

        await act(async () => {
            await expect(result.current.captureReceipt()).resolves.toBe(false);
        });
        expect(result.current.receipts).toHaveLength(0);
    });

    it("explains when camera permission is denied", async () => {
        picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false } as never);
        const { result } = await renderReceipts();

        await expect(result.current.captureReceipt()).rejects.toThrow("Camera access is needed");
    });

    it("loads saved receipts and deletes the file when one is removed", async () => {
        const receipt = { id: "r1", uri: "file:///docs/receipts/r1.jpg", createdAt: "2025-01-01T00:00:00Z" };
        await AsyncStorage.setItem("receipts:v2", JSON.stringify([receipt]));
        const { result } = renderHook(() => useReceipts());
        await waitFor(() => expect(result.current.receipts).toEqual([receipt]));

        await act(() => result.current.removeReceipt("r1"));

        expect(fs.deleteAsync).toHaveBeenCalledWith(receipt.uri, { idempotent: true });
        expect(result.current.receipts).toEqual([]);
    });
});
