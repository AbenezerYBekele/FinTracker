// Icon fonts load asynchronously and trigger act() warnings in tests;
// render icons as plain Text with their name instead.
jest.mock("@expo/vector-icons", () => {
    const { Text } = require("react-native");
    const Icon = ({ name }) => <Text>{name}</Text>;
    return { Ionicons: Icon };
});
