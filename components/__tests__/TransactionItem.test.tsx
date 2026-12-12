import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Transaction } from "../../types/models";
import { TransactionItem } from "../TransactionItem";

const expense: Transaction = {
    id: 7,
    user_id: "user_1",
    title: "Groceries",
    amount: "-42.1",
    type: "expense",
    category: "food",
    created_at: "2025-05-20T10:00:00.000Z",
};

describe("TransactionItem", () => {
    it("renders title, category, signed amount and date", () => {
        render(<TransactionItem item={expense} onDelete={jest.fn()} />);

        expect(screen.getByText("Groceries")).toBeOnTheScreen();
        expect(screen.getByText("Food & Drinks")).toBeOnTheScreen();
        expect(screen.getByText("-$42.10")).toBeOnTheScreen();
        expect(screen.getByText("May 20, 2025")).toBeOnTheScreen();
    });

    it("shows income with a plus sign", () => {
        render(<TransactionItem item={{ ...expense, amount: 500, type: "income" }} onDelete={jest.fn()} />);
        expect(screen.getByText("+$500.00")).toBeOnTheScreen();
    });

    it("calls onDelete with the transaction id", () => {
        const onDelete = jest.fn();
        render(<TransactionItem item={expense} onDelete={onDelete} />);

        fireEvent.press(screen.getByLabelText("Delete Groceries"));
        expect(onDelete).toHaveBeenCalledWith(7);
    });
});
