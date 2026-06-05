import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { icons } from '../utils/icons.js';
import { formatDate, calculateHours } from '../utils/helpers.js';
import { navigate } from '../router/index.js';

export function renderAdminDashboard() {
  const bookings = db.bookings.getAll();
  const workspaces = db.workspaces.getAll();
  const users = db.users.getAll();
  
  // Calculate stats
  const pendingCount = bookings.filter(b => b.status === 'Pending').length;
  const approvedCount = bookings.filter(b => b.status === 'Approved').length;
  const totalBookings = bookings.length;
  const totalWorkspaces = workspaces.length;
  const availableWorkspaces = workspaces.filter(w => w.status === 'Available').length;
  
  // Calculate total hours and revenue
  let totalHours = 0;
  let totalRevenue = 0;
  
  bookings.filter(b => b.status === 'Approved').forEach(booking => {
    const workspace = workspaces.find(w => w.id === booking.workspaceId);
    const hours = calculateHours(booking.startTime, booking.endTime);
    totalHours += hours;
    if (workspace) {
      totalRevenue += hours * workspace.hourlyRate;
    }
  });
  
  // Recent pending bookings
  const recentPending = bookings
    .filter(b => b.status === 'Pending')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  
  // Most booked workspaces
  const workspaceBookings = {};
  bookings.forEach(b => {
    if (b.status !== 'Cancelled' && b.status !== 'Rejected') {
      workspaceBookings[b.workspaceId] = (workspaceBookings[b.workspaceId] || 0) + 1;
    }
  });
  
  const topWorkspaces = Object.entries(workspaceBookings)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([id, count]) => ({
      workspace: workspaces.find(w => w.id === id),
      count
    }))
    .filter(item => item.workspace);
  
  const content = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-8 animate-fadeIn">
        <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">Admin Dashboard</h1>
        <p class="text-secondary-500 dark:text-secondary-400 mt-1">Overview of workspace bookings and management</p>
      </div>
      
      <!-- Stats Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.05s">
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
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.1s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value text-amber-600 dark:text-amber-400">${pendingCount}</p>
              <p class="stat-label">Pending Approval</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
              ${icons.clock}
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.15s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value">${availableWorkspaces}/${totalWorkspaces}</p>
              <p class="stat-label">Available Spaces</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              ${icons.building}
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.2s">
          <div class="flex items-center justify-between">
            <div>
              <p class="stat-value">${users.filter(u => u.role !== 'admin').length}</p>
              <p class="stat-label">Active Users</p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center text-secondary-600 dark:text-secondary-400">
              ${icons.users}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Revenue and Hours -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.25s">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div>
              <p class="text-3xl font-bold text-secondary-900 dark:text-white">$${totalRevenue.toLocaleString()}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-400">Total Revenue (Approved)</p>
            </div>
          </div>
        </div>
        
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.3s">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white shadow-lg">
              ${icons.clock}
            </div>
            <div>
              <p class="text-3xl font-bold text-secondary-900 dark:text-white">${totalHours.toLocaleString()}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-400">Total Hours Booked</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Pending Bookings & Top Workspaces -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Pending Bookings -->
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.35s">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-secondary-900 dark:text-white">Pending Approval</h2>
            <a href="#" data-route="/admin/bookings" class="text-sm text-primary-600 dark:text-primary-400 hover:underline nav-link">View all</a>
          </div>
          
          ${recentPending.length > 0 ? `
            <div class="space-y-3">
              ${recentPending.map(booking => `
                <div class="flex items-center gap-4 p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50 border border-secondary-100 dark:border-secondary-700">
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm">
                    ${booking.userName.charAt(0)}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-medium text-secondary-900 dark:text-white truncate">${booking.workspaceName}</p>
                    <p class="text-sm text-secondary-500 dark:text-secondary-400">${booking.userName} • ${formatDate(booking.date)}</p>
                  </div>
                  <span class="badge badge-pending">Pending</span>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="text-center py-8">
              <div class="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
                ${icons.check}
              </div>
              <p class="text-secondary-600 dark:text-secondary-400">All caught up! No pending bookings.</p>
            </div>
          `}
        </div>
        
        <!-- Top Workspaces -->
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.4s">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-secondary-900 dark:text-white">Most Popular Spaces</h2>
            <a href="#" data-route="/admin/workspaces" class="text-sm text-primary-600 dark:text-primary-400 hover:underline nav-link">Manage</a>
          </div>
          
          ${topWorkspaces.length > 0 ? `
            <div class="space-y-4">
              ${topWorkspaces.map((item, idx) => {
                const maxCount = topWorkspaces[0].count;
                const percentage = Math.round((item.count / maxCount) * 100);
                return `
                  <div>
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center gap-3">
                        <span class="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xs font-bold text-primary-600 dark:text-primary-400">${idx + 1}</span>
                        <span class="font-medium text-secondary-900 dark:text-white">${item.workspace.name}</span>
                      </div>
                      <span class="text-sm text-secondary-500 dark:text-secondary-400">${item.count} bookings</span>
                    </div>
                    <div class="h-2 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
                      <div class="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500" style="width: ${percentage}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="text-center py-8">
              <p class="text-secondary-600 dark:text-secondary-400">No booking data available yet.</p>
            </div>
          `}
        </div>
      </div>
      
      <!-- Quick Actions -->
      <div class="mt-8 card p-6 animate-fadeIn" style="animation-delay: 0.45s">
        <h2 class="text-lg font-semibold text-secondary-900 dark:text-white mb-4">Quick Actions</h2>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button data-route="/admin/bookings" class="nav-link p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 dark:hover:border-primary-700 transition-all text-left">
            <div class="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-3">
              ${icons.calendar}
            </div>
            <p class="font-medium text-secondary-900 dark:text-white">All Bookings</p>
            <p class="text-xs text-secondary-500 dark:text-secondary-400">View & manage</p>
          </button>
          
          <button data-route="/admin/workspaces" class="nav-link p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all text-left">
            <div class="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3">
              ${icons.building}
            </div>
            <p class="font-medium text-secondary-900 dark:text-white">Workspaces</p>
            <p class="text-xs text-secondary-500 dark:text-secondary-400">Manage spaces</p>
          </button>
          
          <button data-route="/admin/statistics" class="nav-link p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-amber-50 dark:hover:bg-amber-900/20 hover:border-amber-300 dark:hover:border-amber-700 transition-all text-left">
            <div class="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-3">
              ${icons.chart}
            </div>
            <p class="font-medium text-secondary-900 dark:text-white">Statistics</p>
            <p class="text-xs text-secondary-500 dark:text-secondary-400">View analytics</p>
          </button>
          
          <button data-route="/admin/bookings?status=Pending" class="nav-link p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-300 dark:hover:border-red-700 transition-all text-left">
            <div class="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400 mb-3">
              ${icons.clock}
            </div>
            <p class="font-medium text-secondary-900 dark:text-white">Pending (${pendingCount})</p>
            <p class="text-xs text-secondary-500 dark:text-secondary-400">Review requests</p>
          </button>
        </div>
      </div>
    </div>
  `;
  
  renderLayout(content, '/admin');
  
  // Setup navigation
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const route = link.getAttribute('data-route');
      if (route) navigate(route);
    });
  });
}
