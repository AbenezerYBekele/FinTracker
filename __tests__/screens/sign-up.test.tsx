import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import SignUpScreen from "../../app/(auth)/sign-up";

const mockRouter = { replace: jest.fn() };
const mockSignUp = {
    create: jest.fn(),
    prepareEmailAddressVerification: jest.fn(),
    attemptEmailAddressVerification: jest.fn(),
};
const mockSetActive = jest.fn();

jest.mock("expo-router", () => ({ useRouter: () => mockRouter }));
jest.mock("@clerk/clerk-expo", () => ({
    useSignUp: () => ({ isLoaded: true, signUp: mockSignUp, setActive: mockSetActive }),
}));

beforeEach(() => jest.clearAllMocks());

function fillForm(email = "ada@example.com", password = "correct-horse", confirm = password) {
    fireEvent.changeText(screen.getByLabelText("Email Address"), email);
    fireEvent.changeText(screen.getByLabelText("Password"), password);
    fireEvent.changeText(screen.getByLabelText("Confirm Password"), confirm);
    fireEvent.press(screen.getByRole("button", { name: "Create Account" }));
}

describe("SignUpScreen", () => {
    it("validates the form before calling Clerk", () => {
        render(<SignUpScreen />);
        fillForm("not-an-email", "short", "different");

        expect(screen.getByText("Email is invalid")).toBeOnTheScreen();
        expect(screen.getByText("Password must be at least 8 characters")).toBeOnTheScreen();
        expect(screen.getByText("Passwords do not match")).toBeOnTheScreen();
        expect(mockSignUp.create).not.toHaveBeenCalled();
    });

    it("asks for the emailed code, then signs the user in", async () => {
        mockSignUp.create.mockResolvedValue({ status: "missing_requirements" });
        mockSignUp.attemptEmailAddressVerification.mockResolvedValue({ status: "complete", createdSessionId: "sess_1" });
        render(<SignUpScreen />);

        fillForm();
        await screen.findByText("Verify your email");
        expect(mockSignUp.prepareEmailAddressVerification).toHaveBeenCalledWith({ strategy: "email_code" });

        fireEvent.changeText(screen.getByLabelText("Verification code"), "123456");
        fireEvent.press(screen.getByText("Verify"));

        await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/"));
        expect(mockSignUp.attemptEmailAddressVerification).toHaveBeenCalledWith({ code: "123456" });
        expect(mockSetActive).toHaveBeenCalledWith({ session: "sess_1" });
    });

    it("shows Clerk's error message", async () => {
        mockSignUp.create.mockRejectedValue({ errors: [{ longMessage: "That email address is taken." }] });
        render(<SignUpScreen />);

        fillForm();

        expect(await screen.findByText("That email address is taken.")).toBeOnTheScreen();
    });
});
