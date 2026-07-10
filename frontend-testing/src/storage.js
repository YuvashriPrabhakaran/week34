/**
 * @file storage.js
 * @description LocalStorage wrapper utility with safety fallback and parsing error handling.
 */

/**
 * Safely saves data to the browser's LocalStorage.
 * Handles serialization errors or browser restrictions (e.g., full storage).
 * 
 * @param {string} key - The key under which the data should be stored.
 * @param {any} data - The raw data (array, object, primitive) to be stored.
 * @returns {boolean} True if successfully stored, false otherwise.
 */
export function saveToLocalStorage(key, data) {
  if (!key) {
    console.error('Storage Error: Save failed. Key is required.');
    return false;
  }
  
  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(key, serializedData);
    return true;
  } catch (error) {
    console.error(`Storage Error: Failed to save to LocalStorage for key "${key}":`, error);
    return false;
  }
}

/**
 * Safely loads data from the browser's LocalStorage and parses it.
 * Falls back to default if keys are missing or parsing fails.
 * 
 * @param {string} key - The key from which the data should be retrieved.
 * @param {any} [fallbackValue=null] - Default value to return if nothing is found or parsing fails.
 * @returns {any} The parsed data from LocalStorage, or the fallbackValue.
 */
export function loadFromLocalStorage(key, fallbackValue = null) {
  if (!key) {
    return fallbackValue;
  }

  try {
    const serializedData = localStorage.getItem(key);
    if (serializedData === null) {
      return fallbackValue;
    }
    return JSON.parse(serializedData);
  } catch (error) {
    console.error(`Storage Error: Failed to load/parse LocalStorage for key "${key}":`, error);
    return fallbackValue;
  }
}

/**
 * Clears a specific key from LocalStorage.
 * @param {string} key - The key to remove.
 * @returns {boolean} True if successful.
 */
export function removeFromLocalStorage(key) {
  if (!key) return false;
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Storage Error: Failed to remove key "${key}":`, error);
    return false;
  }
}
