import { authService } from '../services/auth.js';
import { navigate } from '../router/index.js';
import { showToast } from '../components/toast.js';
import { icons } from '../utils/icons.js';
import { db } from '../services/database.js';

export function renderLoginPage() {
  const isDarkMode = db.darkMode.get();
  
  if (isDarkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-100 dark:from-secondary-900 dark:via-secondary-800 dark:to-secondary-900 p-4">
      <!-- Background Decoration -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 dark:bg-primary-900/30 rounded-full blur-3xl opacity-50"></div>
        <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200 dark:bg-secondary-800/50 rounded-full blur-3xl opacity-50"></div>
      </div>
      
      <div class="w-full max-w-md relative">
        <!-- Logo -->
        <div class="text-center mb-8 animate-fadeIn">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-white text-2xl font-bold shadow-xl mb-4">
            W
          </div>
          <h1 class="text-2xl font-bold text-secondary-900 dark:text-white">WorkSpace Pro</h1>
          <p class="text-secondary-500 dark:text-secondary-400 mt-1">Shared Workspace Booking System</p>
        </div>
        
        <!-- Login Card -->
        <div class="card p-8 animate-fadeIn" style="animation-delay: 0.1s">
          <h2 class="text-xl font-semibold text-secondary-900 dark:text-white mb-6">Welcome back</h2>
          
          <form id="login-form" class="space-y-5">
            <div>
              <label class="label" for="email">Email Address</label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                class="input" 
                placeholder="Enter your email"
                autocomplete="email"
                required
              >
              <p id="email-error" class="text-sm text-red-500 mt-1 hidden"></p>
            </div>
            
            <div>
              <label class="label" for="password">Password</label>
              <div class="relative">
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  class="input pr-12" 
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  required
                >
                <button 
                  type="button" 
                  id="toggle-password"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
              </div>
              <p id="password-error" class="text-sm text-red-500 mt-1 hidden"></p>
            </div>
            
            <div id="form-error" class="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm hidden"></div>
            
            <button type="submit" id="login-btn" class="btn btn-primary w-full btn-lg">
              <span id="btn-text">Sign In</span>
              <span id="btn-loading" class="hidden">
                <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </span>
            </button>
          </form>
          
          <!-- Demo Credentials -->
          <div class="mt-6 pt-6 border-t border-secondary-200 dark:border-secondary-700">
            <p class="text-xs text-secondary-500 dark:text-secondary-400 text-center mb-3">Demo Credentials</p>
            <div class="grid grid-cols-2 gap-3">
              <button 
                type="button" 
                class="demo-login p-3 rounded-lg border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors text-left"
                data-email="admin@test.com"
                data-password="Admin123"
              >
                <p class="text-xs font-medium text-primary-600 dark:text-primary-400">Admin</p>
                <p class="text-xs text-secondary-500 dark:text-secondary-400">admin@test.com</p>
              </button>
              <button 
                type="button" 
                class="demo-login p-3 rounded-lg border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors text-left"
                data-email="user@test.com"
                data-password="User123"
              >
                <p class="text-xs font-medium text-emerald-600 dark:text-emerald-400">User</p>
                <p class="text-xs text-secondary-500 dark:text-secondary-400">user@test.com</p>
              </button>
            </div>
          </div>
        </div>
        
        <!-- Theme Toggle -->
        <div class="mt-6 text-center animate-fadeIn" style="animation-delay: 0.2s">
          <button id="theme-toggle" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-secondary-600 dark:text-secondary-400 hover:bg-white/50 dark:hover:bg-secondary-800/50 transition-colors">
            ${isDarkMode ? icons.sun : icons.moon}
            <span class="text-sm">${isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </div>
    </div>
  `;
  
  setupLoginListeners();
}

function setupLoginListeners() {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const togglePassword = document.getElementById('toggle-password');
  const themeToggle = document.getElementById('theme-toggle');
  
  // Toggle password visibility
  togglePassword?.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
  });
  
  // Theme toggle
  themeToggle?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    db.darkMode.set(isDark);
    themeToggle.innerHTML = `
      ${isDark ? icons.sun : icons.moon}
      <span class="text-sm">${isDark ? 'Light Mode' : 'Dark Mode'}</span>
    `;
  });
  
  // Demo login buttons
  document.querySelectorAll('.demo-login').forEach(btn => {
    btn.addEventListener('click', () => {
      emailInput.value = btn.dataset.email;
      passwordInput.value = btn.dataset.password;
    });
  });
  
  // Form validation
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
  
  function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(`${inputId}-error`);
    input.classList.add('input-error');
    error.textContent = message;
    error.classList.remove('hidden');
  }
  
  function clearErrors() {
    ['email', 'password'].forEach(id => {
      const input = document.getElementById(id);
      const error = document.getElementById(`${id}-error`);
      input?.classList.remove('input-error');
      error?.classList.add('hidden');
    });
    document.getElementById('form-error')?.classList.add('hidden');
  }
  
  // Form submission
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    let hasErrors = false;
    
    if (!email) {
      showError('email', 'Email is required');
      hasErrors = true;
    } else if (!validateEmail(email)) {
      showError('email', 'Please enter a valid email address');
      hasErrors = true;
    }
    
    if (!password) {
      showError('password', 'Password is required');
      hasErrors = true;
    } else if (password.length < 6) {
      showError('password', 'Password must be at least 6 characters');
      hasErrors = true;
    }
    
    if (hasErrors) return;
    
    // Show loading state
    const btnText = document.getElementById('btn-text');
    const btnLoading = document.getElementById('btn-loading');
    const loginBtn = document.getElementById('login-btn');
    
    btnText.classList.add('hidden');
    btnLoading.classList.remove('hidden');
    loginBtn.disabled = true;
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    try {
      const user = authService.login(email, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      
      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin', true);
      } else {
        navigate('/dashboard', true);
      }
    } catch (error) {
      const formError = document.getElementById('form-error');
      formError.textContent = error.message;
      formError.classList.remove('hidden');
      
      btnText.classList.remove('hidden');
      btnLoading.classList.add('hidden');
      loginBtn.disabled = false;
    }
  });
}
