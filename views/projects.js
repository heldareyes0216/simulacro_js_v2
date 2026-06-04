import { getCurrentUser, isManager } from './auth.js';
import { navigate } from './router.js';

const API_URL = 'http://localhost:3000';

// ─────────────────────────────────────────
// renderProjects
// Lista todos los proyectos en cards
// Manager ve todos con botones de editar y eliminar
// Collaborator solo ve los suyos y puede cambiar estado
// ─────────────────────────────────────────
export async function renderProjects() {

  const app = document.getElementById('app');
  const user = getCurrentUser();

  app.innerHTML = `
    <div class="flex justify-center items-center h-64">
      <div class="text-gray-500">Cargando proyectos...</div>
    </div>
  `;

  try {
    const response = await fetch(`${API_URL}/projects`);
    const allProjects = await response.json();

    // Filtramos según el rol
    const projects = isManager()
      ? allProjects
      : allProjects.filter(p => p.assignedTo === user.id);

    app.innerHTML = `
      <div class="max-w-5xl mx-auto px-4 py-8">

        <div class="flex justify-between items-center mb-6">
          <h1 class="text-2xl font-bold text-gray-800">
            ${isManager() ? 'Todos los proyectos' : 'Mis proyectos'}
          </h1>

          <!-- Solo el manager ve el botón de crear -->
          ${isManager() ? `
            <button id="btn-crear" 
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 
                     rounded-lg text-sm font-medium transition-colors duration-200">
              + Nuevo proyecto
            </button>
          ` : ''}
        </div>

        <!-- Grid de cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="projects-grid">
          ${projects.length === 0
            ? '<p class="text-gray-400 col-span-3 text-center py-12">No hay proyectos disponibles</p>'
            : projects.map(project => renderProjectCard(project)).join('')
          }
        </div>

      </div>
    `;

    // Botón crear (solo manager lo ve)
    if (isManager()) {
      document.getElementById('btn-crear').addEventListener('click', () => {
        showProjectModal();
      });
    }

    // Botones de cada card - los buscamos todos y les ponemos eventos
    attachCardEvents(projects);

  } catch (error) {
    app.innerHTML = `
      <div class="text-center py-12 text-red-500">
        Error cargando proyectos. ¿Está corriendo json-server?
      </div>
    `;
  }
}

// ─────────────────────────────────────────
// renderProjectCard
// Recibe un proyecto y devuelve el HTML de su card
// Los botones que muestra dependen del rol
// ─────────────────────────────────────────
function renderProjectCard(project) {
  return `
    <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100 
                hover:shadow-md transition-shadow duration-200">

      <div class="flex justify-between items-start mb-3">
        <h3 class="font-semibold text-gray-800 text-sm">${project.name}</h3>
        ${getStatusBadge(project.status)}
      </div>

      <p class="text-gray-500 text-xs mb-3 line-clamp-2">${project.description}</p>

      <div class="text-xs text-gray-400 mb-4">
        <span>📅 ${project.createdAt}</span>
        <span class="ml-3">👤 ${project.responsible}</span>
      </div>

      <!-- Botones según rol -->
      <div class="flex gap-2 flex-wrap">

        <!-- Manager: puede editar y eliminar -->
        ${isManager() ? `
          <button 
            class="btn-editar text-xs bg-yellow-100 hover:bg-yellow-200 text-yellow-700 
                   px-3 py-1.5 rounded-lg transition-colors duration-200" 
            data-id="${project.id}">
            Editar
          </button>
          <button 
            class="btn-eliminar text-xs bg-red-100 hover:bg-red-200 text-red-700 
                   px-3 py-1.5 rounded-lg transition-colors duration-200" 
            data-id="${project.id}">
            Eliminar
          </button>
        ` : ''}

        <!-- Collaborator: solo puede cambiar el estado -->
        ${!isManager() ? `
          <select 
            class="btn-estado text-xs border border-gray-200 rounded-lg px-2 py-1.5 
                   text-gray-600 focus:outline-none focus:border-blue-400" 
            data-id="${project.id}">
            <option value="Active"      ${project.status === 'Active'      ? 'selected' : ''}>Active</option>
            <option value="In Progress" ${project.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Completed"   ${project.status === 'Completed'   ? 'selected' : ''}>Completed</option>
          </select>
        ` : ''}

      </div>
    </div>
  `;
}

// ─────────────────────────────────────────
// attachCardEvents
// Le pone eventos a todos los botones de las cards
// Se llama después de pintar las cards
// ─────────────────────────────────────────
function attachCardEvents(projects) {

  // Botones eliminar
  document.querySelectorAll('.btn-eliminar').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id; // Leemos el data-id del botón

      if (confirm('¿Seguro que quieres eliminar este proyecto?')) {
        await deleteProject(id);
        renderProjects(); // Recargamos la lista
      }
    });
  });

  // Botones editar
  document.querySelectorAll('.btn-editar').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      // Buscamos el proyecto completo por su id
      const project = projects.find(p => p.id === parseInt(id));
      showProjectModal(project); // Abrimos el modal con los datos del proyecto
    });
  });

  // Selectores de estado (collaborator)
  document.querySelectorAll('.btn-estado').forEach(select => {
    select.addEventListener('change', async () => {
      const id     = select.dataset.id;
      const status = select.value;
      await updateStatus(id, status);
    });
  });
}

// ─────────────────────────────────────────
// showProjectModal
// Muestra un modal para crear o editar proyecto
// Si recibe un proyecto, es edición
// Si no recibe nada, es creación
// ─────────────────────────────────────────
function showProjectModal(project = null) {

  const isEditing = project !== null;

  // Creamos el overlay del modal
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4';

  overlay.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">

      <h3 class="text-lg font-bold text-gray-800 mb-5">
        ${isEditing ? 'Editar proyecto' : 'Nuevo proyecto'}
      </h3>

      <!-- Nombre -->
      <div class="mb-4">
        <label class="text-gray-600 text-sm font-medium block mb-1">Nombre</label>
        <input 
          type="text" 
          id="modal-nombre"
          value="${isEditing ? project.name : ''}"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
                 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
        >
      </div>

      <!-- Descripción -->
      <div class="mb-4">
        <label class="text-gray-600 text-sm font-medium block mb-1">Descripción</label>
        <textarea 
          id="modal-descripcion"
          rows="3"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
                 focus:outline-none focus:border-blue-400 resize-none"
        >${isEditing ? project.description : ''}</textarea>
      </div>

      <!-- Estado -->
      <div class="mb-4">
        <label class="text-gray-600 text-sm font-medium block mb-1">Estado</label>
        <select 
          id="modal-estado"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
                 focus:outline-none focus:border-blue-400">
          <option value="Active"      ${isEditing && project.status === 'Active'      ? 'selected' : ''}>Active</option>
          <option value="In Progress" ${isEditing && project.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Completed"   ${isEditing && project.status === 'Completed'   ? 'selected' : ''}>Completed</option>
        </select>
      </div>

      <!-- Responsable -->
      <div class="mb-6">
        <label class="text-gray-600 text-sm font-medium block mb-1">Responsable</label>
        <input 
          type="text" 
          id="modal-responsable"
          value="${isEditing ? project.responsible : ''}"
          class="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
                 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
        >
      </div>

      <!-- Botones del modal -->
      <div class="flex gap-3 justify-end">
        <button 
          id="modal-cancelar"
          class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
          Cancelar
        </button>
        <button 
          id="modal-guardar"
          class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white 
                 rounded-lg transition-colors font-medium">
          ${isEditing ? 'Guardar cambios' : 'Crear proyecto'}
        </button>
      </div>

    </div>
  `;

  // Agregamos el modal al body
  document.body.appendChild(overlay);

  // Botón cancelar: cierra el modal
  document.getElementById('modal-cancelar').addEventListener('click', () => {
    overlay.remove();
  });

  // Botón guardar: crea o edita según el caso
  document.getElementById('modal-guardar').addEventListener('click', async () => {

    const nombre      = document.getElementById('modal-nombre').value.trim();
    const descripcion = document.getElementById('modal-descripcion').value.trim();
    const estado      = document.getElementById('modal-estado').value;
    const responsable = document.getElementById('modal-responsable').value.trim();

    // Validación básica
    if (!nombre || !descripcion || !responsable) {
      alert('Por favor completa todos los campos');
      return;
    }

    if (isEditing) {
      // Si estamos editando, usamos PUT
      await updateProject(project.id, { name: nombre, description: descripcion, status: estado, responsible: responsable });
    } else {
      // Si estamos creando, usamos POST
      await createProject({ name: nombre, description: descripcion, status: estado, responsible: responsable });
    }

    overlay.remove();    // Cerramos el modal
    renderProjects();    // Recargamos la lista
  });
}

// ─────────────────────────────────────────
// createProject
// Hace POST a json-server para crear un proyecto
// ─────────────────────────────────────────
async function createProject(data) {
  await fetch(`${API_URL}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...data,
      assignedTo: 1,
      createdAt: new Date().toISOString().split('T')[0] // Fecha de hoy
    })
  });
}

// ─────────────────────────────────────────
// updateProject
// Hace PUT a json-server para editar un proyecto
// ─────────────────────────────────────────
async function updateProject(id, data) {
  await fetch(`${API_URL}/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

// ─────────────────────────────────────────
// updateStatus
// Hace PATCH a json-server para cambiar solo el estado
// Lo usan los collaborators
// ─────────────────────────────────────────
async function updateStatus(id, status) {
  await fetch(`${API_URL}/projects/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
}

// ─────────────────────────────────────────
// deleteProject
// Hace DELETE a json-server para eliminar un proyecto
// ─────────────────────────────────────────
async function deleteProject(id) {
  await fetch(`${API_URL}/projects/${id}`, {
    method: 'DELETE'
  });
}

// ─────────────────────────────────────────
// getStatusBadge
// Devuelve un span con color según el estado
// ─────────────────────────────────────────
function getStatusBadge(status) {
  const styles = {
    'Active':      'bg-green-100 text-green-700',
    'In Progress': 'bg-yellow-100 text-yellow-700',
    'Completed':   'bg-purple-100 text-purple-700',
  };
  const style = styles[status] || 'bg-gray-100 text-gray-700';
  return `<span class="px-2 py-1 rounded-full text-xs font-medium ${style}">${status}</span>`;
}