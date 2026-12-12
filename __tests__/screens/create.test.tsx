import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import * as service from "../../services/transactions";
import CreateTransactionScreen from "../../app/(app)/create";

const mockRouter = { back: jest.fn(), dismissAll: jest.fn(), replace: jest.fn(), canDismiss: jest.fn(() => true) };
let mockParams: Record<string, string> = {};

jest.mock("expo-router", () => ({
    useRouter: () => mockRouter,
    useLocalSearchParams: () => mockParams,
}));
jest.mock("@clerk/clerk-expo", () => ({
    useUser: () => ({ user: { id: "user_1" } }),
    useAuth: () => ({ getToken: jest.fn().mockResolvedValue("token") }),
}));
jest.mock("../../services/transactions", () => ({ createTransaction: jest.fn() }));

const createTransaction = jest.mocked(service.createTransaction);

beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
});

describe("CreateTransactionScreen", () => {
    it("blocks saving an incomplete transaction", () => {
        render(<CreateTransactionScreen />);
        fireEvent.press(screen.getByText("Save"));

        expect(Alert.alert).toHaveBeenCalledWith("Check your transaction", "Please enter a transaction title");
        expect(createTransaction).not.toHaveBeenCalled();
    });

    it("saves an expense as a negative amount and returns home", async () => {
        createTransaction.mockResolvedValue({} as never);
        render(<CreateTransactionScreen />);

        fireEvent.changeText(screen.getByLabelText("Title"), "  Lunch ");
        fireEvent.changeText(screen.getByLabelText("Amount"), "12.5");
        fireEvent.press(screen.getByText("Food & Drinks"));
        fireEvent.press(screen.getByText("Save"));

        await waitFor(() => expect(mockRouter.dismissAll).toHaveBeenCalled());
        expect(createTransaction).toHaveBeenCalledWith(
            { user_id: "user_1", title: "Lunch", amount: -12.5, category: "food", type: "expense" },
            expect.any(Function)
        );
    });

    it("pre-fills scanned receipt values for review", () => {
        mockParams = { source: "receipt", title: "Payroll", amount: "1500", type: "income", category: "income" };
        render(<CreateTransactionScreen />);

        expect(screen.getByText("Review Receipt")).toBeOnTheScreen();
        expect(screen.getByLabelText("Title").props.value).toBe("Payroll");
        expect(screen.getByLabelText("Amount").props.value).toBe("1500");
        expect(createTransaction).not.toHaveBeenCalled();
    });

    it("shows the server error when saving fails", async () => {
        createTransaction.mockRejectedValue(new Error("Server unavailable"));
        mockParams = { title: "Rent", amount: "900", type: "expense", category: "bills" };
        render(<CreateTransactionScreen />);

        fireEvent.press(screen.getByText("Save"));

        await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith("Could not save", "Server unavailable"));
        expect(mockRouter.dismissAll).not.toHaveBeenCalled();
    });
});
