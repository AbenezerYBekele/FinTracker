// Icon fonts load asynchronously and trigger act() warnings in tests;
// render icons as plain Text with their name instead.
jest.mock("@expo/vector-icons", () => {
    // jest.mock factories cannot use imports from the module scope.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Text } = require("react-native");
    const Icon = ({ name }: { name: string }) => <Text>{name}</Text>;
    return { Ionicons: Icon };
});

// In-memory AsyncStorage (the native module does not exist under Jest).
jest.mock("@react-native-async-storage/async-storage", () =>
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);
