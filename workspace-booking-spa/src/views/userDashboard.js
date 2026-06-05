import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { authService } from '../services/auth.js';
import { icons } from '../utils/icons.js';
import { formatDate, formatTime } from '../utils/helpers.js';
import { navigate } from '../router/index.js';

export function renderUserDashboard() {
  const user = authService.getCurrentUser();
  const bookings = db.bookings.getByUserId(user.id);
  const workspaces = db.workspaces.getAll();
  
  // Calculate stats
  const pendingCount = bookings.filter(b => b.status === 'Pending').length;
  const approvedCount = bookings.filter(b => b.status === 'Approved').length;
  const totalBookings = bookings.length;
  
  // Get upcoming bookings (approved ones with future dates)
  const today = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings
    .filter(b => b.status === 'Approved' && b.date >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);
  
  const content = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-8 animate-fadeIn">
        <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">
          Welcome back, ${user.name.split(' ')[0]}! 👋
        </h1>
        <p class="text-secondary-500 dark:text-secondary-400 mt-1">
          Manage your workspace bookings and reservations
        </p>
      </div>
      
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.1s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value">${totalBookings}</p>
              <p class="stat-label">Total Bookings</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
              ${icons.calendar}
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.15s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value">${pendingCount}</p>
              <p class="stat-label">Pending</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
              ${icons.clock}
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.2s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value">${approvedCount}</p>
              <p class="stat-label">Approved</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              ${icons.check}
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.25s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value">${workspaces.filter(w => w.status === 'Available').length}</p>
              <p class="stat-label">Available Spaces</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center text-secondary-600 dark:text-secondary-400">
              ${icons.building}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Quick Actions & Upcoming Bookings -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Quick Actions -->
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.3s">
          <h2 class="text-lg font-semibold text-secondary-900 dark:text-white mb-4">Quick Actions</h2>
          <div class="space-y-3">
            <button data-route="/book" class="quick-action w-full flex items-center gap-3 p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 dark:hover:border-primary-700 transition-all group">
              <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 group-hover:scale-110 transition-transform">
                ${icons.plus}
              </div>
              <div class="text-left">
                <p class="font-medium text-secondary-900 dark:text-white">New Booking</p>
                <p class="text-xs text-secondary-500 dark:text-secondary-400">Reserve a workspace</p>
              </div>
            </button>
            
            <button data-route="/bookings" class="quick-action w-full flex items-center gap-3 p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-800 hover:border-secondary-300 dark:hover:border-secondary-600 transition-all group">
              <div class="w-10 h-10 rounded-lg bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center text-secondary-600 dark:text-secondary-400 group-hover:scale-110 transition-transform">
                ${icons.calendar}
              </div>
              <div class="text-left">
                <p class="font-medium text-secondary-900 dark:text-white">View All</p>
                <p class="text-xs text-secondary-500 dark:text-secondary-400">See all your bookings</p>
              </div>
            </button>
          </div>
        </div>
        
        <!-- Upcoming Bookings -->
        <div class="lg:col-span-2 card p-6 animate-fadeIn" style="animation-delay: 0.35s">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-secondary-900 dark:text-white">Upcoming Bookings</h2>
            <a href="#" data-route="/bookings" class="text-sm text-primary-600 dark:text-primary-400 hover:underline">View all</a>
          </div>
          
          ${upcomingBookings.length > 0 ? `
            <div class="space-y-3">
              ${upcomingBookings.map(booking => `
                <div class="flex items-center gap-4 p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50 border border-secondary-100 dark:border-secondary-700">
                  <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white">
                    ${getWorkspaceIcon(booking.workspaceName)}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-medium text-secondary-900 dark:text-white truncate">${booking.workspaceName}</p>
                    <p class="text-sm text-secondary-500 dark:text-secondary-400">
                      ${formatDate(booking.date)} • ${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}
                    </p>
                  </div>
                  <span class="badge badge-approved">${booking.status}</span>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="text-center py-8">
              <div class="w-16 h-16 rounded-full bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center mx-auto mb-4">
                ${icons.calendar}
              </div>
              <p class="text-secondary-600 dark:text-secondary-400 mb-4">No upcoming bookings</p>
              <button data-route="/book" class="btn btn-primary btn-sm quick-action">
                ${icons.plus}
                Book a Workspace
              </button>
            </div>
          `}
        </div>
      </div>
      
      <!-- Available Workspaces Preview -->
      <div class="mt-8 card p-6 animate-fadeIn" style="animation-delay: 0.4s">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-semibold text-secondary-900 dark:text-white">Available Workspaces</h2>
        </div>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${workspaces.filter(w => w.status === 'Available').slice(0, 3).map(ws => `
            <div class="p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:shadow-md transition-all">
              <div class="flex items-start justify-between mb-3">
                <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                  ${getWorkspaceTypeIcon(ws.type)}
                </div>
                <span class="text-sm font-semibold text-primary-600 dark:text-primary-400">$${ws.hourlyRate}/hr</span>
              </div>
              <h3 class="font-semibold text-secondary-900 dark:text-white">${ws.name}</h3>
              <p class="text-sm text-secondary-500 dark:text-secondary-400 mt-1">${ws.type} • ${ws.capacity} seats</p>
              <p class="text-xs text-secondary-400 dark:text-secondary-500 mt-2 flex items-center gap-1">
                ${icons.location} ${ws.location}
              </p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  
  renderLayout(content, '/dashboard');
  
  // Setup quick action listeners
  document.querySelectorAll('.quick-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const route = btn.getAttribute('data-route');
      if (route) navigate(route);
    });
  });
  
  document.querySelectorAll('[data-route]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const route = link.getAttribute('data-route');
      if (route) navigate(route);
    });
  });
}

function getWorkspaceIcon(name) {
  if (name.toLowerCase().includes('conference') || name.toLowerCase().includes('meeting')) {
    return icons.meeting;
  } else if (name.toLowerCase().includes('auditorium')) {
    return icons.auditorium;
  } else if (name.toLowerCase().includes('coworking') || name.toLowerCase().includes('hub')) {
    return icons.coworking;
  }
  return icons.office;
}

function getWorkspaceTypeIcon(type) {
  switch (type) {
    case 'Meeting Room': return icons.meeting;
    case 'Auditorium': return icons.auditorium;
    case 'Coworking': return icons.coworking;
    default: return icons.office;
  }
}
