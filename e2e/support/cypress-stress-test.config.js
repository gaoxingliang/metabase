const { defineConfig } = require("cypress");
const installLogsPrinter = require("cypress-terminal-report/src/installLogsPrinter");

const { defaultConfig, embeddingSdkComponentTestConfig } = require("./config");

const stressTestConfig = {
  ...defaultConfig,
  retries: 0,
  setupNodeEvents(on, config) {
    // Call the original setupNodeEvents
    defaultConfig.setupNodeEvents(on, config);

    // Add console log printing for stress tests
    installLogsPrinter(on, {
      printLogsToConsole: "always",
    });

    return config;
  },
};

const stressTestComponentConfig = {
  ...embeddingSdkComponentTestConfig,
  retries: 0,
  setupNodeEvents(on, config) {
    // Call the original setupNodeEvents
    embeddingSdkComponentTestConfig.setupNodeEvents(on, config);

    // Add console log printing for stress tests
    installLogsPrinter(on, {
      printLogsToConsole: "always",
    });

    return config;
  },
};

module.exports = defineConfig({
  e2e: stressTestConfig,
  component: stressTestComponentConfig,
});
