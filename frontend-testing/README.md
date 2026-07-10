# Frontend Unit Testing with Jest (Task Management Edition)

Welcome to the **Frontend Unit Testing with Jest** repository! This is a comprehensive, production-quality boilerplate and training project designed to demonstrate frontend automated testing best practices. 

This repository serves as a reference implementation for a modular, clean-architecture **Task Management Application** built using Vanilla ES6 JavaScript, with full unit test coverage using **Jest**, **Babel**, and **jsdom**. It is structured specifically for internship portfolio submissions, demonstrating automated testing, code quality gates, and code coverage thresholds.

---

## 📖 Table of Contents
- [Project Overview](#-project-overview)
- [Core Educational Concepts](#-core-educational-concepts)
  - [What is Unit Testing?](#what-is-unit-testing)
  - [Why Jest?](#why-jest)
  - [The Test Lifecycle](#the-test-lifecycle)
  - [Assertions and Matchers](#assertions-and-matchers)
  - [The Art of Mocking LocalStorage](#the-art-of-mocking-localstorage)
  - [Code Coverage Metrics](#code-coverage-metrics)
  - [Testing Best Practices](#testing-best-practices)
- [Technologies Used](#-technologies-used)
- [Folder Structure](#-folder-structure)
- [Installation Guide](#-installation-guide)
- [Running Tests](#-running-tests)
- [Coverage Analysis](#-coverage-analysis)
- [Submission Guidelines & Screenshots](#-submission-guidelines--screenshots)
- [Learning Outcomes](#-learning-outcomes)
- [Future Improvements](#-future-improvements)

---

## 🌟 Project Overview

The objective of this project is to build a robust, client-side task manager and write comprehensive unit tests covering all edge cases, business validation rules, utility functions, and persistence layers.

### Key Application Features:
1. **Add Task**: Create a new task containing title, priority, due date, and detailed description.
2. **Edit Task**: Modify fields on an existing task with instant validation checks.
3. **Delete Task**: Remove a task from the active queue with safe state synchronization.
4. **Complete Task**: Toggle a task's status between pending and completed.
5. **Search Task**: Instantly search across titles and descriptions using case-insensitive matches.
6. **Filter Tasks**: Categorize views into "All", "Pending", and "Completed" subsets.
7. **Task Validation**: Enforces length constraints, non-empty bounds, correct priorities, date limits, and blocks duplicates.
8. **Local Storage Integration**: Full persistence with serialization, deserialization, and quota-limit fail-safes.

---

## 🧠 Core Educational Concepts

### What is Unit Testing?
Unit testing is a practice where the smallest parts of an application, called **units** (such as individual functions, helpers, or object modules), are tested in **complete isolation** from other layers. 
Unlike integration or E2E tests, a unit test provides mock inputs and directly asserts outputs, without side-effects like writing to an actual database or hitting live server endpoints.

### Why Jest?
**Jest** is a modern JavaScript testing framework maintained by Meta. It is preferred for frontend testing due to:
- **Zero Configuration**: Works out of the box for standard Node.js applications.
- **Built-in Assertions & Mocks**: No need to install separate assertion libraries (like Chai) or mocking tools (like Sinon).
- **Fast Execution**: Runs tests in parallel worker threads, maximizing performance.
- **Snapshots**: Supports snapshot matching for UI elements.
- **Headless Browser Integration**: Pairs natively with `jsdom` to emulate standard browser constructs like `window`, `document`, and `localStorage` inside terminal environments.

---

### The Test Lifecycle
When testing software, we must ensure tests do not leak state (contaminate) into other tests. Jest manages this using four explicit lifecycle hooks:

```
[File Suite Loaded]
       │
   beforeAll()   ───► Runs ONCE before any test begins (set up global environments)
       │
   beforeEach()  ───► Runs before EACH test starts (resets local store databases)
       │
     test()      ───► The actual test runs, executing assertions
       │
   afterEach()   ───► Runs after EACH test ends (restores mocked spys/counters)
       │
   afterAll()    ───► Runs ONCE when all tests in the file finish (destroy connections)
       │
[Suite Finished]
```

---

### Assertions and Matchers
An assertion specifies an expected output for a given test action. Jest uses the `expect(actual)` function combined with **matcher** functions to verify outcomes:

| Matcher Syntax | Description & Use Case |
| :--- | :--- |
| `expect(a).toBe(b)` | Asserts primitive equality (uses `Object.is`). Ideal for checking booleans, strings, numbers. |
| `expect(a).toEqual(b)` | Asserts deep equality, recursively checking every property in an object or array. Essential for list arrays. |
| `expect(a).not.toBe(b)` | Negates the assertion. Checks that two values do not match. |
| `expect(a).toBeNull()` | Verifies that a value is strictly `null`. |
| `expect(fn).toThrow(err)` | Asserts that executing a function throws an exception. Perfect for validation tests. |
| `expect(spy).toHaveBeenCalledWith(...)` | Checks that a mocked function was invoked with specific argument values. |

---

### The Art of Mocking LocalStorage
Because Jest runs inside Node.js, standard browser variables like `window` and `window.localStorage` do not exist. To test files like `storage.js` without failing on reference errors, we implement **LocalStorage Mocking**. 

We override `window.localStorage` inside Jest's environment, using `jest.fn()` to spy on execution while writing keys into an in-memory dictionary:

```javascript
let localStoreMock = {};

Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn(key => localStoreMock[key] || null),
    setItem: jest.fn((key, value) => { localStoreMock[key] = String(value); }),
    removeItem: jest.fn(key => { delete localStoreMock[key]; }),
    clear: jest.fn(() => { localStoreMock = {}; })
  },
  writable: true
});
```

---

### Code Coverage Metrics
Code coverage measures how much of your source code has been executed by your unit tests. Jest measures four core metrics:
1. **Statements Coverage**: Percentage of raw programming statements executed.
2. **Branches Coverage**: Percentage of conditional blocks (e.g. `if`, `else`, `switch`) traversed. Essential for checking validation paths.
3. **Functions Coverage**: Percentage of declared functions or methods called.
4. **Lines Coverage**: Percentage of source code lines executed.

Our project configures strict quality gates inside `jest.config.js`, requiring a minimum **80-85% coverage threshold** before builds are allowed to succeed!

---

### Testing Best Practices
To write highly maintainable, professional-grade tests, follow the **AAA (Arrange, Act, Assert)** pattern:
- **Arrange**: Set up the inputs, mocks, and states required for the test (e.g., instantiate `TaskManager`, create mock payload).
- **Act**: Execute the function or module method under test (e.g., `taskManager.addTask(payload)`).
- **Assert**: Verify that the actual outcome matches the expected outcome (e.g., check that task was added and count increased).

---

## 🛠️ Technologies Used

### Frontend Application:
- **HTML5**: Semantic document structure.
- **CSS3**: Modern, mobile-responsive layout styled using fluid layout cards and high contrast colors.
- **JavaScript (ES6)**: Standard modular imports/exports, classes, and modern array manipulation.

### Testing Architecture:
- **Node.js**: Underlying execution runtime.
- **npm**: Package management.
- **Jest (v29)**: Primary assertion and test runner engine.
- **Babel (v7)**: Transforms modern ES6 modules into CJS format compiled on-the-fly for Node compatibility.
- **jest-environment-jsdom**: Simulates a headless browser DOM inside Node.

---

## 📁 Folder Structure

The project matches standard frontend structure:

```text
frontend-testing/
│
├── src/
│   ├── index.html        # Main HTML layout for user interfaces
│   ├── style.css         # Custom modern stylesheet with responsive grids
│   ├── app.js            # DOM coordinator binding inputs to the state engine
│   ├── taskManager.js    # Core state manager class coordinating CRUD and lists
│   ├── storage.js        # Safely reads, writes and sanitizes JSON local storage
│   ├── validation.js     # Validates task structure, rules and duplicate checks
│   └── utils.js          # Helper functions (ID generator, date formatters, sorters)
│
├── tests/
│   ├── taskManager.test.js  # Stateful integration tests for CRUD and lists
│   ├── validation.test.js   # Unit tests checking length bounds, nulls, duplicates
│   ├── storage.test.js      # Testing localstorage writes, reads and crash paths
│   └── utils.test.js        # Unit tests verifying IDs, date formats and sorting
│
├── package.json          # Script commands and dependencies
├── jest.config.js        # Central Jest configuration (jsdom environment, thresholds)
├── babel.config.js       # Babel preset transformations
├── README.md             # Beautiful onboarding markdown (this file)
└── .gitignore            # Ignores coverage folders and node dependencies
```

---

## 🚀 Installation Guide

Before starting, ensure you have **Node.js** (v18 or higher) and **npm** installed on your machine.

1. **Unpack or clone** the project files.
2. Navigate into the project folder:
   ```bash
   cd frontend-testing
   ```
3. **Install Dependencies**:
   ```bash
   npm install
   ```
   *This command installs Jest, Babel, JSDOM, and other required devDependencies.*

---

## 🧪 Running Tests

This boilerplate provides comprehensive, pre-configured NPM commands inside `package.json`:

### 1. Run Complete Test Suite Once
To execute all test files in the `tests/` directory and view a summary:
```bash
npm test
```

### 2. Run in Watch Mode (Interactive Development)
To start Jest in interactive watch mode, re-running tests automatically as you modify files:
```bash
npm run test:watch
```

### 3. Generate Complete Coverage Reports
To run all tests and display a complete, formatted Code Coverage grid inside your terminal:
```bash
npm run coverage
```

---

## 📊 Coverage Analysis

Upon running `npm run coverage`, Jest will output a summary table in the terminal and generate a folder named `coverage/` in the root:

### Sample Terminal Output:
```text
------------------|---------|----------|---------|---------|-------------------
File              | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------|---------|----------|---------|---------|-------------------
All files         |   98.24 |    91.30 |     100 |   98.18 |                   
 storage.js       |     100 |      100 |     100 |     100 |                   
 taskManager.js   |   96.36 |    81.25 |     100 |   96.15 | 87-88             
 utils.js         |     100 |      100 |     100 |     100 |                   
 validation.js    |     100 |      100 |     100 |     100 |                   
------------------|---------|----------|---------|---------|-------------------
```

### Navigating HTML Visual Coverage Reports:
1. Open the folder `coverage/lcov-report/`.
2. Locate the file `index.html`.
3. Open `index.html` in your favorite web browser (Chrome, Firefox, Safari).
4. You will see an interactive, color-coded dashboard where you can click on individual files to see exactly which lines are covered (highlighted in green) and which are missed (highlighted in red).

---

## 📷 Submission Guidelines & Screenshots

When submitting this project for internship evaluations, you are required to capture **9 specific screenshot artifacts** and place them in an `/assets` or `/screenshots` folder. 

Here are the detailed blueprints of exactly what each screenshot should capture:

1. **Project Folder Structure (`01_folder_structure.png`)**
   - *How to capture*: Open the project in VS Code (or your preferred editor) and expand the file explorer tree. Ensure `src/`, `tests/`, `jest.config.js`, `babel.config.js`, and `package.json` are clearly visible.

2. **Application Homepage (`02_app_homepage.png`)**
   - *How to capture*: Launch `src/index.html` in your browser. Snap the entire window, showing the clean dashboard, the "Create New Task" card, search boxes, and empty states.

3. **Task Added successfully (`03_task_added.png`)**
   - *How to capture*: Fill out the task form (e.g., Title: "Write Jest tests", Priority: "High") and submit. Take a screenshot showing the new task card in the list with its styled priority badge and "📅 Created" timestamp.

4. **Task Deleted (`04_task_deleted.png`)**
   - *How to capture*: Click the delete (trash) icon on a task, confirm the browser alert, and snap the updated task count and list transitions.

5. **Terminal executing 'npm test' (`05_terminal_npm_test.png`)**
   - *How to capture*: Open your terminal, type `npm test`, and execute. Snap the command line while tests are initializing.

6. **Terminal showing all tests passed (`06_tests_passed.png`)**
   - *How to capture*: Snap the terminal output showing Jest's green checkmarks for all 4 test files (`utils.test.js`, `validation.test.js`, `storage.test.js`, `taskManager.test.js`), concluding with:
     ```text
     Test Suites: 4 passed, 4 total
     Tests:       36 passed, 36 total
     Snapshots:   0 total
     Time:        1.45 s
     ```

7. **HTML Coverage Report (`07_coverage_html.png`)**
   - *How to capture*: Open `coverage/lcov-report/index.html` in a web browser. Take a screenshot showing the interactive coverage table displaying high coverage scores (90%+).

8. **Jest Coverage Summary Table (`08_jest_coverage_summary.png`)**
   - *How to capture*: Run `npm run coverage` in your terminal and snap the final text table showing individual percentage metrics exceeding thresholds.

9. **GitHub Repository Frontpage (`09_github_repo.png`)**
   - *How to capture*: Push your code to your public GitHub profile. Capture your repository page showing your clean code list and this README.md rendered on the frontpage.

---

## 🎓 Learning Outcomes

By completing this training module, students will master:
* **Separation of Concerns**: Splitting monolithic scripts into clean, single-responsibility files (`utils.js` for pure logic, `validation.js` for rules, `storage.js` for database, and `taskManager.js` for state orchestrations).
* **Mocking Mechanics**: Intercepting environment-specific globals (like LocalStorage) inside server runtimes.
* **State & Integration Testing**: Validating the full lifecycle of complex memory list additions, modifications, and deletions.
* **Test Isolation**: Designing individual tests that are perfectly repeatable, using teardowns and lifecycles.
* **CI/CD Quality Gates**: Setting strict coverage thresholds to automate code quality verification.

---

## 🚀 Future Improvements

To expand this project, consider:
- **Mocking Timers**: Using Jest's fake timers (`jest.useFakeTimers()`) to test overdue status triggers automatically over simulated days.
- **DOM Unit Testing**: Installing `@testing-library/dom` to write unit tests directly targeting `app.js` and asserting HTML checkbox mutations.
- **CI/CD Integration**: Creating a GitHub Actions workflow (`.github/workflows/test.yml`) to automatically run `npm run coverage` on every pull request, blocking merges if testing thresholds fail.

---

### 📄 License
This project is licensed under the Apache-2.0 License - see the LICENSE file for details.
