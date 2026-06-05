import { authService } from '../services/auth.js';

// Route configuration
const routes = new Map();
let currentRoute = null;
let notFoundHandler = null;

// Middleware stack
const middlewares = [];

// Register a route
export function route(path, handler, options = {}) {
  routes.set(path, { handler, options });
}

// Register middleware
export function use(middleware) {
  middlewares.push(middleware);
}

// Set 404 handler
export function setNotFoundHandler(handler) {
  notFoundHandler = handler;
}

// Navigate to a route
export function navigate(path, replace = false) {
  if (replace) {
    window.history.replaceState({}, '', `#${path}`);
  } else {
    window.history.pushState({}, '', `#${path}`);
  }
  handleRoute();
}

// Get current path
export function getCurrentPath() {
  return window.location.hash.slice(1) || '/';
}

// Parse route params
function matchRoute(path) {
  for (const [routePath, routeConfig] of routes) {
    const routeParts = routePath.split('/');
    const pathParts = path.split('/');
    
    if (routeParts.length !== pathParts.length) continue;
    
    const params = {};
    let matches = true;
    
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        params[routeParts[i].slice(1)] = pathParts[i];
      } else if (routeParts[i] !== pathParts[i]) {
        matches = false;
        break;
      }
    }
    
    if (matches) {
      return { routeConfig, params };
    }
  }
  
  return null;
}

// Auth guard middleware
export function authGuard(context, next) {
  if (!authService.isAuthenticated()) {
    navigate('/login', true);
    return false;
  }
  return next();
}

// Admin guard middleware
export function adminGuard(context, next) {
  if (!authService.isAdmin()) {
    import('../components/toast.js').then(({ showToast }) => {
      showToast('Access Denied: Admin privileges required', 'error');
    });
    navigate('/dashboard', true);
    return false;
  }
  return next();
}

// Guest only middleware (for login page)
export function guestGuard(context, next) {
  if (authService.isAuthenticated()) {
    const user = authService.getCurrentUser();
    navigate(user.role === 'admin' ? '/admin' : '/dashboard', true);
    return false;
  }
  return next();
}

// Handle current route
async function handleRoute() {
  const path = getCurrentPath();
  const matched = matchRoute(path);
  
  if (!matched) {
    if (notFoundHandler) {
      notFoundHandler();
    } else {
      navigate('/login', true);
    }
    return;
  }
  
  const { routeConfig, params } = matched;
  const context = { path, params };
  
  // Run global middlewares
  for (const middleware of middlewares) {
    const continueExecution = await new Promise(resolve => {
      middleware(context, () => resolve(true)) || resolve(false);
    });
    if (!continueExecution) return;
  }
  
  // Run route-specific guards
  const guards = routeConfig.options.guards || [];
  for (const guard of guards) {
    const continueExecution = await new Promise(resolve => {
      guard(context, () => resolve(true)) || resolve(false);
    });
    if (!continueExecution) return;
  }
  
  // Execute route handler
  currentRoute = path;
  routeConfig.handler(params);
}

// Initialize router
export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('load', handleRoute);
  
  // Handle initial route
  if (!window.location.hash) {
    window.location.hash = '#/login';
  } else {
    handleRoute();
  }
}

// Link click handler helper
export function handleLinkClick(e) {
  const link = e.target.closest('[data-route]');
  if (link) {
    e.preventDefault();
    const path = link.getAttribute('data-route');
    navigate(path);
  }
}
