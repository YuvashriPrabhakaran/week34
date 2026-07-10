/**
 * @file taskManager.js
 * @description Core class that manages task actions, interacts with Storage and Validation.
 */

import { generateUniqueId } from './utils.js';
import { validateTask } from './validation.js';
import { saveToLocalStorage, loadFromLocalStorage } from './storage.js';

export class TaskManager {
  /**
   * Initializes the Task Manager with a specific LocalStorage key.
   * @param {string} [storageKey='tasks_db'] - Key used to persist tasks.
   */
  constructor(storageKey = 'tasks_db') {
    this.storageKey = storageKey;
    this.tasks = [];
    this.loadTasks();
  }

  /**
   * Loads tasks from LocalStorage into memory.
   */
  loadTasks() {
    this.tasks = loadFromLocalStorage(this.storageKey, []);
  }

  /**
   * Saves the current memory list of tasks back to LocalStorage.
   * @returns {boolean} True if successfully saved.
   */
  saveTasks() {
    return saveToLocalStorage(this.storageKey, this.tasks);
  }

  /**
   * Retrieves all tasks currently in memory.
   * @returns {Array<Object>} The array of tasks.
   */
  getAllTasks() {
    return this.tasks;
  }

  /**
   * Adds a new task after running validation rules.
   * @param {Object} taskData - Fields for the new task.
   * @param {string} taskData.title - The title of the task.
   * @param {string} [taskData.priority='medium'] - The task priority ('low', 'medium', 'high').
   * @param {string} [taskData.dueDate] - The task due date string.
   * @param {string} [taskData.description=''] - Optional detailed description.
   * @returns {Object} { success: boolean, task: Object|null, errors: Object|null }
   */
  addTask(taskData) {
    // 1. Prepare raw task object
    const rawTask = {
      title: taskData.title ? taskData.title.trim() : '',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || '',
      description: taskData.description || '',
    };

    // 2. Validate against existing tasks
    const validationResult = validateTask(rawTask, this.tasks);
    if (!validationResult.isValid) {
      return {
        success: false,
        task: null,
        errors: validationResult.errors
      };
    }

    // 3. Construct completed task with system-controlled metadata
    const completedTask = {
      ...rawTask,
      id: generateUniqueId(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    // 4. Update memory, save to disk, and return success
    this.tasks.push(completedTask);
    this.saveTasks();

    return {
      success: true,
      task: completedTask,
      errors: null
    };
  }

  /**
   * Edits an existing task's properties after validating the edits.
   * @param {string} id - The ID of the task to edit.
   * @param {Object} updatedFields - Fields to update.
   * @returns {Object} { success: boolean, task: Object|null, errors: Object|null }
   */
  editTask(id, updatedFields) {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
      return {
        success: false,
        task: null,
        errors: { general: 'Task not found.' }
      };
    }

    const currentTask = this.tasks[taskIndex];
    
    // Construct what the task would look like after combining fields
    const mergedTask = {
      ...currentTask,
      ...updatedFields,
      id // Ensure ID remains immutable
    };

    // Run validation on the merged result, passing existing tasks to check duplicates (skipping itself)
    const validationResult = validateTask(mergedTask, this.tasks);
    if (!validationResult.isValid) {
      return {
        success: false,
        task: null,
        errors: validationResult.errors
      };
    }

    // Apply valid updates
    this.tasks[taskIndex] = mergedTask;
    this.saveTasks();

    return {
      success: true,
      task: mergedTask,
      errors: null
    };
  }

  /**
   * Deletes a task from the list.
   * @param {string} id - The unique ID of the task to remove.
   * @returns {boolean} True if successfully found and deleted, false otherwise.
   */
  deleteTask(id) {
    const originalLength = this.tasks.length;
    this.tasks = this.tasks.filter(t => t.id !== id);
    
    if (this.tasks.length < originalLength) {
      this.saveTasks();
      return true;
    }
    return false;
  }

  /**
   * Toggles the completion status of a task.
   * @param {string} id - The ID of the task to toggle.
   * @returns {Object|null} The updated task object, or null if not found.
   */
  completeTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return null;

    task.completed = !task.completed;
    this.saveTasks();
    return task;
  }

  /**
   * Searches tasks by testing if query matches title or description.
   * Case-insensitive.
   * @param {string} query - The search string.
   * @returns {Array<Object>} The filtered list of tasks matching the query.
   */
  searchTask(query) {
    if (!query || typeof query !== 'string') return this.tasks;
    
    const lowerQuery = query.toLowerCase().trim();
    return this.tasks.filter(task => {
      const titleMatch = task.title && task.title.toLowerCase().includes(lowerQuery);
      const descMatch = task.description && task.description.toLowerCase().includes(lowerQuery);
      return titleMatch || descMatch;
    });
  }

  /**
   * Filters tasks by their completion status.
   * @param {string} status - 'all', 'completed', or 'pending'.
   * @returns {Array<Object>} The tasks matching the status criteria.
   */
  filterTasks(status) {
    if (status === 'completed') {
      return this.tasks.filter(t => t.completed === true);
    }
    if (status === 'pending') {
      return this.tasks.filter(t => t.completed === false);
    }
    return this.tasks; // 'all' or default
  }

  /**
   * Clears all tasks from memory and storage.
   */
  clearAllTasks() {
    this.tasks = [];
    this.saveTasks();
  }
}
