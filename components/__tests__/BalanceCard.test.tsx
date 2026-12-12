import { render, screen } from "@testing-library/react-native";
import { BalanceCard } from "../BalanceCard";

describe("BalanceCard", () => {
    it("shows formatted balance, income and expenses", () => {
        render(<BalanceCard summary={{ balance: 1234.5, income: 2000, expenses: 765.5 }} />);

        expect(screen.getByTestId("balance-total")).toHaveTextContent("$1,234.50");
        expect(screen.getByTestId("balance-income")).toHaveTextContent("+$2,000.00");
        expect(screen.getByTestId("balance-expenses")).toHaveTextContent("-$765.50");
    });

    it("never renders NaN when values are missing", () => {
        render(<BalanceCard summary={{}} />);
        expect(screen.queryByText(/NaN/)).toBeNull();
    });
});
