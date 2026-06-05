import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { icons } from '../utils/icons.js';
import { calculateHours, formatDate } from '../utils/helpers.js';

export function renderAdminStatistics() {
  const bookings = db.bookings.getAll();
  const workspaces = db.workspaces.getAll();
  const users = db.users.getAll().filter(u => u.role !== 'admin');
  
  // Calculate comprehensive stats
  const stats = calculateStatistics(bookings, workspaces, users);
  
  const content = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-8 animate-fadeIn">
        <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">Statistics & Analytics</h1>
        <p class="text-secondary-500 dark:text-secondary-400 mt-1">Comprehensive overview of workspace usage and performance</p>
      </div>
      
      <!-- Key Metrics -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.05s">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div>
              <p class="text-2xl font-bold text-secondary-900 dark:text-white">$${stats.totalRevenue.toLocaleString()}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-400">Total Revenue</p>
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.1s">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white shadow-lg">
              ${icons.clock}
            </div>
            <div>
              <p class="text-2xl font-bold text-secondary-900 dark:text-white">${stats.totalHours.toLocaleString()}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-400">Hours Booked</p>
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.15s">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white shadow-lg">
              ${icons.calendar}
            </div>
            <div>
              <p class="text-2xl font-bold text-secondary-900 dark:text-white">${stats.totalBookings}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-400">Total Bookings</p>
            </div>
          </div>
        </div>
        
        <div class="stat-card animate-fadeIn" style="animation-delay: 0.2s">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
              ${icons.users}
            </div>
            <div>
              <p class="text-2xl font-bold text-secondary-900 dark:text-white">${stats.activeUsers}</p>
              <p class="text-sm text-secondary-500 dark:text-secondary-400">Active Users</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Booking Status Breakdown & Most Active Room -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <!-- Status Breakdown -->
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.25s">
          <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-6">Booking Status Breakdown</h3>
          <div class="space-y-4">
            ${renderStatusBar('Approved', stats.approved, stats.totalBookings, 'emerald')}
            ${renderStatusBar('Pending', stats.pending, stats.totalBookings, 'amber')}
            ${renderStatusBar('Rejected', stats.rejected, stats.totalBookings, 'red')}
            ${renderStatusBar('Cancelled', stats.cancelled, stats.totalBookings, 'gray')}
          </div>
        </div>
        
        <!-- Most Active Room -->
        <div class="card p-6 animate-fadeIn" style="animation-delay: 0.3s">
          <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-6">Most Active Workspace</h3>
          ${stats.mostActiveRoom ? `
            <div class="text-center">
              <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mx-auto mb-4 text-white shadow-xl">
                ${icons.building}
              </div>
              <h4 class="text-xl font-bold text-secondary-900 dark:text-white">${stats.mostActiveRoom.name}</h4>
              <p class="text-secondary-500 dark:text-secondary-400">${stats.mostActiveRoom.type}</p>
              <div class="mt-4 grid grid-cols-3 gap-4">
                <div class="p-3 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
                  <p class="text-2xl font-bold text-primary-600 dark:text-primary-400">${stats.mostActiveRoom.bookings}</p>
                  <p class="text-xs text-secondary-500 dark:text-secondary-400">Bookings</p>
                </div>
                <div class="p-3 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
                  <p class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">${stats.mostActiveRoom.hours}</p>
                  <p class="text-xs text-secondary-500 dark:text-secondary-400">Hours</p>
                </div>
                <div class="p-3 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
                  <p class="text-2xl font-bold text-amber-600 dark:text-amber-400">$${stats.mostActiveRoom.revenue}</p>
                  <p class="text-xs text-secondary-500 dark:text-secondary-400">Revenue</p>
                </div>
              </div>
            </div>
          ` : `
            <div class="text-center py-8 text-secondary-500 dark:text-secondary-400">
              No booking data available yet
            </div>
          `}
        </div>
      </div>
      
      <!-- Workspace Performance -->
      <div class="card p-6 animate-fadeIn" style="animation-delay: 0.35s">
        <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-6">Workspace Performance</h3>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Workspace</th>
                <th>Type</th>
                <th>Bookings</th>
                <th>Hours</th>
                <th>Revenue</th>
                <th>Utilization</th>
              </tr>
            </thead>
            <tbody>
              ${renderWorkspacePerformanceRows(stats.workspaceStats)}
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- User Activity -->
      <div class="card p-6 mt-6 animate-fadeIn" style="animation-delay: 0.4s">
        <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-6">User Activity</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${renderUserActivityCards(stats.userStats)}
        </div>
      </div>
      
      <!-- Recent Activity -->
      <div class="card p-6 mt-6 animate-fadeIn" style="animation-delay: 0.45s">
        <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-6">Recent Bookings</h3>
        <div class="space-y-3">
          ${renderRecentActivity(bookings.slice(0, 5))}
        </div>
      </div>
    </div>
  `;
  
  renderLayout(content, '/admin/statistics');
}

function calculateStatistics(bookings, workspaces, users) {
  let totalRevenue = 0;
  let totalHours = 0;
  const workspaceStats = {};
  const userStats = {};
  
  // Initialize workspace stats
  workspaces.forEach(ws => {
    workspaceStats[ws.id] = {
      name: ws.name,
      type: ws.type,
      bookings: 0,
      hours: 0,
      revenue: 0,
      hourlyRate: ws.hourlyRate
    };
  });
  
  // Initialize user stats
  users.forEach(user => {
    userStats[user.id] = {
      name: user.name,
      avatar: user.avatar,
      bookings: 0,
      hours: 0,
      spending: 0
    };
  });
  
  // Calculate stats from bookings
  bookings.filter(b => b.status === 'Approved').forEach(booking => {
    const hours = calculateHours(booking.startTime, booking.endTime);
    const workspace = workspaces.find(w => w.id === booking.workspaceId);
    const revenue = workspace ? hours * workspace.hourlyRate : 0;
    
    totalHours += hours;
    totalRevenue += revenue;
    
    if (workspaceStats[booking.workspaceId]) {
      workspaceStats[booking.workspaceId].bookings++;
      workspaceStats[booking.workspaceId].hours += hours;
      workspaceStats[booking.workspaceId].revenue += revenue;
    }
    
    if (userStats[booking.userId]) {
      userStats[booking.userId].bookings++;
      userStats[booking.userId].hours += hours;
      userStats[booking.userId].spending += revenue;
    }
  });
  
  // Find most active room
  let mostActiveRoom = null;
  let maxBookings = 0;
  
  Object.entries(workspaceStats).forEach(([id, stats]) => {
    if (stats.bookings > maxBookings) {
      maxBookings = stats.bookings;
      mostActiveRoom = {
        ...stats,
        id
      };
    }
  });
  
  // Calculate users with bookings
  const activeUsers = Object.values(userStats).filter(u => u.bookings > 0).length;
  
  return {
    totalRevenue: Math.round(totalRevenue),
    totalHours: Math.round(totalHours),
    totalBookings: bookings.length,
    approved: bookings.filter(b => b.status === 'Approved').length,
    pending: bookings.filter(b => b.status === 'Pending').length,
    rejected: bookings.filter(b => b.status === 'Rejected').length,
    cancelled: bookings.filter(b => b.status === 'Cancelled').length,
    activeUsers,
    mostActiveRoom,
    workspaceStats: Object.values(workspaceStats).sort((a, b) => b.bookings - a.bookings),
    userStats: Object.values(userStats).filter(u => u.bookings > 0).sort((a, b) => b.bookings - a.bookings)
  };
}

function renderStatusBar(label, count, total, color) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
  
  const colorClasses = {
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    gray: 'bg-secondary-400'
  };
  
  return `
    <div>
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-secondary-700 dark:text-secondary-300">${label}</span>
        <span class="text-sm text-secondary-500 dark:text-secondary-400">${count} (${percentage}%)</span>
      </div>
      <div class="h-3 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
        <div class="h-full ${colorClasses[color]} rounded-full transition-all duration-500" style="width: ${percentage}%"></div>
      </div>
    </div>
  `;
}

function renderWorkspacePerformanceRows(workspaceStats) {
  if (workspaceStats.length === 0) {
    return `<tr><td colspan="6" class="text-center py-8 text-secondary-500">No data available</td></tr>`;
  }
  
  const maxBookings = Math.max(...workspaceStats.map(w => w.bookings), 1);
  
  return workspaceStats.map(ws => {
    const utilization = Math.round((ws.bookings / maxBookings) * 100);
    return `
      <tr>
        <td>
          <p class="font-medium text-secondary-900 dark:text-white">${ws.name}</p>
        </td>
        <td>
          <span class="text-secondary-600 dark:text-secondary-400">${ws.type}</span>
        </td>
        <td>
          <span class="font-medium">${ws.bookings}</span>
        </td>
        <td>
          <span>${Math.round(ws.hours)} hrs</span>
        </td>
        <td>
          <span class="font-medium text-emerald-600 dark:text-emerald-400">$${Math.round(ws.revenue).toLocaleString()}</span>
        </td>
        <td>
          <div class="flex items-center gap-2">
            <div class="flex-1 h-2 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
              <div class="h-full bg-primary-500 rounded-full" style="width: ${utilization}%"></div>
            </div>
            <span class="text-xs text-secondary-500 w-10">${utilization}%</span>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderUserActivityCards(userStats) {
  if (userStats.length === 0) {
    return `<div class="col-span-full text-center py-8 text-secondary-500 dark:text-secondary-400">No user activity data available</div>`;
  }
  
  return userStats.map(user => `
    <div class="p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50 border border-secondary-100 dark:border-secondary-700">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium">
          ${user.avatar || user.name.charAt(0)}
        </div>
        <div>
          <p class="font-medium text-secondary-900 dark:text-white">${user.name}</p>
          <p class="text-xs text-secondary-500 dark:text-secondary-400">${user.bookings} bookings</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2 text-center">
        <div class="p-2 rounded-lg bg-white dark:bg-secondary-800">
          <p class="text-lg font-bold text-primary-600 dark:text-primary-400">${Math.round(user.hours)}</p>
          <p class="text-xs text-secondary-500">Hours</p>
        </div>
        <div class="p-2 rounded-lg bg-white dark:bg-secondary-800">
          <p class="text-lg font-bold text-emerald-600 dark:text-emerald-400">$${Math.round(user.spending)}</p>
          <p class="text-xs text-secondary-500">Spent</p>
        </div>
      </div>
    </div>
  `).join('');
}

function renderRecentActivity(bookings) {
  if (bookings.length === 0) {
    return `<div class="text-center py-8 text-secondary-500 dark:text-secondary-400">No recent activity</div>`;
  }
  
  return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(booking => `
    <div class="flex items-center gap-4 p-4 rounded-xl bg-secondary-50 dark:bg-secondary-800/50">
      <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-medium text-sm">
        ${booking.userName.charAt(0)}
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-medium text-secondary-900 dark:text-white">
          ${booking.userName} booked ${booking.workspaceName}
        </p>
        <p class="text-sm text-secondary-500 dark:text-secondary-400">
          ${formatDate(booking.date)} • ${new Date(booking.createdAt).toLocaleDateString()}
        </p>
      </div>
      <span class="badge badge-${booking.status.toLowerCase()}">${booking.status}</span>
    </div>
  `).join('');
}
