/**
 * @file app.js
 * @description DOM Orchestrator for the Task Management App UI.
 */

import { TaskManager } from './taskManager.js';
import { sortTasks, formatDate } from './utils.js';

// Instantiate our central Task Manager state coordinator
const taskManager = new TaskManager('tasks_db');

// State variables to track filtering, searching, sorting, and editing
let activeFilter = 'all';
let searchQuery = '';
let activeSort = 'date-desc';
let editingTaskId = null;

// --- DOM ELEMENT SELECTORS ---
const dom = {
  appRoot: document.getElementById('task-app-root'),
  form: document.getElementById('task-form'),
  formTitle: document.getElementById('form-title'),
  taskIdInput: document.getElementById('task-id'),
  titleInput: document.getElementById('task-title'),
  priorityInput: document.getElementById('task-priority'),
  dueDateInput: document.getElementById('task-due-date'),
  descInput: document.getElementById('task-desc'),
  submitBtn: document.getElementById('submit-btn'),
  cancelBtn: document.getElementById('cancel-btn'),
  
  searchInput: document.getElementById('search-input'),
  filterButtons: document.querySelectorAll('.filter-btn'),
  sortSelect: document.getElementById('sort-select'),
  taskList: document.getElementById('task-list'),
  emptyState: document.getElementById('empty-state'),
  tasksCount: document.getElementById('tasks-count'),
  clearAllBtn: document.getElementById('clear-all-btn'),

  // Validation feedback fields
  titleError: document.getElementById('title-error'),
  priorityError: document.getElementById('priority-error'),
  dueDateError: document.getElementById('due-date-error'),
};

// --- CORE RENDER FUNCTION ---
/**
 * Renders the tasks list to the screen based on active filters, queries, and sort criteria.
 */
function render() {
  if (!dom.taskList) return; // Prevent errors if DOM is not fully initialized

  // 1. Get filtered list of tasks
  let tasks = taskManager.filterTasks(activeFilter);

  // 2. Apply search queries
  if (searchQuery.trim() !== '') {
    // If we've already filtered by status, we search inside that subset
    const query = searchQuery.toLowerCase().trim();
    tasks = tasks.filter(task => {
      const titleMatch = task.title && task.title.toLowerCase().includes(query);
      const descMatch = task.description && task.description.toLowerCase().includes(query);
      return titleMatch || descMatch;
    });
  }

  // 3. Apply sorting
  const [sortField, sortOrder] = activeSort.split('-');
  tasks = sortTasks(tasks, sortField, sortOrder);

  // 4. Update tasks count text
  const totalCount = taskManager.getAllTasks().length;
  if (dom.tasksCount) {
    dom.tasksCount.textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'} shown (of ${totalCount})`;
  }

  // 5. Check if we need to show empty states
  if (tasks.length === 0) {
    dom.taskList.classList.add('hidden');
    if (dom.emptyState) dom.emptyState.classList.remove('hidden');
    return;
  }

  dom.taskList.classList.remove('hidden');
  if (dom.emptyState) dom.emptyState.classList.add('hidden');

  // 6. Clear existing items and build list elements
  dom.taskList.innerHTML = '';
  
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('id', `item-${task.id}`);
    li.setAttribute('data-testid', 'task-item');

    // Priority styling helper class
    const priorityClass = `badge-priority-${task.priority}`;
    
    // Format creation time and due dates
    const createdText = formatDate(task.createdAt);
    const dueDateText = task.dueDate ? formatDate(new Date(task.dueDate + 'T00:00:00')) : '';

    li.innerHTML = `
      <!-- Checkbox column -->
      <label class="checkbox-container" title="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
        <input type="checkbox" class="toggle-checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
        <span class="checkmark"></span>
      </label>

      <!-- Main task text column -->
      <div class="task-content">
        <div class="task-title-row">
          <span class="task-title" data-testid="task-title">${escapeHTML(task.title)}</span>
          <span class="badge ${priorityClass}">${task.priority.toUpperCase()}</span>
        </div>
        ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ''}
        
        <div class="task-metadata">
          <span class="metadata-item" title="Date Created">
            <span>📅 Created: ${createdText}</span>
          </span>
          ${dueDateText ? `
            <span class="metadata-item ${isOverdue(task) ? 'text-danger font-semibold' : ''}" title="Due Date">
              <span>⏱️ Due: ${dueDateText.split(' ')[0]} ${isOverdue(task) ? '(Overdue)' : ''}</span>
            </span>
          ` : ''}
        </div>
      </div>

      <!-- Action buttons column -->
      <div class="task-actions">
        <button class="icon-btn edit-btn" data-id="${task.id}" title="Edit Task" aria-label="Edit task">
          <!-- SVG edit icon -->
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="icon-btn icon-btn-danger delete-btn" data-id="${task.id}" title="Delete Task" aria-label="Delete task">
          <!-- SVG trash icon -->
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;

    dom.taskList.appendChild(li);
  });
}

// --- HELPER WORKFLOWS ---

/**
 * Escapes HTML characters to prevent XSS.
 * @param {string} str - Unsafe string.
 * @returns {string} Cleaned string.
 */
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Simple calculation to check if a task is overdue.
 * @param {Object} task 
 * @returns {boolean} True if overdue and incomplete
 */
function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const due = new Date(task.dueDate + 'T23:59:59'); // Include whole day
  const today = new Date();
  return due < today;
}

/**
 * Clears form values and resets editing states.
 */
function clearForm() {
  editingTaskId = null;
  if (dom.form) dom.form.reset();
  if (dom.taskIdInput) dom.taskIdInput.value = '';
  if (dom.formTitle) dom.formTitle.textContent = 'Create New Task';
  if (dom.submitBtn) dom.submitBtn.textContent = 'Add Task';
  if (dom.cancelBtn) dom.cancelBtn.classList.add('hidden');
  clearErrors();
}

/**
 * Resets error notification fields.
 */
function clearErrors() {
  const fields = ['title', 'priority', 'dueDate'];
  fields.forEach(f => {
    const errorEl = dom[`${f}Error`];
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.parentElement.classList.remove('has-error');
    }
  });
}

/**
 * Distributes structured validation errors to their appropriate DOM elements.
 * @param {Object} errors - Keys represent fields, values are string error details.
 */
function displayErrors(errors) {
  clearErrors();
  if (!errors) return;

  Object.entries(errors).forEach(([field, message]) => {
    // Map backend/validator field names to UI element identifiers
    let targetKey = field;
    if (field === 'title') targetKey = 'title';
    if (field === 'priority') targetKey = 'priority';
    if (field === 'dueDate') targetKey = 'dueDate';

    const errorEl = dom[`${targetKey}Error`];
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.parentElement.classList.add('has-error');
    }
  });
}

// --- EVENT HANDLERS ---

/**
 * Triggers task addition or edit update when form is submitted.
 */
function handleFormSubmit(e) {
  e.preventDefault();
  clearErrors();

  const taskData = {
    title: dom.titleInput.value,
    priority: dom.priorityInput.value,
    dueDate: dom.dueDateInput.value,
    description: dom.descInput.value
  };

  let result;
  if (editingTaskId) {
    // Edit Mode
    result = taskManager.editTask(editingTaskId, taskData);
  } else {
    // Add Mode
    result = taskManager.addTask(taskData);
  }

  if (result.success) {
    clearForm();
    render();
  } else {
    displayErrors(result.errors);
  }
}

/**
 * Sets form fields into "Edit Mode" for a specific task.
 * @param {string} id - Task ID to edit
 */
function handleEditClick(id) {
  const task = taskManager.getAllTasks().find(t => t.id === id);
  if (!task) return;

  editingTaskId = id;
  dom.taskIdInput.value = task.id;
  dom.titleInput.value = task.title;
  dom.priorityInput.value = task.priority;
  dom.dueDateInput.value = task.dueDate;
  dom.descInput.value = task.description || '';

  dom.formTitle.textContent = 'Edit Task';
  dom.submitBtn.textContent = 'Save Changes';
  dom.cancelBtn.classList.remove('hidden');

  // Scroll to form smoothly on small screens
  dom.form.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Captures list items clicks (Checkbox toggle, edit, delete buttons).
 */
function handleListClick(e) {
  const target = e.target;
  
  // Find task ID on elements or parent structures
  const editBtn = target.closest('.edit-btn');
  const deleteBtn = target.closest('.delete-btn');
  const checkbox = target.closest('.toggle-checkbox');

  if (checkbox) {
    const id = checkbox.getAttribute('data-id');
    taskManager.completeTask(id);
    render();
  } 
  else if (editBtn) {
    const id = editBtn.getAttribute('data-id');
    handleEditClick(id);
  } 
  else if (deleteBtn) {
    const id = deleteBtn.getAttribute('data-id');
    const confirmed = confirm('Are you sure you want to delete this task?');
    if (confirmed) {
      taskManager.deleteTask(id);
      // If deleting the task currently in edit mode, clear the form too
      if (editingTaskId === id) {
        clearForm();
      }
      render();
    }
  }
}

/**
 * Setup event listeners across all DOM components.
 */
function initListeners() {
  if (dom.form) dom.form.addEventListener('submit', handleFormSubmit);
  if (dom.cancelBtn) dom.cancelBtn.addEventListener('click', clearForm);
  
  if (dom.taskList) dom.taskList.addEventListener('click', handleListClick);

  // Search input typing
  if (dom.searchInput) {
    dom.searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
    });
  }

  // Filter button selectors
  dom.filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      dom.filterButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      activeFilter = e.target.getAttribute('data-filter');
      render();
    });
  });

  // Sort changes
  if (dom.sortSelect) {
    dom.sortSelect.addEventListener('change', (e) => {
      activeSort = e.target.value;
      render();
    });
  }

  // Clear all button click
  if (dom.clearAllBtn) {
    dom.clearAllBtn.addEventListener('click', () => {
      const confirmed = confirm('WARNING: This will clear all tasks permanently! Proceed?');
      if (confirmed) {
        taskManager.clearAllTasks();
        clearForm();
        render();
      }
    });
  }
}

// --- STARTUP / BOOTSTRAP APP ---
document.addEventListener('DOMContentLoaded', () => {
  initListeners();
  render();
});

// For testing environments, exporting handles mock loading
export { render, dom, taskManager };
