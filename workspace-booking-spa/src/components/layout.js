import { icons } from '../utils/icons.js';
import { authService } from '../services/auth.js';
import { db } from '../services/database.js';
import { navigate, handleLinkClick } from '../router/index.js';

let sidebarOpen = false;

export function renderLayout(content, activeRoute = '') {
  const user = authService.getCurrentUser();
  const isDarkMode = db.darkMode.get();
  
  if (isDarkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  
  const isAdmin = user?.role === 'admin';
  
  const adminLinks = `
    <a href="#" data-route="/admin" class="sidebar-link ${activeRoute === '/admin' ? 'active' : ''}">
      ${icons.dashboard}
      <span>Dashboard</span>
    </a>
    <a href="#" data-route="/admin/bookings" class="sidebar-link ${activeRoute === '/admin/bookings' ? 'active' : ''}">
      ${icons.calendar}
      <span>All Bookings</span>
    </a>
    <a href="#" data-route="/admin/workspaces" class="sidebar-link ${activeRoute === '/admin/workspaces' ? 'active' : ''}">
      ${icons.building}
      <span>Workspaces</span>
    </a>
    <a href="#" data-route="/admin/statistics" class="sidebar-link ${activeRoute === '/admin/statistics' ? 'active' : ''}">
      ${icons.chart}
      <span>Statistics</span>
    </a>
  `;
  
  const userLinks = `
    <a href="#" data-route="/dashboard" class="sidebar-link ${activeRoute === '/dashboard' ? 'active' : ''}">
      ${icons.dashboard}
      <span>Dashboard</span>
    </a>
    <a href="#" data-route="/bookings" class="sidebar-link ${activeRoute === '/bookings' ? 'active' : ''}">
      ${icons.calendar}
      <span>My Bookings</span>
    </a>
    <a href="#" data-route="/book" class="sidebar-link ${activeRoute === '/book' ? 'active' : ''}">
      ${icons.plus}
      <span>New Booking</span>
    </a>
  `;
  
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen flex">
      <!-- Mobile Menu Button -->
      <button id="mobile-menu-btn" class="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-secondary-800 shadow-lg border border-secondary-200 dark:border-secondary-700">
        ${icons.menu}
      </button>
      
      <!-- Sidebar Overlay (Mobile) -->
      <div id="sidebar-overlay" class="fixed inset-0 bg-black/50 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}"></div>
      
      <!-- Sidebar -->
      <aside id="sidebar" class="fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-secondary-800 border-r border-secondary-200 dark:border-secondary-700 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 flex flex-col">
        <!-- Logo -->
        <div class="p-6 border-b border-secondary-200 dark:border-secondary-700">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              W
            </div>
            <div>
              <h1 class="text-lg font-bold text-secondary-900 dark:text-white">WorkSpace Pro</h1>
              <p class="text-xs text-secondary-500 dark:text-secondary-400">Booking System</p>
            </div>
          </div>
        </div>
        
        <!-- Navigation -->
        <nav class="flex-1 p-4 space-y-1" id="nav-links">
          ${isAdmin ? adminLinks : userLinks}
        </nav>
        
        <!-- User Section -->
        <div class="p-4 border-t border-secondary-200 dark:border-secondary-700">
          <div class="flex items-center gap-3 mb-4 px-2">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold shadow">
              ${user?.avatar || 'U'}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-secondary-900 dark:text-white truncate">${user?.name || 'User'}</p>
              <p class="text-xs text-secondary-500 dark:text-secondary-400 capitalize">${user?.role || 'user'}</p>
            </div>
          </div>
          
          <div class="flex gap-2">
            <button id="theme-toggle" class="flex-1 btn btn-ghost justify-center" title="Toggle Dark Mode">
              ${isDarkMode ? icons.sun : icons.moon}
            </button>
            <button id="logout-btn" class="flex-1 btn btn-ghost justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="Logout">
              ${icons.logout}
            </button>
          </div>
        </div>
      </aside>
      
      <!-- Main Content -->
      <main class="flex-1 min-h-screen bg-secondary-50 dark:bg-secondary-900 lg:pl-0 pt-16 lg:pt-0">
        <div class="p-4 lg:p-8">
          ${content}
        </div>
      </main>
    </div>
  `;
  
  // Event Listeners
  setupLayoutListeners();
}

function setupLayoutListeners() {
  // Navigation links
  document.getElementById('nav-links')?.addEventListener('click', handleLinkClick);
  
  // Mobile menu
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    sidebarOpen = true;
    document.getElementById('sidebar').classList.remove('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.remove('hidden');
  });
  
  document.getElementById('sidebar-overlay')?.addEventListener('click', () => {
    sidebarOpen = false;
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
  });
  
  // Theme toggle
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    db.darkMode.set(isDark);
    // Re-render just the icon
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.innerHTML = isDark ? icons.sun : icons.moon;
    }
  });
  
  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    authService.logout();
    navigate('/login', true);
  });
}
