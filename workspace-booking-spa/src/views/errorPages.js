import { renderLayout } from '../components/layout.js';
import { icons } from '../utils/icons.js';
import { navigate } from '../router/index.js';
import { authService } from '../services/auth.js';

export function renderAccessDenied() {
  const content = `
    <div class="min-h-[60vh] flex items-center justify-center">
      <div class="text-center animate-fadeIn">
        <div class="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500">
            <circle cx="12" cy="12" r="10"/>
            <path d="m4.9 4.9 14.2 14.2"/>
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-secondary-900 dark:text-white mb-2">Access Denied</h1>
        <p class="text-secondary-500 dark:text-secondary-400 mb-8 max-w-md mx-auto">
          You don&apos;t have permission to access this page. Please contact your administrator if you believe this is an error.
        </p>
        <button id="go-back" class="btn btn-primary">
          Go to Dashboard
        </button>
      </div>
    </div>
  `;
  
  renderLayout(content, '');
  
  document.getElementById('go-back')?.addEventListener('click', () => {
    const user = authService.getCurrentUser();
    navigate(user?.role === 'admin' ? '/admin' : '/dashboard');
  });
}

export function renderNotFound() {
  const content = `
    <div class="min-h-[60vh] flex items-center justify-center">
      <div class="text-center animate-fadeIn">
        <div class="text-8xl font-bold text-secondary-200 dark:text-secondary-700 mb-4">404</div>
        <h1 class="text-2xl font-bold text-secondary-900 dark:text-white mb-2">Page Not Found</h1>
        <p class="text-secondary-500 dark:text-secondary-400 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <button id="go-home" class="btn btn-primary">
          Go to Home
        </button>
      </div>
    </div>
  `;
  
  renderLayout(content, '');
  
  document.getElementById('go-home')?.addEventListener('click', () => {
    const user = authService.getCurrentUser();
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      navigate('/login');
    }
  });
}
