import { icons } from '../utils/icons.js';

let modalContainer = null;

export function openModal(options) {
  const { title, content, onClose, size = 'md' } = options;
  
  // Create modal container if not exists
  if (!modalContainer) {
    modalContainer = document.createElement('div');
    modalContainer.id = 'modal-root';
    document.body.appendChild(modalContainer);
  }
  
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };
  
  modalContainer.innerHTML = `
    <div class="modal-overlay" id="modal-overlay">
      <div class="modal-content ${sizeClasses[size]} animate-scaleIn" id="modal-box">
        <div class="flex items-center justify-between px-6 py-4 border-b border-secondary-200 dark:border-secondary-700">
          <h3 class="text-lg font-semibold text-secondary-900 dark:text-white">${title}</h3>
          <button id="modal-close-btn" class="p-1 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors">
            ${icons.close}
          </button>
        </div>
        <div class="p-6" id="modal-content">
          ${content}
        </div>
      </div>
    </div>
  `;
  
  // Close handlers
  const closeModal = () => {
    modalContainer.innerHTML = '';
    if (onClose) onClose();
  };
  
  document.getElementById('modal-close-btn').onclick = closeModal;
  document.getElementById('modal-overlay').onclick = (e) => {
    if (e.target.id === 'modal-overlay') closeModal();
  };
  
  // ESC key handler
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);
  
  return closeModal;
}

export function closeModal() {
  if (modalContainer) {
    modalContainer.innerHTML = '';
  }
}

export function confirmModal(message, onConfirm, onCancel) {
  const content = `
    <p class="text-secondary-600 dark:text-secondary-400 mb-6">${message}</p>
    <div class="flex justify-end gap-3">
      <button id="confirm-cancel" class="btn btn-secondary">Cancel</button>
      <button id="confirm-ok" class="btn btn-danger">Confirm</button>
    </div>
  `;
  
  const close = openModal({
    title: 'Confirm Action',
    content,
    size: 'sm'
  });
  
  document.getElementById('confirm-cancel').onclick = () => {
    close();
    if (onCancel) onCancel();
  };
  
  document.getElementById('confirm-ok').onclick = () => {
    close();
    if (onConfirm) onConfirm();
  };
}
