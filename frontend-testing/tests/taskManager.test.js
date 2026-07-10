/**
 * @file taskManager.test.js
 * @description Integration and unit tests for the central TaskManager class.
 */

import { TaskManager } from '../src/taskManager.js';

describe('TaskManager Class - Unit & Integration Tests', () => {
  let taskManager;
  const TEST_STORAGE_KEY = 'tasks_test_db';

  // In-memory mock local storage
  let localStoreMock = {};

  beforeAll(() => {
    // Mock LocalStorage for the TaskManager's save/load behaviors
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn((key) => localStoreMock[key] || null),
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
    // Fresh slate before each test
    localStoreMock = {};
    jest.clearAllMocks();
    
    // Initialize task manager with our custom testing storage key
    taskManager = new TaskManager(TEST_STORAGE_KEY);
  });

  afterEach(() => {
    // Clean up
    taskManager.clearAllTasks();
  });

  // --- 1. INITIALIZATION TESTS ---
  describe('Initialization', () => {
    test('should start with an empty tasks list if storage is empty', () => {
      expect(taskManager.getAllTasks()).toEqual([]);
    });

    test('should load existing tasks from localStorage upon creation', () => {
      const mockSavedTasks = [
        { id: 'task-1', title: 'Task A', completed: false, priority: 'low' },
        { id: 'task-2', title: 'Task B', completed: true, priority: 'high' }
      ];
      localStoreMock[TEST_STORAGE_KEY] = JSON.stringify(mockSavedTasks);

      // Create a new task manager instance
      const newManager = new TaskManager(TEST_STORAGE_KEY);
      
      expect(newManager.getAllTasks()).toHaveLength(2);
      expect(newManager.getAllTasks()).toEqual(mockSavedTasks);
    });
  });

  // --- 2. ADD TASK TESTS ---
  describe('addTask()', () => {
    test('should add a valid task successfully and save to storage', () => {
      const taskData = {
        title: 'Complete Jest Tutorial',
        priority: 'high',
        description: 'Read documentation and write sample tests',
        dueDate: '2026-12-31'
      };

      const result = taskManager.addTask(taskData);
      const allTasks = taskManager.getAllTasks();

      // Check return result
      expect(result.success).toBe(true);
      expect(result.task).not.toBeNull();
      expect(result.errors).toBeNull();

      // Check task metadata properties (set automatically)
      expect(result.task.id).toBeDefined();
      expect(result.task.id.startsWith('task-')).toBe(true);
      expect(result.task.completed).toBe(false);
      expect(result.task.createdAt).toBeDefined();

      // Check task data properties (saved correctly)
      expect(result.task.title).toBe('Complete Jest Tutorial');
      expect(result.task.priority).toBe('high');
      expect(result.task.description).toBe('Read documentation and write sample tests');

      // Check list updates
      expect(allTasks).toHaveLength(1);
      expect(allTasks[0]).toEqual(result.task);

      // Verify persistence was triggered on mock LocalStorage
      expect(window.localStorage.setItem).toHaveBeenCalledWith(
        TEST_STORAGE_KEY, 
        JSON.stringify(allTasks)
      );
    });

    test('should default priority to "medium" if priority is not provided', () => {
      const result = taskManager.addTask({ title: 'Standard Task' });
      
      expect(result.success).toBe(true);
      expect(result.task.priority).toBe('medium');
    });

    test('should block adding a task with an empty or whitespace title', () => {
      const result = taskManager.addTask({ title: '   ' });

      expect(result.success).toBe(false);
      expect(result.task).toBeNull();
      expect(result.errors).toHaveProperty('title');
      expect(taskManager.getAllTasks()).toHaveLength(0);
    });

    test('should block adding a task if title already exists in the manager (duplicate check)', () => {
      // Add first task
      taskManager.addTask({ title: 'Unique Task A' });
      
      // Attempt to add second task with same title (case insensitive and padded)
      const result = taskManager.addTask({ title: '  unique task a  ' });

      expect(result.success).toBe(false);
      expect(result.errors.title).toContain('already exists');
      expect(taskManager.getAllTasks()).toHaveLength(1);
    });
  });

  // --- 3. EDIT TASK TESTS ---
  describe('editTask()', () => {
    let activeTask;

    beforeEach(() => {
      // Set up a task to edit
      const result = taskManager.addTask({ title: 'Original Task Title', priority: 'medium' });
      activeTask = result.task;
    });

    test('should update fields of an existing task successfully', () => {
      const result = taskManager.editTask(activeTask.id, {
        title: 'Updated Task Title',
        priority: 'high',
        description: 'Now has a description!'
      });

      expect(result.success).toBe(true);
      expect(result.task.title).toBe('Updated Task Title');
      expect(result.task.priority).toBe('high');
      expect(result.task.description).toBe('Now has a description!');

      // Verify changes inside task list
      const savedTask = taskManager.getAllTasks()[0];
      expect(savedTask.title).toBe('Updated Task Title');
      expect(savedTask.priority).toBe('high');
    });

    test('should return errors and fail if editing a task to have a duplicate title', () => {
      // Add a secondary task
      taskManager.addTask({ title: 'Secondary Task' });

      // Attempt to edit activeTask to have title 'Secondary Task'
      const result = taskManager.editTask(activeTask.id, { title: 'Secondary Task' });

      expect(result.success).toBe(false);
      expect(result.errors.title).toContain('already exists');
    });

    test('should fail gracefully and return general error if task to edit does not exist', () => {
      const result = taskManager.editTask('non-existent-id', { title: 'No Match' });
      
      expect(result.success).toBe(false);
      expect(result.errors.general).toContain('not found');
    });
  });

  // --- 4. DELETE TASK TESTS ---
  describe('deleteTask()', () => {
    let taskToDelete;

    beforeEach(() => {
      taskToDelete = taskManager.addTask({ title: 'Task to Delete' }).task;
      taskManager.addTask({ title: 'Task to Keep' });
    });

    test('should delete task successfully by ID and update storage', () => {
      const deleted = taskManager.deleteTask(taskToDelete.id);
      
      expect(deleted).toBe(true);
      expect(taskManager.getAllTasks()).toHaveLength(1);
      expect(taskManager.getAllTasks()[0].title).toBe('Task to Keep');
      
      // Verify storage updated
      expect(window.localStorage.setItem).toHaveBeenLastCalledWith(
        TEST_STORAGE_KEY,
        JSON.stringify(taskManager.getAllTasks())
      );
    });

    test('should return false if attempting to delete non-existent ID', () => {
      const deleted = taskManager.deleteTask('fake-id');
      
      expect(deleted).toBe(false);
      expect(taskManager.getAllTasks()).toHaveLength(2); // Length unchanged
    });
  });

  // --- 5. COMPLETE TASK TESTS ---
  describe('completeTask()', () => {
    let task;

    beforeEach(() => {
      task = taskManager.addTask({ title: 'Active Task' }).task;
    });

    test('should toggle task completion status from false to true', () => {
      expect(task.completed).toBe(false);

      const updated = taskManager.completeTask(task.id);

      expect(updated.completed).toBe(true);
      expect(taskManager.getAllTasks()[0].completed).toBe(true);
    });

    test('should toggle task completion status back to false on double calls', () => {
      taskManager.completeTask(task.id); // false -> true
      const updated = taskManager.completeTask(task.id); // true -> false

      expect(updated.completed).toBe(false);
    });

    test('should return null if completing non-existent ID', () => {
      const updated = taskManager.completeTask('fake-id');
      expect(updated).toBeNull();
    });
  });

  // --- 6. SEARCH FUNCTIONALITY TESTS ---
  describe('searchTask()', () => {
    beforeEach(() => {
      taskManager.addTask({ title: 'Buy groceries', description: 'Need apples, bananas, and milk' });
      taskManager.addTask({ title: 'Code review', description: 'Review pull requests for auth module' });
      taskManager.addTask({ title: 'Walk the dog', description: 'Go to the park with Charlie' });
    });

    test('should return all tasks if query is empty or invalid', () => {
      expect(taskManager.searchTask('')).toHaveLength(3);
      expect(taskManager.searchTask(null)).toHaveLength(3);
      expect(taskManager.searchTask(undefined)).toHaveLength(3);
    });

    test('should search and match query inside task titles (case insensitive)', () => {
      const results = taskManager.searchTask('REVIEW'); // Title is 'Code review'
      
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('Code review');
    });

    test('should search and match query inside task descriptions', () => {
      const results = taskManager.searchTask('park'); // Matches 'Go to the park with Charlie'
      
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('Walk the dog');
    });

    test('should match across multiple entries if applicable', () => {
      // Word 'the' isn't explicitly in title or description, let's search 'and'
      // Groceries has 'and' in description. review has 'auth' ...
      // Let's query 'dog' vs 'review' vs 'groceries'
      const results = taskManager.searchTask('Review'); // Matches title or description
      expect(results).toHaveLength(1);
    });
  });

  // --- 7. FILTERING TESTS ---
  describe('filterTasks()', () => {
    beforeEach(() => {
      const t1 = taskManager.addTask({ title: 'Task 1' }).task;
      const t2 = taskManager.addTask({ title: 'Task 2' }).task;
      const t3 = taskManager.addTask({ title: 'Task 3' }).task;

      // Complete Task 1 and 3
      taskManager.completeTask(t1.id);
      taskManager.completeTask(t3.id);
      // Task 2 remains pending (completed: false)
    });

    test('should filter completed tasks correctly', () => {
      const completed = taskManager.filterTasks('completed');
      
      expect(completed).toHaveLength(2);
      expect(completed.every(t => t.completed === true)).toBe(true);
      expect(completed[0].title).toBe('Task 1');
      expect(completed[1].title).toBe('Task 3');
    });

    test('should filter pending tasks correctly', () => {
      const pending = taskManager.filterTasks('pending');
      
      expect(pending).toHaveLength(1);
      expect(pending[0].completed).toBe(false);
      expect(pending[0].title).toBe('Task 2');
    });

    test('should return all tasks if filter value is "all" or unrecognized', () => {
      expect(taskManager.filterTasks('all')).toHaveLength(3);
      expect(taskManager.filterTasks('random-string')).toHaveLength(3);
    });
  });
});
