/**
 * @file utils.test.js
 * @description Unit tests for the utility functions (ID generation, Date formatting, Sorting).
 */

import { generateUniqueId, formatDate, sortTasks } from '../src/utils.js';

describe('Utility Functions - Unit Tests', () => {
  
  // --- 1. UNIQUE ID GENERATION TESTS ---
  describe('generateUniqueId()', () => {
    test('should return a string', () => {
      const id = generateUniqueId();
      expect(typeof id).toBe('string');
    });

    test('should start with the "task-" prefix', () => {
      const id = generateUniqueId();
      expect(id.startsWith('task-')).toBe(true);
    });

    test('should generate unique values on sequential calls', () => {
      const id1 = generateUniqueId();
      const id2 = generateUniqueId();
      const id3 = generateUniqueId();
      
      expect(id1).not.toBe(id2);
      expect(id2).not.toBe(id3);
      expect(id1).not.toBe(id3);
    });
  });

  // --- 2. DATE FORMATTING TESTS ---
  describe('formatDate()', () => {
    test('should format standard date correctly into YYYY-MM-DD HH:MM format', () => {
      // Create a deterministic date (Months are 0-indexed in JS, so 6 is July)
      const date = new Date(2026, 6, 10, 8, 30);
      const formatted = formatDate(date);
      expect(formatted).toBe('2026-07-10 08:30');
    });

    test('should handle single digit hours and minutes by padding them with zero', () => {
      const date = new Date(2026, 0, 5, 3, 4); // Jan 5th, 03:04 AM
      const formatted = formatDate(date);
      expect(formatted).toBe('2026-01-05 03:04');
    });

    test('should return an empty string if input date is null, undefined, or empty', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
      expect(formatDate('')).toBe('');
    });

    test('should return "Invalid Date" for unparseable dates', () => {
      expect(formatDate('not-a-date-string')).toBe('Invalid Date');
      expect(formatDate(NaN)).toBe('Invalid Date');
    });
  });

  // --- 3. TASK SORTING TESTS ---
  describe('sortTasks()', () => {
    // Shared mock tasks data for sorting tests
    let mockTasks;

    beforeEach(() => {
      mockTasks = [
        { id: '1', title: 'Write tests', priority: 'high', createdAt: '2026-07-10T10:00:00.000Z' },
        { id: '2', title: 'Plan UI', priority: 'low', createdAt: '2026-07-09T10:00:00.000Z' },
        { id: '3', title: 'Refactor code', priority: 'medium', createdAt: '2026-07-11T10:00:00.000Z' }
      ];
    });

    test('should return an empty array if tasks argument is invalid', () => {
      expect(sortTasks(null, 'title')).toEqual([]);
      expect(sortTasks(undefined, 'title')).toEqual([]);
      expect(sortTasks('not-an-array', 'title')).toEqual([]);
    });

    test('should sort tasks alphabetically by title in ascending order', () => {
      const sorted = sortTasks(mockTasks, 'title', 'asc');
      
      expect(sorted[0].title).toBe('Plan UI');     // 'P' comes first
      expect(sorted[1].title).toBe('Refactor code'); // 'R'
      expect(sorted[2].title).toBe('Write tests');   // 'W'
    });

    test('should sort tasks alphabetically by title in descending order', () => {
      const sorted = sortTasks(mockTasks, 'title', 'desc');
      
      expect(sorted[0].title).toBe('Write tests');
      expect(sorted[1].title).toBe('Refactor code');
      expect(sorted[2].title).toBe('Plan UI');
    });

    test('should sort tasks by creation date in ascending order (oldest first)', () => {
      const sorted = sortTasks(mockTasks, 'date', 'asc');
      
      expect(sorted[0].id).toBe('2'); // July 9
      expect(sorted[1].id).toBe('1'); // July 10
      expect(sorted[2].id).toBe('3'); // July 11
    });

    test('should sort tasks by creation date in descending order (newest first)', () => {
      const sorted = sortTasks(mockTasks, 'date', 'desc');
      
      expect(sorted[0].id).toBe('3'); // July 11
      expect(sorted[1].id).toBe('1'); // July 10
      expect(sorted[2].id).toBe('2'); // July 9
    });

    test('should sort tasks by priority in ascending order (low -> medium -> high)', () => {
      const sorted = sortTasks(mockTasks, 'priority', 'asc');
      
      expect(sorted[0].priority).toBe('low');
      expect(sorted[1].priority).toBe('medium');
      expect(sorted[2].priority).toBe('high');
    });

    test('should sort tasks by priority in descending order (high -> medium -> low)', () => {
      const sorted = sortTasks(mockTasks, 'priority', 'desc');
      
      expect(sorted[0].priority).toBe('high');
      expect(sorted[1].priority).toBe('medium');
      expect(sorted[2].priority).toBe('low');
    });

    test('should return a new array and not mutate the original array', () => {
      const originalCopy = [...mockTasks];
      const sorted = sortTasks(mockTasks, 'title', 'asc');
      
      // Sorted is changed, but mockTasks remains unaffected
      expect(sorted).not.toBe(mockTasks); 
      expect(mockTasks).toEqual(originalCopy);
    });

    test('should handle missing properties by falling back safely', () => {
      const brokenTasks = [
        { id: '1' }, // Missing everything
        { id: '2', title: 'A Task', priority: 'high', createdAt: '2026-07-10T10:00:00.000Z' }
      ];
      
      // Should not throw and still execute sort
      expect(() => sortTasks(brokenTasks, 'title', 'asc')).not.toThrow();
      expect(() => sortTasks(brokenTasks, 'date', 'asc')).not.toThrow();
      expect(() => sortTasks(brokenTasks, 'priority', 'asc')).not.toThrow();
    });
  });
});
