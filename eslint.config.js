// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ["dist/*", "coverage/*", ".expo/*"],
    },
    {
        files: ["**/__tests__/**", "jest.setup.tsx"],
        languageOptions: {
            globals: { jest: "readonly", describe: "readonly", it: "readonly", expect: "readonly", beforeEach: "readonly", afterEach: "readonly" },
        },
    },
]);
