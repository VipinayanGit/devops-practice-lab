/**
 * script.js - Vanilla JavaScript Frontend Controller for DevOps Practice Lab
 * Handles task management CRUD, status polling, stats updates, and UI filtering.
 */

// API Configuration
const API_BASE_URL = '/api';

// State Management
let tasksState = [];
let currentFilter = 'all';

// DOM Elements
const taskListEl = document.getElementById('task-list');
const emptyStateEl = document.getElementById('empty-state');
const taskFormEl = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const refreshBtn = document.getElementById('refresh-btn');
const toastContainer = document.getElementById('toast-container');
const filterBtns = document.querySelectorAll('.filter-btn');

// Stats Elements
const statTotalEl = document.getElementById('stat-total');
const statPendingEl = document.getElementById('stat-pending');
const statCompletedEl = document.getElementById('stat-completed');
const statApiStatusEl = document.getElementById('stat-api-status');
const systemStatusDot = document.getElementById('system-status-dot');
const systemStatusText = document.getElementById('system-status-text');
const systemDbText = document.getElementById('system-db-text');
const taskCountSubtitle = document.getElementById('task-count-subtitle');

// -----------------------------------------------------------------------------
// UI Notification Helper
// -----------------------------------------------------------------------------
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <span style="cursor: pointer; margin-left: 10px; font-weight: bold;">&times;</span>
  `;

  toast.querySelector('span:last-child').addEventListener('click', () => {
    toast.remove();
  });

  toastContainer.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.remove();
    }
  }, 4000);
}

// -----------------------------------------------------------------------------
// Health Check & Stats Poller
// -----------------------------------------------------------------------------
async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    const data = await res.json();

    if (res.ok && data.status === 'healthy') {
      systemStatusDot.className = 'pulse-dot online';
      systemStatusText.textContent = 'Backend Online';
      systemDbText.textContent = `Database: ${data.database}`;
      statApiStatusEl.textContent = 'Healthy (200)';
      statApiStatusEl.style.color = 'var(--accent-emerald)';
    } else {
      systemStatusDot.className = 'pulse-dot offline';
      systemStatusText.textContent = 'Backend Degraded';
      systemDbText.textContent = `DB: ${data.database || 'offline'}`;
      statApiStatusEl.textContent = 'Degraded';
      statApiStatusEl.style.color = 'var(--accent-amber)';
    }
  } catch (err) {
    systemStatusDot.className = 'pulse-dot offline';
    systemStatusText.textContent = 'Backend Offline';
    systemDbText.textContent = 'Connection refused';
    statApiStatusEl.textContent = 'Offline';
    statApiStatusEl.style.color = 'var(--accent-rose)';
  }
}

async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE_URL}/stats`);
    const result = await res.json();
    if (res.ok && result.success) {
      statTotalEl.textContent = result.data.total;
      statPendingEl.textContent = result.data.pending;
      statCompletedEl.textContent = result.data.completed;
      taskCountSubtitle.textContent = `${result.data.total} total recorded (${result.data.pending} pending)`;
    }
  } catch (err) {
    console.error('Failed to fetch statistics:', err);
  }
}

// -----------------------------------------------------------------------------
// Task Operations (CRUD)
// -----------------------------------------------------------------------------
async function fetchTasks() {
  try {
    const res = await fetch(`${API_BASE_URL}/tasks`);
    const result = await res.json();

    if (res.ok && result.success) {
      tasksState = result.data;
      renderTasks();
    } else {
      showToast(result.error || 'Failed to fetch tasks', 'error');
    }
  } catch (err) {
    console.error('Error fetching tasks:', err);
    taskListEl.innerHTML = '';
    emptyStateEl.classList.remove('hidden');
    emptyStateEl.querySelector('.empty-title').textContent = 'Backend not connected';
    emptyStateEl.querySelector('.empty-desc').textContent = 'Please run backend/app.py at http://localhost:5000.';
  }
}

async function handleAddTask(e) {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescInput.value.trim();

  if (!title) {
    showToast('Task title is required.', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, description }),
    });

    const result = await res.json();

    if (res.ok && result.success) {
      showToast('Task created successfully!');
      taskFormEl.reset();
      await refreshAll();
    } else {
      showToast(result.error || 'Error creating task', 'error');
    }
  } catch (err) {
    showToast('Server unreachable. Is the Flask API running?', 'error');
  }
}

async function toggleTaskStatus(id) {
  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}/complete`, {
      method: 'PATCH',
    });
    const result = await res.json();

    if (res.ok && result.success) {
      showToast(result.message);
      await refreshAll();
    } else {
      showToast(result.error || 'Failed to update status', 'error');
    }
  } catch (err) {
    showToast('Failed to update task status.', 'error');
  }
}

async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;

  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
    });
    const result = await res.json();

    if (res.ok && result.success) {
      showToast('Task deleted successfully');
      await refreshAll();
    } else {
      showToast(result.error || 'Failed to delete task', 'error');
    }
  } catch (err) {
    showToast('Failed to delete task.', 'error');
  }
}

// -----------------------------------------------------------------------------
// Rendering Helpers
// -----------------------------------------------------------------------------
function renderTasks() {
  taskListEl.innerHTML = '';

  const filteredTasks = tasksState.filter(task => {
    if (currentFilter === 'pending') return task.status === 'pending';
    if (currentFilter === 'completed') return task.status === 'completed';
    return true;
  });

  if (filteredTasks.length === 0) {
    emptyStateEl.classList.remove('hidden');
    emptyStateEl.querySelector('.empty-title').textContent =
      currentFilter === 'all' ? 'No tasks yet' : `No ${currentFilter} tasks`;
    emptyStateEl.querySelector('.empty-desc').textContent =
      currentFilter === 'all'
        ? 'Add your first DevOps milestone or task using the form above.'
        : `Switch filter or add new tasks to update this list.`;
  } else {
    emptyStateEl.classList.add('hidden');
  }

  filteredTasks.forEach(task => {
    const isCompleted = task.status === 'completed';
    const li = document.createElement('li');
    li.className = `task-item ${isCompleted ? 'completed' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <div class="task-item-left">
        <button class="task-checkbox-btn" title="${isCompleted ? 'Mark as Pending' : 'Mark as Completed'}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>
        <div class="task-details">
          <span class="task-text-title">${escapeHtml(task.title)}</span>
          ${task.description ? `<p class="task-text-desc">${escapeHtml(task.description)}</p>` : ''}
          <div class="task-meta">
            <span class="task-badge badge-${escapeHtml(task.status)}">${escapeHtml(task.status)}</span>
            <span>ID: #${task.id}</span>
            <span>${formatDate(task.created_at)}</span>
          </div>
        </div>
      </div>
      <div class="task-actions">
        <button class="action-btn delete-btn" title="Delete Task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;

    // Event Listeners for actions
    const checkBtn = li.querySelector('.task-checkbox-btn');
    checkBtn.addEventListener('click', () => toggleTaskStatus(task.id));

    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    taskListEl.appendChild(li);
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString.replace(' ', 'T') + 'Z');
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function refreshAll() {
  await Promise.all([checkHealth(), fetchStats(), fetchTasks()]);
}

// -----------------------------------------------------------------------------
// Event Listeners & Initialization
// -----------------------------------------------------------------------------
taskFormEl.addEventListener('submit', handleAddTask);
refreshBtn.addEventListener('click', async () => {
  refreshBtn.classList.add('loading');
  await refreshAll();
  refreshBtn.classList.remove('loading');
  showToast('Dashboard refreshed');
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Periodic background health and stats check (every 10 seconds)
setInterval(checkHealth, 10000);

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
  refreshAll();
});

