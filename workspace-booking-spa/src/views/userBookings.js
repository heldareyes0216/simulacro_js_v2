import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { authService } from '../services/auth.js';
import { icons } from '../utils/icons.js';
import { formatDate, formatTime, debounce } from '../utils/helpers.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal, confirmModal } from '../components/modal.js';
import { navigate } from '../router/index.js';

let currentFilters = {
  search: '',
  status: '',
  date: ''
};

export function renderUserBookings() {
  const user = authService.getCurrentUser();
  const bookings = getFilteredBookings(user.id);
  
  const content = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-fadeIn">
        <div>
          <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">My Bookings</h1>
          <p class="text-secondary-500 dark:text-secondary-400 mt-1">Manage your workspace reservations</p>
        </div>
        <button id="new-booking-btn" class="btn btn-primary">
          ${icons.plus}
          New Booking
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
              placeholder="Search bookings..."
              value="${currentFilters.search}"
            >
          </div>
          <div class="flex gap-3">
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
            <p class="text-secondary-500 dark:text-secondary-400 mb-6">You haven't made any bookings yet or no bookings match your filters.</p>
            <button id="empty-new-booking" class="btn btn-primary">
              ${icons.plus}
              Create Your First Booking
            </button>
          </div>
        `}
      </div>
    </div>
  `;
  
  renderLayout(content, '/bookings');
  setupBookingsListeners();
}

function renderBookingRows(bookings) {
  return bookings.map(booking => `
    <tr data-booking-id="${booking.id}">
      <td>
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
            ${icons.building}
          </div>
          <div>
            <p class="font-medium text-secondary-900 dark:text-white">${booking.workspaceName}</p>
          </div>
        </div>
      </td>
      <td>
        <p class="text-secondary-900 dark:text-white">${formatDate(booking.date)}</p>
        <p class="text-sm text-secondary-500 dark:text-secondary-400">${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}</p>
      </td>
      <td>
        <p class="text-secondary-600 dark:text-secondary-400 max-w-xs truncate">${booking.reason}</p>
      </td>
      <td>
        <span class="badge badge-${booking.status.toLowerCase()}">${booking.status}</span>
      </td>
      <td>
        <div class="flex items-center justify-end gap-2">
          ${booking.status === 'Pending' ? `
            <button class="edit-booking btn btn-sm btn-ghost" data-id="${booking.id}" title="Edit">
              ${icons.edit}
            </button>
          ` : ''}
          ${booking.status === 'Pending' || booking.status === 'Approved' ? `
            <button class="cancel-booking btn btn-sm btn-ghost text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" data-id="${booking.id}" title="Cancel">
              ${icons.x}
            </button>
          ` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

function getFilteredBookings(userId) {
  let bookings = db.bookings.getByUserId(userId);
  
  if (currentFilters.search) {
    const search = currentFilters.search.toLowerCase();
    bookings = bookings.filter(b => 
      b.workspaceName.toLowerCase().includes(search) ||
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

function setupBookingsListeners() {
  const user = authService.getCurrentUser();
  
  // New booking buttons
  document.getElementById('new-booking-btn')?.addEventListener('click', () => navigate('/book'));
  document.getElementById('empty-new-booking')?.addEventListener('click', () => navigate('/book'));
  
  // Search input
  const searchInput = document.getElementById('search-input');
  searchInput?.addEventListener('input', debounce((e) => {
    currentFilters.search = e.target.value;
    updateBookingsTable(user.id);
  }, 300));
  
  // Status filter
  document.getElementById('status-filter')?.addEventListener('change', (e) => {
    currentFilters.status = e.target.value;
    updateBookingsTable(user.id);
  });
  
  // Date filter
  document.getElementById('date-filter')?.addEventListener('change', (e) => {
    currentFilters.date = e.target.value;
    updateBookingsTable(user.id);
  });
  
  // Edit and Cancel buttons
  setupActionButtons();
}

function setupActionButtons() {
  // Edit buttons
  document.querySelectorAll('.edit-booking').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookingId = btn.dataset.id;
      openEditBookingModal(bookingId);
    });
  });
  
  // Cancel buttons
  document.querySelectorAll('.cancel-booking').forEach(btn => {
    btn.addEventListener('click', () => {
      const bookingId = btn.dataset.id;
      confirmModal(
        'Are you sure you want to cancel this booking? This action cannot be undone.',
        () => {
          db.bookings.cancel(bookingId);
          showToast('Booking cancelled successfully', 'success');
          const user = authService.getCurrentUser();
          updateBookingsTable(user.id);
        }
      );
    });
  });
}

function updateBookingsTable(userId) {
  const bookings = getFilteredBookings(userId);
  const tbody = document.getElementById('bookings-tbody');
  
  if (tbody) {
    if (bookings.length > 0) {
      tbody.innerHTML = renderBookingRows(bookings);
      setupActionButtons();
    } else {
      // Re-render the whole section for empty state
      renderUserBookings();
    }
  }
}

function openEditBookingModal(bookingId) {
  const booking = db.bookings.getById(bookingId);
  const workspaces = db.workspaces.getAvailable();
  
  if (!booking) return;
  
  const content = `
    <form id="edit-booking-form" class="space-y-4">
      <div>
        <label class="label" for="edit-workspace">Workspace</label>
        <select id="edit-workspace" class="select" required>
          ${workspaces.map(ws => `
            <option value="${ws.id}" ${ws.id === booking.workspaceId ? 'selected' : ''}>
              ${ws.name} (${ws.type} - ${ws.capacity} seats)
            </option>
          `).join('')}
        </select>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="label" for="edit-date">Date</label>
          <input type="date" id="edit-date" class="input" value="${booking.date}" required>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="label" for="edit-start">Start</label>
            <input type="time" id="edit-start" class="input" value="${booking.startTime}" required>
          </div>
          <div>
            <label class="label" for="edit-end">End</label>
            <input type="time" id="edit-end" class="input" value="${booking.endTime}" required>
          </div>
        </div>
      </div>
      
      <div>
        <label class="label" for="edit-reason">Reason</label>
        <textarea id="edit-reason" class="input" rows="3" required>${booking.reason}</textarea>
      </div>
      
      <div class="flex justify-end gap-3 pt-4">
        <button type="button" id="cancel-edit" class="btn btn-secondary">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Changes</button>
      </div>
    </form>
  `;
  
  openModal({
    title: 'Edit Booking',
    content,
    size: 'md'
  });
  
  document.getElementById('cancel-edit')?.addEventListener('click', closeModal);
  
  document.getElementById('edit-booking-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const workspaceId = document.getElementById('edit-workspace').value;
    const workspace = db.workspaces.getById(workspaceId);
    
    const updatedBooking = {
      workspaceId,
      workspaceName: workspace.name,
      date: document.getElementById('edit-date').value,
      startTime: document.getElementById('edit-start').value,
      endTime: document.getElementById('edit-end').value,
      reason: document.getElementById('edit-reason').value
    };
    
    // Validate time
    if (updatedBooking.startTime >= updatedBooking.endTime) {
      showToast('End time must be after start time', 'error');
      return;
    }
    
    try {
      // Check for duplicates (excluding current booking)
      const allBookings = db.bookings.getAll().filter(b => b.id !== bookingId);
      const duplicate = allBookings.find(b => 
        b.workspaceId === updatedBooking.workspaceId &&
        b.date === updatedBooking.date &&
        b.status !== 'Cancelled' &&
        b.status !== 'Rejected' &&
        ((updatedBooking.startTime >= b.startTime && updatedBooking.startTime < b.endTime) ||
         (updatedBooking.endTime > b.startTime && updatedBooking.endTime <= b.endTime))
      );
      
      if (duplicate) {
        showToast('This workspace is already booked for the selected time slot', 'error');
        return;
      }
      
      db.bookings.update(bookingId, updatedBooking);
      showToast('Booking updated successfully', 'success');
      closeModal();
      
      const user = authService.getCurrentUser();
      updateBookingsTable(user.id);
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}
