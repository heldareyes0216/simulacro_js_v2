import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { icons } from '../utils/icons.js';
import { formatDate, formatTime, debounce, generateId } from '../utils/helpers.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal, confirmModal } from '../components/modal.js';
import { navigate, getCurrentPath } from '../router/index.js';

let currentFilters = {
  search: '',
  status: '',
  date: ''
};

export function renderAdminBookings() {
  // Check for URL params
  const hash = window.location.hash;
  if (hash.includes('status=Pending')) {
    currentFilters.status = 'Pending';
  }
  
  const bookings = getFilteredBookings();
  
  const content = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-fadeIn">
        <div>
          <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">All Bookings</h1>
          <p class="text-secondary-500 dark:text-secondary-400 mt-1">Manage and review all workspace reservations</p>
        </div>
        <button id="create-booking-btn" class="btn btn-primary">
          ${icons.plus}
          Create Booking
        </button>
      </div>
      
      <!-- Filters -->
      <div class="card p-4 mb-6 animate-fadeIn" style="animation-delay: 0.1s">
        <div class="flex flex-col lg:flex-row gap-4">
          <div class="flex-1 relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400">${icons.search}</span>
            <input 
              type="text" 
              id="search-input" 
              class="input pl-10" 
              placeholder="Search by workspace, user, or reason..."
              value="${currentFilters.search}"
            >
          </div>
          <div class="flex gap-3 flex-wrap">
            <select id="status-filter" class="select w-40">
              <option value="">All Status</option>
              <option value="Pending" ${currentFilters.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Approved" ${currentFilters.status === 'Approved' ? 'selected' : ''}>Approved</option>
              <option value="Rejected" ${currentFilters.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
              <option value="Cancelled" ${currentFilters.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
            <input 
              type="date" 
              id="date-filter" 
              class="input w-44" 
              value="${currentFilters.date}"
            >
            <button id="clear-filters" class="btn btn-ghost">
              Clear
            </button>
          </div>
        </div>
      </div>
      
      <!-- Bookings Table -->
      <div class="card animate-fadeIn" style="animation-delay: 0.2s">
        ${bookings.length > 0 ? `
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Workspace</th>
                  <th>User</th>
                  <th>Date & Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="bookings-tbody">
                ${renderBookingRows(bookings)}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="text-center py-16">
            <div class="w-20 h-20 rounded-full bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center mx-auto mb-4">
              ${icons.calendar}
            </div>
            <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-2">No bookings found</h3>
            <p class="text-secondary-500 dark:text-secondary-400">No bookings match your current filters.</p>
          </div>
        `}
      </div>
    </div>
  `;
  
  renderLayout(content, '/admin/bookings');
  setupAdminBookingsListeners();
}

function renderBookingRows(bookings) {
  return bookings.map(booking => `
    <tr data-booking-id="${booking.id}">
      <td>
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
            ${icons.building}
          </div>
          <p class="font-medium text-secondary-900 dark:text-white">${booking.workspaceName}</p>
        </div>
      </td>
      <td>
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-medium">
            ${booking.userName.charAt(0)}
          </div>
          <span class="text-secondary-700 dark:text-secondary-300">${booking.userName}</span>
        </div>
      </td>
      <td>
        <p class="text-secondary-900 dark:text-white">${formatDate(booking.date)}</p>
        <p class="text-sm text-secondary-500 dark:text-secondary-400">${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}</p>
      </td>
      <td>
        <p class="text-secondary-600 dark:text-secondary-400 max-w-xs truncate" title="${booking.reason}">${booking.reason}</p>
      </td>
      <td>
        <span class="badge badge-${booking.status.toLowerCase()}">${booking.status}</span>
      </td>
      <td>
        <div class="flex items-center justify-end gap-1">
          ${booking.status === 'Pending' ? `
            <button class="approve-btn btn btn-sm btn-ghost text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20" data-id="${booking.id}" title="Approve">
              ${icons.check}
            </button>
            <button class="reject-btn btn btn-sm btn-ghost text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" data-id="${booking.id}" title="Reject">
              ${icons.x}
            </button>
          ` : ''}
          <button class="edit-btn btn btn-sm btn-ghost" data-id="${booking.id}" title="Edit">
            ${icons.edit}
          </button>
          <button class="delete-btn btn btn-sm btn-ghost text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" data-id="${booking.id}" title="Delete">
            ${icons.trash}
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function getFilteredBookings() {
  let bookings = db.bookings.getAll();
  
  if (currentFilters.search) {
    const search = currentFilters.search.toLowerCase();
    bookings = bookings.filter(b => 
      b.workspaceName.toLowerCase().includes(search) ||
      b.userName.toLowerCase().includes(search) ||
      b.reason.toLowerCase().includes(search)
    );
  }
  
  if (currentFilters.status) {
    bookings = bookings.filter(b => b.status === currentFilters.status);
  }
  
  if (currentFilters.date) {
    bookings = bookings.filter(b => b.date === currentFilters.date);
  }
  
  return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function setupAdminBookingsListeners() {
  // Create booking button
  document.getElementById('create-booking-btn')?.addEventListener('click', openCreateBookingModal);
  
  // Search input
  const searchInput = document.getElementById('search-input');
  searchInput?.addEventListener('input', debounce((e) => {
    currentFilters.search = e.target.value;
    updateBookingsTable();
  }, 300));
  
  // Status filter
  document.getElementById('status-filter')?.addEventListener('change', (e) => {
    currentFilters.status = e.target.value;
    updateBookingsTable();
  });
  
  // Date filter
  document.getElementById('date-filter')?.addEventListener('change', (e) => {
    currentFilters.date = e.target.value;
    updateBookingsTable();
  });
  
  // Clear filters
  document.getElementById('clear-filters')?.addEventListener('click', () => {
    currentFilters = { search: '', status: '', date: '' };
    document.getElementById('search-input').value = '';
    document.getElementById('status-filter').value = '';
    document.getElementById('date-filter').value = '';
    updateBookingsTable();
  });
  
  setupActionButtons();
}

function setupActionButtons() {
  // Approve buttons
  document.querySelectorAll('.approve-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      db.bookings.approve(id);
      showToast('Booking approved successfully', 'success');
      updateBookingsTable();
    });
  });
  
  // Reject buttons
  document.querySelectorAll('.reject-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      db.bookings.reject(id);
      showToast('Booking rejected', 'warning');
      updateBookingsTable();
    });
  });
  
  // Edit buttons
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      openEditBookingModal(id);
    });
  });
  
  // Delete buttons
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      confirmModal(
        'Are you sure you want to delete this booking? This action cannot be undone.',
        () => {
          db.bookings.delete(id);
          showToast('Booking deleted successfully', 'success');
          updateBookingsTable();
        }
      );
    });
  });
}

function updateBookingsTable() {
  const bookings = getFilteredBookings();
  const tbody = document.getElementById('bookings-tbody');
  
  if (tbody) {
    if (bookings.length > 0) {
      tbody.innerHTML = renderBookingRows(bookings);
      setupActionButtons();
    } else {
      renderAdminBookings();
    }
  }
}

function openCreateBookingModal() {
  const workspaces = db.workspaces.getAvailable();
  const users = db.users.getAll().filter(u => u.role !== 'admin');
  const today = new Date().toISOString().split('T')[0];
  
  const content = `
    <form id="create-booking-form" class="space-y-4">
      <div>
        <label class="label" for="create-user">User</label>
        <select id="create-user" class="select" required>
          ${users.map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join('')}
        </select>
      </div>
      
      <div>
        <label class="label" for="create-workspace">Workspace</label>
        <select id="create-workspace" class="select" required>
          ${workspaces.map(ws => `
            <option value="${ws.id}">${ws.name} (${ws.type})</option>
          `).join('')}
        </select>
      </div>
      
      <div class="grid grid-cols-3 gap-3">
        <div>
          <label class="label" for="create-date">Date</label>
          <input type="date" id="create-date" class="input" min="${today}" value="${today}" required>
        </div>
        <div>
          <label class="label" for="create-start">Start</label>
          <input type="time" id="create-start" class="input" value="09:00" required>
        </div>
        <div>
          <label class="label" for="create-end">End</label>
          <input type="time" id="create-end" class="input" value="17:00" required>
        </div>
      </div>
      
      <div>
        <label class="label" for="create-reason">Reason</label>
        <textarea id="create-reason" class="input" rows="3" required placeholder="Purpose of booking..."></textarea>
      </div>
      
      <div>
        <label class="label" for="create-status">Status</label>
        <select id="create-status" class="select">
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
        </select>
      </div>
      
      <div class="flex justify-end gap-3 pt-4">
        <button type="button" id="cancel-create" class="btn btn-secondary">Cancel</button>
        <button type="submit" class="btn btn-primary">Create Booking</button>
      </div>
    </form>
  `;
  
  openModal({ title: 'Create New Booking', content, size: 'md' });
  
  document.getElementById('cancel-create')?.addEventListener('click', closeModal);
  
  document.getElementById('create-booking-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const userId = document.getElementById('create-user').value;
    const user = db.users.getById(userId);
    const workspaceId = document.getElementById('create-workspace').value;
    const workspace = db.workspaces.getById(workspaceId);
    
    const booking = {
      userId,
      userName: user.name,
      workspaceId,
      workspaceName: workspace.name,
      date: document.getElementById('create-date').value,
      startTime: document.getElementById('create-start').value,
      endTime: document.getElementById('create-end').value,
      reason: document.getElementById('create-reason').value,
      status: document.getElementById('create-status').value
    };
    
    if (booking.startTime >= booking.endTime) {
      showToast('End time must be after start time', 'error');
      return;
    }
    
    try {
      db.bookings.create(booking);
      showToast('Booking created successfully', 'success');
      closeModal();
      updateBookingsTable();
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}

function openEditBookingModal(bookingId) {
  const booking = db.bookings.getById(bookingId);
  const workspaces = db.workspaces.getAll();
  
  if (!booking) return;
  
  const content = `
    <form id="edit-booking-form" class="space-y-4">
      <div>
        <label class="label" for="edit-workspace">Workspace</label>
        <select id="edit-workspace" class="select" required>
          ${workspaces.map(ws => `
            <option value="${ws.id}" ${ws.id === booking.workspaceId ? 'selected' : ''}>
              ${ws.name} (${ws.type})
            </option>
          `).join('')}
        </select>
      </div>
      
      <div class="grid grid-cols-3 gap-3">
        <div>
          <label class="label" for="edit-date">Date</label>
          <input type="date" id="edit-date" class="input" value="${booking.date}" required>
        </div>
        <div>
          <label class="label" for="edit-start">Start</label>
          <input type="time" id="edit-start" class="input" value="${booking.startTime}" required>
        </div>
        <div>
          <label class="label" for="edit-end">End</label>
          <input type="time" id="edit-end" class="input" value="${booking.endTime}" required>
        </div>
      </div>
      
      <div>
        <label class="label" for="edit-reason">Reason</label>
        <textarea id="edit-reason" class="input" rows="3" required>${booking.reason}</textarea>
      </div>
      
      <div>
        <label class="label" for="edit-status">Status</label>
        <select id="edit-status" class="select">
          <option value="Pending" ${booking.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Approved" ${booking.status === 'Approved' ? 'selected' : ''}>Approved</option>
          <option value="Rejected" ${booking.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
          <option value="Cancelled" ${booking.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </div>
      
      <div class="flex justify-end gap-3 pt-4">
        <button type="button" id="cancel-edit" class="btn btn-secondary">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Changes</button>
      </div>
    </form>
  `;
  
  openModal({ title: 'Edit Booking', content, size: 'md' });
  
  document.getElementById('cancel-edit')?.addEventListener('click', closeModal);
  
  document.getElementById('edit-booking-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const workspaceId = document.getElementById('edit-workspace').value;
    const workspace = db.workspaces.getById(workspaceId);
    
    const updates = {
      workspaceId,
      workspaceName: workspace.name,
      date: document.getElementById('edit-date').value,
      startTime: document.getElementById('edit-start').value,
      endTime: document.getElementById('edit-end').value,
      reason: document.getElementById('edit-reason').value,
      status: document.getElementById('edit-status').value
    };
    
    if (updates.startTime >= updates.endTime) {
      showToast('End time must be after start time', 'error');
      return;
    }
    
    db.bookings.update(bookingId, updates);
    showToast('Booking updated successfully', 'success');
    closeModal();
    updateBookingsTable();
  });
}
