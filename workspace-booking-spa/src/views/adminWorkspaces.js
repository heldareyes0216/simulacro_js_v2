import { renderLayout } from '../components/layout.js';
import { db } from '../services/database.js';
import { icons } from '../utils/icons.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal, confirmModal } from '../components/modal.js';
import { generateId } from '../utils/helpers.js';

export function renderAdminWorkspaces() {
  const workspaces = db.workspaces.getAll();
  
  const content = `
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-fadeIn">
        <div>
          <h1 class="text-2xl lg:text-3xl font-bold text-secondary-900 dark:text-white">Workspace Management</h1>
          <p class="text-secondary-500 dark:text-secondary-400 mt-1">Create and manage workspace configurations</p>
        </div>
        <button id="add-workspace-btn" class="btn btn-primary">
          ${icons.plus}
          Add Workspace
        </button>
      </div>
      
      <!-- Workspace Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="workspaces-grid">
        ${renderWorkspaceCards(workspaces)}
      </div>
    </div>
  `;
  
  renderLayout(content, '/admin/workspaces');
  setupWorkspacesListeners();
}

function renderWorkspaceCards(workspaces) {
  return workspaces.map((ws, idx) => `
    <div class="card card-hover animate-fadeIn" style="animation-delay: ${0.1 + idx * 0.05}s" data-workspace-id="${ws.id}">
      <div class="p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br ${getWorkspaceGradient(ws.type)} flex items-center justify-center text-white shadow-lg">
            ${getWorkspaceTypeIcon(ws.type)}
          </div>
          <div class="flex items-center gap-2">
            <span class="badge ${ws.status === 'Available' ? 'badge-approved' : 'badge-cancelled'}">${ws.status}</span>
          </div>
        </div>
        
        <h3 class="text-lg font-semibold text-secondary-900 dark:text-white mb-1">${ws.name}</h3>
        <p class="text-sm text-secondary-500 dark:text-secondary-400 mb-4">${ws.type}</p>
        
        <div class="space-y-2 mb-4">
          <div class="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
            ${icons.users}
            <span>Capacity: ${ws.capacity} people</span>
          </div>
          <div class="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
            ${icons.location}
            <span>${ws.location}</span>
          </div>
          <div class="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <span class="font-semibold text-emerald-600 dark:text-emerald-400">$${ws.hourlyRate}/hour</span>
          </div>
        </div>
        
        ${ws.amenities ? `
          <div class="flex flex-wrap gap-2 mb-4">
            ${ws.amenities.slice(0, 3).map(a => `
              <span class="text-xs px-2 py-1 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400">${a}</span>
            `).join('')}
            ${ws.amenities.length > 3 ? `<span class="text-xs px-2 py-1 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400">+${ws.amenities.length - 3}</span>` : ''}
          </div>
        ` : ''}
        
        <div class="flex items-center gap-2 pt-4 border-t border-secondary-100 dark:border-secondary-700">
          <button class="edit-workspace flex-1 btn btn-secondary btn-sm" data-id="${ws.id}">
            ${icons.edit}
            Edit
          </button>
          <button class="delete-workspace btn btn-sm btn-ghost text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" data-id="${ws.id}">
            ${icons.trash}
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function getWorkspaceTypeIcon(type) {
  switch (type) {
    case 'Meeting Room': return icons.meeting;
    case 'Auditorium': return icons.auditorium;
    case 'Coworking': return icons.coworking;
    default: return icons.office;
  }
}

function getWorkspaceGradient(type) {
  switch (type) {
    case 'Meeting Room': return 'from-blue-500 to-blue-600';
    case 'Auditorium': return 'from-purple-500 to-purple-600';
    case 'Coworking': return 'from-emerald-500 to-emerald-600';
    default: return 'from-primary-500 to-primary-600';
  }
}

function setupWorkspacesListeners() {
  document.getElementById('add-workspace-btn')?.addEventListener('click', openCreateWorkspaceModal);
  setupWorkspaceActions();
}

function setupWorkspaceActions() {
  // Edit buttons
  document.querySelectorAll('.edit-workspace').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      openEditWorkspaceModal(id);
    });
  });
  
  // Delete buttons
  document.querySelectorAll('.delete-workspace').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      confirmModal(
        'Are you sure you want to delete this workspace? This will not affect existing bookings.',
        () => {
          db.workspaces.delete(id);
          showToast('Workspace deleted successfully', 'success');
          renderAdminWorkspaces();
        }
      );
    });
  });
}

function getWorkspaceFormContent(workspace = null) {
  const isEdit = workspace !== null;
  
  return `
    <form id="${isEdit ? 'edit' : 'create'}-workspace-form" class="space-y-4">
      <div>
        <label class="label" for="ws-name">Name</label>
        <input type="text" id="ws-name" class="input" value="${workspace?.name || ''}" placeholder="e.g., Conference Room A" required>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="label" for="ws-type">Type</label>
          <select id="ws-type" class="select" required>
            <option value="Private Office" ${workspace?.type === 'Private Office' ? 'selected' : ''}>Private Office</option>
            <option value="Meeting Room" ${workspace?.type === 'Meeting Room' ? 'selected' : ''}>Meeting Room</option>
            <option value="Coworking" ${workspace?.type === 'Coworking' ? 'selected' : ''}>Coworking</option>
            <option value="Auditorium" ${workspace?.type === 'Auditorium' ? 'selected' : ''}>Auditorium</option>
          </select>
        </div>
        <div>
          <label class="label" for="ws-capacity">Capacity</label>
          <input type="number" id="ws-capacity" class="input" value="${workspace?.capacity || 10}" min="1" max="1000" required>
        </div>
      </div>
      
      <div>
        <label class="label" for="ws-location">Location</label>
        <input type="text" id="ws-location" class="input" value="${workspace?.location || ''}" placeholder="e.g., Floor 5, North Wing" required>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="label" for="ws-rate">Hourly Rate ($)</label>
          <input type="number" id="ws-rate" class="input" value="${workspace?.hourlyRate || 50}" min="0" step="0.01" required>
        </div>
        <div>
          <label class="label" for="ws-status">Status</label>
          <select id="ws-status" class="select">
            <option value="Available" ${workspace?.status === 'Available' ? 'selected' : ''}>Available</option>
            <option value="Unavailable" ${workspace?.status === 'Unavailable' ? 'selected' : ''}>Unavailable</option>
          </select>
        </div>
      </div>
      
      <div>
        <label class="label" for="ws-amenities">Amenities (comma separated)</label>
        <input type="text" id="ws-amenities" class="input" value="${workspace?.amenities?.join(', ') || ''}" placeholder="WiFi, Projector, Whiteboard">
      </div>
      
      <div class="flex justify-end gap-3 pt-4">
        <button type="button" id="cancel-ws" class="btn btn-secondary">Cancel</button>
        <button type="submit" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Create Workspace'}</button>
      </div>
    </form>
  `;
}

function openCreateWorkspaceModal() {
  openModal({
    title: 'Add New Workspace',
    content: getWorkspaceFormContent(),
    size: 'md'
  });
  
  document.getElementById('cancel-ws')?.addEventListener('click', closeModal);
  
  document.getElementById('create-workspace-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const amenitiesInput = document.getElementById('ws-amenities').value;
    const amenities = amenitiesInput ? amenitiesInput.split(',').map(a => a.trim()).filter(a => a) : [];
    
    const workspace = {
      id: generateId(),
      name: document.getElementById('ws-name').value,
      type: document.getElementById('ws-type').value,
      capacity: parseInt(document.getElementById('ws-capacity').value),
      location: document.getElementById('ws-location').value,
      hourlyRate: parseFloat(document.getElementById('ws-rate').value),
      status: document.getElementById('ws-status').value,
      amenities
    };
    
    db.workspaces.create(workspace);
    showToast('Workspace created successfully', 'success');
    closeModal();
    renderAdminWorkspaces();
  });
}

function openEditWorkspaceModal(id) {
  const workspace = db.workspaces.getById(id);
  if (!workspace) return;
  
  openModal({
    title: 'Edit Workspace',
    content: getWorkspaceFormContent(workspace),
    size: 'md'
  });
  
  document.getElementById('cancel-ws')?.addEventListener('click', closeModal);
  
  document.getElementById('edit-workspace-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const amenitiesInput = document.getElementById('ws-amenities').value;
    const amenities = amenitiesInput ? amenitiesInput.split(',').map(a => a.trim()).filter(a => a) : [];
    
    const updates = {
      name: document.getElementById('ws-name').value,
      type: document.getElementById('ws-type').value,
      capacity: parseInt(document.getElementById('ws-capacity').value),
      location: document.getElementById('ws-location').value,
      hourlyRate: parseFloat(document.getElementById('ws-rate').value),
      status: document.getElementById('ws-status').value,
      amenities
    };
    
    db.workspaces.update(id, updates);
    showToast('Workspace updated successfully', 'success');
    closeModal();
    renderAdminWorkspaces();
  });
}
