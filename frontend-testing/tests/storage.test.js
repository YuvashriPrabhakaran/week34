/**
 * @file storage.test.js
 * @description Unit tests for the Storage layer, featuring manual LocalStorage Mocking.
 */

import { saveToLocalStorage, loadFromLocalStorage, removeFromLocalStorage } from '../src/storage.js';

describe('Storage Layer - Unit Tests (Mocking LocalStorage)', () => {
  
  // Create an in-memory mock store that will mirror browser storage behavior
  let localStoreMock = {};

  beforeAll(() => {
    // Override window.localStorage with a spyable Jest mock object
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn((key) => {
          return localStoreMock[key] === undefined ? null : localStoreMock[key];
        }),
        setItem: jest.fn((key, value) => {
          localStoreMock[key] = String(value);
        }),
        removeItem: jest.fn((key) => {
          delete localStoreMock[key];
        }),
        clear: jest.fn(() => {
          localStoreMock = {};
        })
      },
      writable: true,
      configurable: true
    });
  });

  beforeEach(() => {
    // Reset our mock store and spy calls before each test to prevent test cross-contamination
    localStoreMock = {};
    jest.clearAllMocks();
  });

  // --- 1. SAVE TO LOCAL STORAGE TESTS ---
  describe('saveToLocalStorage()', () => {
    test('should serialize and save arrays or objects to localStorage successfully', () => {
      const mockTasks = [{ id: '1', title: 'Task A' }, { id: '2', title: 'Task B' }];
      
      const success = saveToLocalStorage('test-key', mockTasks);
      
      expect(success).toBe(true);
      expect(window.localStorage.setItem).toHaveBeenCalledWith('test-key', JSON.stringify(mockTasks));
      expect(localStoreMock['test-key']).toBe(JSON.stringify(mockTasks));
    });

    test('should save primitive strings or numbers successfully', () => {
      const success1 = saveToLocalStorage('username', 'Alice');
      const success2 = saveToLocalStorage('score', 150);

      expect(success1).toBe(true);
      expect(success2).toBe(true);
      expect(localStoreMock['username']).toBe(JSON.stringify('Alice'));
      expect(localStoreMock['score']).toBe('150'); // stringified JSON
    });

    test('should log error and return false if key is missing or invalid', () => {
      // Spy on console.error so we do not clutter the test runner output
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      const success = saveToLocalStorage('', 'some-value');
      
      expect(success).toBe(false);
      expect(errorSpy).toHaveBeenCalled();
      expect(window.localStorage.setItem).not.toHaveBeenCalled();
      
      errorSpy.mockRestore(); // Restore original console.error behavior
    });

    test('should return false if localStorage.setItem throws an error (e.g. storage full / QuotaExceededError)', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      // Force setItem to throw an error for this test
      window.localStorage.setItem.mockImplementationOnce(() => {
        throw new Error('QuotaExceededError: LocalStorage is full!');
      });

      const success = saveToLocalStorage('overfill-key', 'enormous-payload');

      expect(success).toBe(false);
      expect(errorSpy).toHaveBeenCalled();
      
      errorSpy.mockRestore();
    });
  });

  // --- 2. LOAD FROM LOCAL STORAGE TESTS ---
  describe('loadFromLocalStorage()', () => {
    test('should load and successfully parse stored JSON objects', () => {
      const mockData = { name: 'Task Manager', version: '1.0' };
      localStoreMock['app-config'] = JSON.stringify(mockData);

      const loaded = loadFromLocalStorage('app-config');

      expect(loaded).toEqual(mockData);
      expect(window.localStorage.getItem).toHaveBeenCalledWith('app-config');
    });

    test('should return fallback value if key does not exist in storage', () => {
      const fallback = [{ id: 'default' }];
      const loaded = loadFromLocalStorage('non-existent-key', fallback);

      expect(loaded).toBe(fallback);
    });

    test('should return null as default fallback if key is missing and no fallback is specified', () => {
      const loaded = loadFromLocalStorage('non-existent-key');
      expect(loaded).toBeNull();
    });

    test('should return fallback value if key is invalid/empty', () => {
      const loaded = loadFromLocalStorage('');
      expect(loaded).toBeNull();
    });

    test('should return fallback value and log error if stored string is corrupted and cannot be parsed', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      localStoreMock['corrupt-key'] = '{ invalid-json: [ '; // corrupt data string
      
      const fallback = { safe: true };
      const loaded = loadFromLocalStorage('corrupt-key', fallback);

      expect(loaded).toEqual(fallback);
      expect(errorSpy).toHaveBeenCalled();
      
      errorSpy.mockRestore();
    });
  });

  // --- 3. REMOVE FROM LOCAL STORAGE TESTS ---
  describe('removeFromLocalStorage()', () => {
    test('should delete an existing item and return true', () => {
      localStoreMock['temp-key'] = 'some-temp-value';
      
      const success = removeFromLocalStorage('temp-key');
      
      expect(success).toBe(true);
      expect(window.localStorage.removeItem).toHaveBeenCalledWith('temp-key');
      expect(localStoreMock['temp-key']).toBeUndefined();
    });

    test('should return false if key is invalid or empty', () => {
      const success = removeFromLocalStorage('');
      expect(success).toBe(false);
    });

    test('should return false and log error if removeItem throws an exception', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      window.localStorage.removeItem.mockImplementationOnce(() => {
        throw new Error('Security Error');
      });

      const success = removeFromLocalStorage('any-key');
      expect(success).toBe(false);
      expect(errorSpy).toHaveBeenCalled();
      
      errorSpy.mockRestore();
    });
  });
});
