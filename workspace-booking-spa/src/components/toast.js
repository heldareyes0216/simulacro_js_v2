import { icons } from '../utils/icons.js';

let toastCounter = 0;

export function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const id = `toast-${++toastCounter}`;
  
  const iconMap = {
    success: icons.success,
    error: icons.error,
    warning: icons.warning,
    info: icons.info
  };
  
  const colorMap = {
    success: 'bg-emerald-500',
    error: 'bg-red-500',
    warning: 'bg-amber-500',
    info: 'bg-primary-500'
  };
  
  const toast = document.createElement('div');
  toast.id = id;
  toast.className = `
    flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white min-w-[300px] max-w-[400px]
    ${colorMap[type]} animate-slideIn
  `;
  
  toast.innerHTML = `
    <span class="flex-shrink-0">${iconMap[type]}</span>
    <p class="flex-1 text-sm font-medium">${message}</p>
    <button class="flex-shrink-0 hover:opacity-80 transition-opacity" onclick="this.parentElement.remove()">
      ${icons.x}
    </button>
  `;
  
  container.appendChild(toast);
  
  // Auto remove
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.3s ease-out';
      setTimeout(() => el.remove(), 300);
    }
  }, duration);
}
