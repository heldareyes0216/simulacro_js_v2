import { getCurrentUser, isManager } from './auth.js';
import { navigate } from './router.js';

const API_URL = 'http://localhost:3000';

// ─────────────────────────────────────────
// renderDashboard
// Muestra estadísticas diferentes según el rol
// Manager ve totales de todos los proyectos
// Collaborator ve solo sus proyectos asignados
// ─────────────────────────────────────────
export async function renderDashboard() {

  const app = document.getElementById('app');
  const user = getCurrentUser();

  // Mostramos un loader mientras cargamos los datos
  app.innerHTML = `
    <div class="flex justify-center items-center h-64">
      <div class="text-gray-500 text-lg">Cargando dashboard...</div>
    </div>
  `;

  try {
    // Pedimos todos los proyectos a json-server
    const response = await fetch(`${API_URL}/projects`);
    const allProjects = await response.json();

    // Si es manager, ve todos los proyectos
    // Si es collaborator, filtra solo los suyos
    const myProjects = isManager()
      ? allProjects
      : allProjects.filter(p => p.assignedTo === user.id);

    // Contamos los proyectos por estado
    const total     = myProjects.length;
    const active    = myProjects.filter(p => p.status === 'Active').length;
    const progress  = myProjects.filter(p => p.status === 'In Progress').length;
    const completed = myProjects.filter(p => p.status === 'Completed').length;

    // Pintamos el dashboard con los datos
    app.innerHTML = `
      <div class="max-w-5xl mx-auto px-4 py-8">

        <!-- Saludo personalizado -->
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-800">
            Bienvenido, ${user.name} 👋
          </h1>
          <p class="text-gray-500 text-sm mt-1">
            ${isManager() 
              ? 'Tienes acceso completo a todos los proyectos' 
              : 'Mostrando tus proyectos asignados'}
          </p>
        </div>

        <!-- Tarjetas de estadísticas -->
        <div class="grid grid-cols-2 gap-4 mb-8 ${isManager() ? 'md:grid-cols-4' : 'md:grid-cols-3'}">

          <!-- Total -->
          <div class="bg-white rounded-xl shadow-sm p-5 border-l-4 border-blue-500">
            <p class="text-gray-500 text-xs font-medium uppercase tracking-wide">Total</p>
            <p class="text-3xl font-bold text-gray-800 mt-1">${total}</p>
            <p class="text-blue-500 text-xs mt-1">proyectos</p>
          </div>

          <!-- Activos -->
          <div class="bg-white rounded-xl shadow-sm p-5 border-l-4 border-green-500">
            <p class="text-gray-500 text-xs font-medium uppercase tracking-wide">Activos</p>
            <p class="text-3xl font-bold text-gray-800 mt-1">${active}</p>
            <p class="text-green-500 text-xs mt-1">en curso</p>
          </div>

          <!-- En progreso -->
          <div class="bg-white rounded-xl shadow-sm p-5 border-l-4 border-yellow-500">
            <p class="text-gray-500 text-xs font-medium uppercase tracking-wide">En Progreso</p>
            <p class="text-3xl font-bold text-gray-800 mt-1">${progress}</p>
            <p class="text-yellow-500 text-xs mt-1">avanzando</p>
          </div>

          <!-- Completados - solo manager lo ve -->
          ${isManager() ? `
          <div class="bg-white rounded-xl shadow-sm p-5 border-l-4 border-purple-500">
            <p class="text-gray-500 text-xs font-medium uppercase tracking-wide">Completados</p>
            <p class="text-3xl font-bold text-gray-800 mt-1">${completed}</p>
            <p class="text-purple-500 text-xs mt-1">finalizados</p>
          </div>
          ` : ''}

        </div>

        <!-- Lista rápida de proyectos recientes -->
        <div class="bg-white rounded-xl shadow-sm p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-semibold text-gray-700">
              ${isManager() ? 'Proyectos recientes' : 'Mis proyectos'}
            </h2>
            <button 
              id="btn-ver-todos"
              class="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Ver todos →
            </button>
          </div>

          <!-- Tabla simple con los proyectos -->
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="text-left text-gray-400 border-b">
                  <th class="pb-3 font-medium">Nombre</th>
                  <th class="pb-3 font-medium">Responsable</th>
                  <th class="pb-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                ${myProjects.slice(0, 5).map(project => `
                  <tr class="border-b border-gray-50 hover:bg-gray-50">
                    <td class="py-3 font-medium text-gray-700">${project.name}</td>
                    <td class="py-3 text-gray-500">${project.responsible}</td>
                    <td class="py-3">${getStatusBadge(project.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    `;

    // Botón ver todos lleva a la vista de proyectos
    document.getElementById('btn-ver-todos').addEventListener('click', () => {
      navigate('projects');
    });

  } catch (error) {
    app.innerHTML = `
      <div class="text-center py-12 text-red-500">
        Error cargando el dashboard. ¿Está corriendo json-server?
      </div>
    `;
  }
}

// ─────────────────────────────────────────
// getStatusBadge
// Recibe un estado y devuelve un span
// con colores diferentes según el estado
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