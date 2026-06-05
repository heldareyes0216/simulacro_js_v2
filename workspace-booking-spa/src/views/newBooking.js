import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { authService } from '../services/auth.js';
import { icons } from '../utils/icons.js';
import { formatTime, calculateHours } from '../utils/helpers.js';
import { showToast } from '../components/toast.js';
import { navigate } from '../router/index.js';

export function renderNewBooking() {
  const workspaces = db.workspaces.getAvailable();
  const today = new Date().toISOString().split('T')[0];
  
  const content = `
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="mb-8 animate-fadeIn">
        <button id="back-btn" class="flex items-center gap-2 text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 mb-4 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Dashboard
        </button>
        <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">New Booking</h1>
        <p class="text-secondary-500 dark:text-secondary-400 mt-1">Reserve your perfect workspace</p>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Booking Form -->
        <div class="lg:col-span-2 card p-6 animate-fadeIn" style="animation-delay: 0.1s">
          <form id="booking-form" class="space-y-6">
            <!-- Workspace Selection -->
            <div>
              <label class="label">Select Workspace</label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="workspace-options">
                ${workspaces.map((ws, idx) => `
                  <label class="workspace-option cursor-pointer">
                    <input type="radio" name="workspace" value="${ws.id}" class="hidden peer" ${idx === 0 ? 'checked' : ''}>
                    <div class="p-4 rounded-xl border-2 border-secondary-200 dark:border-secondary-700 peer-checked:border-primary-500 peer-checked:bg-primary-50 dark:peer-checked:bg-primary-900/20 transition-all hover:border-secondary-300 dark:hover:border-secondary-600">
                      <div class="flex items-start justify-between mb-2">
                        <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                          ${getWorkspaceTypeIcon(ws.type)}
                        </div>
                        <span class="text-sm font-semibold text-primary-600 dark:text-primary-400">$${ws.hourlyRate}/hr</span>
                      </div>
                      <h3 class="font-semibold text-secondary-900 dark:text-white">${ws.name}</h3>
                      <p class="text-sm text-secondary-500 dark:text-secondary-400">${ws.type} • ${ws.capacity} seats</p>
                      <p class="text-xs text-secondary-400 dark:text-secondary-500 mt-2 flex items-center gap-1">
                        ${icons.location} ${ws.location}
                      </p>
                    </div>
                  </label>
                `).join('')}
              </div>
            </div>
            
            <!-- Date & Time -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="label" for="booking-date">Date</label>
                <input type="date" id="booking-date" class="input" min="${today}" value="${today}" required>
              </div>
              <div>
                <label class="label" for="start-time">Start Time</label>
                <input type="time" id="start-time" class="input" value="09:00" required>
              </div>
              <div>
                <label class="label" for="end-time">End Time</label>
                <input type="time" id="end-time" class="input" value="17:00" required>
              </div>
            </div>
            
            <!-- Reason -->
            <div>
              <label class="label" for="reason">Reason / Purpose</label>
              <textarea 
                id="reason" 
                class="input" 
                rows="4" 
                placeholder="Describe the purpose of your booking..."
                required
              ></textarea>
            </div>
            
            <div id="form-error" class="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm hidden"></div>
            
            <button type="submit" class="btn btn-primary w-full btn-lg">
              ${icons.check}
              Submit Booking Request
            </button>
          </form>
        </div>
        
        <!-- Booking Summary -->
        <div class="card p-6 h-fit animate-fadeIn" style="animation-delay: 0.2s">
          <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-4">Booking Summary</h3>
          <div id="booking-summary" class="space-y-4">
            <!-- Will be populated dynamically -->
          </div>
        </div>
      </div>
    </div>
  `;
  
  renderLayout(content, '/book');
  setupNewBookingListeners(workspaces);
  updateBookingSummary(workspaces);
}

function getWorkspaceTypeIcon(type) {
  switch (type) {
    case 'Meeting Room': return icons.meeting;
    case 'Auditorium': return icons.auditorium;
    case 'Coworking': return icons.coworking;
    default: return icons.office;
  }
}

function updateBookingSummary(workspaces) {
  const selectedWorkspace = document.querySelector('input[name="workspace"]:checked')?.value;
  const workspace = workspaces.find(w => w.id === selectedWorkspace);
  const date = document.getElementById('booking-date')?.value;
  const startTime = document.getElementById('start-time')?.value;
  const endTime = document.getElementById('end-time')?.value;
  
  const hours = calculateHours(startTime, endTime);
  const estimatedCost = workspace ? (hours * workspace.hourlyRate).toFixed(2) : '0.00';
  
  const summaryEl = document.getElementById('booking-summary');
  if (!summaryEl) return;
  
  summaryEl.innerHTML = `
    <div class="p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
      <p class="text-sm text-secondary-500 dark:text-secondary-400 mb-1">Workspace</p>
      <p class="font-medium text-secondary-900 dark:text-white">${workspace?.name || 'Select a workspace'}</p>
    </div>
    
    <div class="p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
      <p class="text-sm text-secondary-500 dark:text-secondary-400 mb-1">Date & Time</p>
      <p class="font-medium text-secondary-900 dark:text-white">${date ? new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '-'}</p>
      <p class="text-sm text-secondary-600 dark:text-secondary-400">${formatTime(startTime)} - ${formatTime(endTime)}</p>
    </div>
    
    <div class="p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
      <p class="text-sm text-secondary-500 dark:text-secondary-400 mb-1">Duration</p>
      <p class="font-medium text-secondary-900 dark:text-white">${hours > 0 ? `${hours} hour${hours !== 1 ? 's' : ''}` : '-'}</p>
    </div>
    
    <div class="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
      <p class="text-sm text-primary-600 dark:text-primary-400 mb-1">Estimated Cost</p>
      <p class="text-2xl font-bold text-primary-700 dark:text-primary-300">$${estimatedCost}</p>
      <p class="text-xs text-primary-500 dark:text-primary-400 mt-1">${workspace ? `$${workspace.hourlyRate}/hour` : ''}</p>
    </div>
    
    <div class="text-xs text-secondary-500 dark:text-secondary-400 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
      <p class="font-medium text-amber-700 dark:text-amber-400 mb-1">Note:</p>
      <p>Your booking will be submitted for approval. You&apos;ll be notified once it&apos;s reviewed.</p>
    </div>
  `;
}

function setupNewBookingListeners(workspaces) {
  // Back button
  document.getElementById('back-btn')?.addEventListener('click', () => {
    navigate('/dashboard');
  });
  
  // Workspace selection
  document.querySelectorAll('input[name="workspace"]').forEach(input => {
    input.addEventListener('change', () => updateBookingSummary(workspaces));
  });
  
  // Date/time changes
  ['booking-date', 'start-time', 'end-time'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => updateBookingSummary(workspaces));
  });
  
  // Form submission
  document.getElementById('booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const user = authService.getCurrentUser();
    const workspaceId = document.querySelector('input[name="workspace"]:checked')?.value;
    const workspace = workspaces.find(w => w.id === workspaceId);
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const reason = document.getElementById('reason').value.trim();
    
    // Validation
    const errorEl = document.getElementById('form-error');
    
    if (!workspaceId) {
      errorEl.textContent = 'Please select a workspace';
      errorEl.classList.remove('hidden');
      return;
    }
    
    if (!date || !startTime || !endTime) {
      errorEl.textContent = 'Please fill in all date and time fields';
      errorEl.classList.remove('hidden');
      return;
    }
    
    if (startTime >= endTime) {
      errorEl.textContent = 'End time must be after start time';
      errorEl.classList.remove('hidden');
      return;
    }
    
    if (!reason || reason.length < 10) {
      errorEl.textContent = 'Please provide a reason (at least 10 characters)';
      errorEl.classList.remove('hidden');
      return;
    }
    
    errorEl.classList.add('hidden');
    
    try {
      db.bookings.create({
        userId: user.id,
        userName: user.name,
        workspaceId,
        workspaceName: workspace.name,
        date,
        startTime,
        endTime,
        reason,
        status: 'Pending'
      });
      
      showToast('Booking submitted successfully! Awaiting approval.', 'success');
      navigate('/bookings');
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}
