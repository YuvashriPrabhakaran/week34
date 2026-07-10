module.exports = {
  // Use jsdom to simulate browser environments (needed for localStorage, window, DOM testing)
  testEnvironment: 'jest-environment-jsdom',

  // Indicates whether each individual test should be reported during the run
  verbose: true,

  // Automatically clear mock calls, instances, contexts and results before every test
  clearMocks: true,

  // Enable code coverage collection
  collectCoverage: true,

  // The directory where Jest should output its coverage files
  coverageDirectory: 'coverage',

  // An array of regexp pattern strings that are matched against all source file paths before executing the test
  testPathIgnorePatterns: [
    '/node_modules/'
  ],

  // An array of file extensions your modules use
  moduleFileExtensions: ['js', 'json', 'jsx', 'node'],

  // A list of reporter names that Jest uses when writing coverage reports
  coverageReporters: [
    'json-summary', // Crucial for parsing coverage data in the interactive dashboard
    'text',         // Outputs clean summary directly to CLI terminal
    'lcov'          // Generates HTML browser visual report inside coverage/lcov-report/index.html
  ],

  // Files to collect coverage statistics from
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/app.js' // We bypass app.js as it deals directly with DOM event listeners and browser scroll bindings
  ],

  // Set code quality and test coverage thresholds
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85
    }
  }
};
