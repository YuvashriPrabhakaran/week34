/**
 * @file validation.js
 * @description Task validation logic to prevent invalid or duplicate entries.
 */

/**
 * Validates a task's fields before insertion or updating.
 * Ensures data matches business rules (non-empty, length bounds, correct priority, no duplicates).
 * 
 * @param {Object} task - The task object to validate.
 * @param {string} task.title - The title of the task.
 * @param {string} [task.priority] - Task priority ('low', 'medium', 'high').
 * @param {string} [task.id] - Current task ID (to skip self when checking for duplicate titles in edit mode).
 * @param {Array<Object>} [existingTasks=[]] - The current list of tasks to check for duplicate titles.
 * @returns {Object} An object containing { isValid: boolean, errors: Object }
 */
export function validateTask(task, existingTasks = []) {
  const errors = {};

  if (!task) {
    errors.general = 'Task data is required';
    return {
      isValid: false,
      errors
    };
  }

  // 1. Title Presence and Empty Input Validation
  const title = typeof task.title === 'string' ? task.title.trim() : '';
  if (!title) {
    errors.title = 'Task title is required and cannot be empty.';
  } 
  // 2. Title Character Length Validation
  else if (title.length > 50) {
    errors.title = 'Task title must be 50 characters or fewer.';
  }
  else if (title.length < 3) {
    errors.title = 'Task title must be at least 3 characters.';
  }

  // 3. Duplicate Task Validation
  if (title && Array.isArray(existingTasks)) {
    const isDuplicate = existingTasks.some(existing => {
      // If we are editing, ignore the task itself based on ID
      if (task.id && existing.id === task.id) {
        return false;
      }
      return existing.title && existing.title.trim().toLowerCase() === title.toLowerCase();
    });

    if (isDuplicate) {
      errors.title = 'A task with this title already exists.';
    }
  }

  // 4. Priority Validation
  if (task.priority) {
    const allowedPriorities = ['low', 'medium', 'high'];
    if (!allowedPriorities.includes(task.priority)) {
      errors.priority = 'Priority must be either "low", "medium", or "high".';
    }
  }

  // 5. Due Date Validation (if provided, cannot be in the past)
  if (task.dueDate) {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of today
    
    if (isNaN(dueDate.getTime())) {
      errors.dueDate = 'Due date must be a valid date format.';
    } else if (dueDate < today) {
      errors.dueDate = 'Due date cannot be in the past.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
