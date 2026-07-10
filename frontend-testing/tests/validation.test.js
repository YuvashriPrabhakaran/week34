/**
 * @file validation.test.js
 * @description Unit tests for validating tasks before submission.
 */

import { validateTask } from '../src/validation.js';

describe('Validation Logic - Unit Tests', () => {
  let existingTasks;

  beforeEach(() => {
    // Standard setup: some pre-existing tasks to test duplicates
    existingTasks = [
      { id: 'task-1', title: 'Buy milk', priority: 'medium' },
      { id: 'task-2', title: 'Write tests for app', priority: 'high' },
      { id: 'task-3', title: 'Fix bug with filters', priority: 'low' }
    ];
  });

  // --- 1. CORE API SANITY CHECKS ---
  test('should fail validation with specific error if task object is completely null or undefined', () => {
    const result1 = validateTask(null);
    expect(result1.isValid).toBe(false);
    expect(result1.errors).toHaveProperty('general');
    expect(result1.errors.general).toContain('required');

    const result2 = validateTask(undefined);
    expect(result2.isValid).toBe(false);
    expect(result2.errors.general).toBeDefined();
  });

  // --- 2. TITLE PRESENCE AND WHITESPACE VALIDATION ---
  describe('Task Title Presence', () => {
    test('should fail if title is missing, null, or empty string', () => {
      const task = { title: '' };
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveProperty('title');
      expect(result.errors.title).toContain('required');
    });

    test('should fail if title contains only spaces or tabs', () => {
      const task = { title: '     ' };
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBeDefined();
    });
  });

  // --- 3. CHARACTER COUNT AND BOUNDS VALIDATION ---
  describe('Task Title Length Constraints', () => {
    test('should fail if title is too short (under 3 characters)', () => {
      const task = { title: 'Do' }; // Length 2
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toContain('at least 3 characters');
    });

    test('should fail if title is too long (over 50 characters)', () => {
      const longTitle = 'a'.repeat(51);
      const task = { title: longTitle };
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toContain('50 characters or fewer');
    });

    test('should pass if title length is exactly on the boundaries (3 and 50 characters)', () => {
      const minTask = { title: 'abc', priority: 'low' };
      const maxTask = { title: 'b'.repeat(50), priority: 'low' };
      
      expect(validateTask(minTask).isValid).toBe(true);
      expect(validateTask(maxTask).isValid).toBe(true);
    });
  });

  // --- 4. DUPLICATE CHECK VALIDATION ---
  describe('Duplicate Title Prevention', () => {
    test('should fail validation if a task with the exact same title exists (case-insensitive)', () => {
      const newTask = { title: 'Buy MILK', priority: 'low' }; // 'Buy milk' is in database
      const result = validateTask(newTask, existingTasks);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toContain('already exists');
    });

    test('should ignore whitespaces when checking for duplicates', () => {
      const newTask = { title: '  Buy milk   ', priority: 'medium' };
      const result = validateTask(newTask, existingTasks);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBeDefined();
    });

    test('should NOT fail duplicate check if we are EDITING the current task and checking against ourselves', () => {
      // Editing 'Buy milk' (task-1) and keeping its title as 'Buy milk'
      const editingTask = { id: 'task-1', title: 'Buy milk', priority: 'medium' };
      const result = validateTask(editingTask, existingTasks);
      
      expect(result.isValid).toBe(true); // Should pass because it matches task-1 (itself)
    });

    test('should fail duplicate check if editing a task and changing its title to match ANOTHER task', () => {
      // Editing 'Buy milk' (task-1) but setting title to 'Write tests for app' (which belongs to task-2)
      const editingTask = { id: 'task-1', title: 'Write tests for app', priority: 'medium' };
      const result = validateTask(editingTask, existingTasks);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toContain('already exists');
    });
  });

  // --- 5. PRIORITY RANGE VALIDATION ---
  describe('Task Priority Constraints', () => {
    test('should fail if priority is set to an unallowed value', () => {
      const task = { title: 'Valid Title', priority: 'critical' }; // Allowed: low, medium, high
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.priority).toContain('Priority must be');
    });

    test('should pass if priority is missing (since it defaults to medium at instantiation level)', () => {
      const task = { title: 'Valid Title' }; // No priority
      const result = validateTask(task);
      
      expect(result.isValid).toBe(true);
    });
  });

  // --- 6. DUE DATE RANGE VALIDATION ---
  describe('Task Due Date Constraints', () => {
    test('should fail if due date is invalid format', () => {
      const task = { title: 'Valid Title', dueDate: 'this-is-not-a-date' };
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.dueDate).toContain('valid date format');
    });

    test('should fail if due date is in the past', () => {
      // Create a date in the past
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const pastDateString = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD
      
      const task = { title: 'Valid Title', dueDate: pastDateString };
      const result = validateTask(task);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.dueDate).toContain('cannot be in the past');
    });

    test('should pass if due date is today or in the future', () => {
      const today = new Date().toISOString().split('T')[0];
      
      const tomorrowObj = new Date();
      tomorrowObj.setDate(tomorrowObj.getDate() + 5);
      const futureDateString = tomorrowObj.toISOString().split('T')[0];
      
      const taskToday = { title: 'Valid Title', dueDate: today };
      const taskFuture = { title: 'Valid Title', dueDate: futureDateString };
      
      expect(validateTask(taskToday).isValid).toBe(true);
      expect(validateTask(taskFuture).isValid).toBe(true);
    });
  });
});
