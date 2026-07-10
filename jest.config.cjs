module.exports = {
  // Use jsdom to simulate browser environments
  testEnvironment: 'jest-environment-jsdom',

  // Indicates whether each individual test should be reported during the run
  verbose: true,

  // Automatically clear mock calls, instances, contexts and results before every test
  clearMocks: true,

  // Enable code coverage collection
  collectCoverage: true,

  // The directory where Jest should output its coverage files
  coverageDirectory: 'coverage',

  // Path resolution relative to workspace root
  testMatch: [
    '**/frontend-testing/tests/**/*.test.js'
  ],

  testPathIgnorePatterns: [
    '/node_modules/'
  ],

  moduleFileExtensions: ['js', 'json', 'jsx', 'node'],

  // Capture json-summary, text and lcov reporters
  coverageReporters: [
    'json-summary',
    'text',
    'lcov'
  ],

  // Collect coverage from subproject files only, excluding orchestration file
  collectCoverageFrom: [
    'frontend-testing/src/**/*.js',
    '!frontend-testing/src/app.js'
  ],

  // Configure thresholds
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 80,
      functions: 85,
      lines: 85
    }
  }
};
