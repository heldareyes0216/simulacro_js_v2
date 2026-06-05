import './styles/main.css';
import { db } from './services/database.js';
import { 
  route, 
  initRouter, 
  authGuard, 
  adminGuard, 
  guestGuard,
  setNotFoundHandler 
} from './router/index.js';

// Import views
import { renderLoginPage } from './views/login.js';
import { renderUserDashboard } from './views/userDashboard.js';
import { renderUserBookings } from './views/userBookings.js';
import { renderNewBooking } from './views/newBooking.js';
import { renderAdminDashboard } from './views/adminDashboard.js';
import { renderAdminBookings } from './views/adminBookings.js';
import { renderAdminWorkspaces } from './views/adminWorkspaces.js';
import { renderAdminStatistics } from './views/adminStatistics.js';
import { renderNotFound, renderAccessDenied } from './views/errorPages.js';

// Initialize database with seed data
db.init();

// Apply saved dark mode preference
if (db.darkMode.get()) {
  document.documentElement.classList.add('dark');
}

// ============================================
// ROUTE DEFINITIONS
// ============================================

// Public routes
route('/login', renderLoginPage, { guards: [guestGuard] });

// User routes (authenticated)
route('/dashboard', renderUserDashboard, { guards: [authGuard] });
route('/bookings', renderUserBookings, { guards: [authGuard] });
route('/book', renderNewBooking, { guards: [authGuard] });

// Admin routes (admin only)
route('/admin', renderAdminDashboard, { guards: [authGuard, adminGuard] });
route('/admin/bookings', renderAdminBookings, { guards: [authGuard, adminGuard] });
route('/admin/workspaces', renderAdminWorkspaces, { guards: [authGuard, adminGuard] });
route('/admin/statistics', renderAdminStatistics, { guards: [authGuard, adminGuard] });

// Access denied route
route('/access-denied', renderAccessDenied, { guards: [authGuard] });

// Set 404 handler
setNotFoundHandler(renderNotFound);

// Initialize router
initRouter();

// Console welcome message
console.log(`
╔═══════════════════════════════════════════════╗
║     🏢 WorkSpace Pro - Booking System         ║
╠═══════════════════════════════════════════════╣
║                                               ║
║   Demo Credentials:                           ║
║   ─────────────────                           ║
║   Admin: admin@test.com / Admin123            ║
║   User:  user@test.com / User123              ║
║   User:  jane@test.com / User123              ║
║                                               ║
╚═══════════════════════════════════════════════╝
`);
