/**
 * @file utils.js
 * @description General helper utility functions used across the Task Management application.
 */

/**
 * Generates a cryptographically sound or simple unique ID.
 * Perfect for assigning unique identifiers to tasks.
 * @returns {string} A unique alphanumeric identifier.
 */
export function generateUniqueId() {
  return 'task-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36);
}

/**
 * Formats a Date object or date string into a clean, human-readable format.
 * Format: YYYY-MM-DD HH:MM
 * @param {Date|string|number} dateVal - The date to be formatted.
 * @returns {string} The formatted date string.
 */
export function formatDate(dateVal) {
  if (dateVal === null || dateVal === undefined || dateVal === '') return '';
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) {
    return 'Invalid Date';
  }
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * Sorts an array of tasks based on a specified field and order.
 * @param {Array} tasks - Array of task objects.
 * @param {string} sortBy - The field to sort by ('date', 'title', 'priority').
 * @param {string} [direction='asc'] - The sorting direction ('asc' or 'desc').
 * @returns {Array} A new sorted array of tasks.
 */
export function sortTasks(tasks, sortBy, direction = 'asc') {
  if (!Array.isArray(tasks)) return [];
  
  const sorted = [...tasks];
  const modifier = direction === 'desc' ? -1 : 1;
  
  return sorted.sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return (dateA - dateB) * modifier;
    }
    
    if (sortBy === 'title') {
      const titleA = (a.title || '').toLowerCase();
      const titleB = (b.title || '').toLowerCase();
      if (titleA < titleB) return -1 * modifier;
      if (titleA > titleB) return 1 * modifier;
      return 0;
    }

    if (sortBy === 'priority') {
      const priorityMap = { 'low': 1, 'medium': 2, 'high': 3 };
      const priorityA = priorityMap[a.priority] || 0;
      const priorityB = priorityMap[b.priority] || 0;
      return (priorityA - priorityB) * modifier;
    }
    
    return 0;
  });
}
