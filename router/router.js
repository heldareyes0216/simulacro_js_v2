import { isAuthenticated, isManager, logoutUser, getCurrentUser } from './auth.js';

// ─────────────────────────────────────────
// GUARDIA DE RUTAS
// Verifica si el usuario puede entrar a una vista
// Si no tiene permiso, lo redirige
// ─────────────────────────────────────────
function routeGuard(page) {

  // Si no hay sesión y quiere entrar a algo privado
  // lo mandamos al login
  if (page !== 'login' && !isAuthenticated()) {
    return 'login';
  }

  // Si hay sesión y quiere entrar al login
  // lo mandamos al dashboard (ya está conectado)
  if (page === 'login' && isAuthenticated()) {
    return 'dashboard';
  }

  // Si es collaborator y quiere entrar a vistas de manager
  if (page === 'create-project' && !isManager()) {
    return 'projects'; // lo mandamos a proyectos pero sin permiso de crear
  }

  // Si pasó todas las verificaciones, puede entrar
  return page;
}

// ─────────────────────────────────────────
// navigate
// Esta es la función principal del router
// Cualquier cambio de vista pasa por aquí
// ─────────────────────────────────────────
export function navigate(page) {

  // Primero pasa por el guardia
  const allowedPage = routeGuard(page);

  // Importamos las vistas aquí adentro para evitar
  // el problema de imports circulares
  import('./main.js').then(({ renderLogin }) => {
    import('./dashboard.js').then(({ renderDashboard }) => {
      import('./projects.js').then(({ renderProjects }) => {

        // Según la página permitida, renderizamos
        switch (allowedPage) {
          case 'login':
            removeNavbar();
            renderLogin();
            break;
          case 'dashboard':
            renderNavbar();
            renderDashboard();
            break;
          case 'projects':
            renderNavbar();
            renderProjects();
            break;
          default:
            renderNavbar();
            renderDashboard();
        }

      });
    });
  });
}

// ─────────────────────────────────────────
// renderNavbar
// Crea o actualiza la barra de navegación
// ─────────────────────────────────────────
export function renderNavbar() {
  const user = getCurrentUser();
  let navbar = document.getElementById('navbar');

  if (!navbar) {
    navbar = document.createElement('nav');
    navbar.id = 'navbar';
    document.body.insertBefore(navbar, document.getElementById('app'));
  }

  navbar.className = 'bg-gray-900 text-white px-6 py-3 flex justify-between items-center shadow-lg';

  navbar.innerHTML = `
    <div class="flex items-center gap-2">
      <span class="text-blue-400 font-bold text-xl">⬡ ProjectHub</span>
      <span class="text-gray-400 text-sm ml-3">
        ${user.name} 
        <span class="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full ml-1">
          ${user.role}
        </span>
      </span>
    </div>

    <div class="flex gap-2">
      <button id="btn-dashboard" 
        class="hover:bg-gray-700 px-4 py-1.5 rounded-lg text-sm transition-colors duration-200">
        Dashboard
      </button>
      <button id="btn-projects" 
        class="hover:bg-gray-700 px-4 py-1.5 rounded-lg text-sm transition-colors duration-200">
        Proyectos
      </button>
      <button id="btn-logout" 
        class="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded-lg text-sm transition-colors duration-200">
        Cerrar sesión
      </button>
    </div>
  `;

  document.getElementById('btn-dashboard').addEventListener('click', () => navigate('dashboard'));
  document.getElementById('btn-projects').addEventListener('click', () => navigate('projects'));
  document.getElementById('btn-logout').addEventListener('click', () => {
    logoutUser();
    navigate('login');
  });
}

// ─────────────────────────────────────────
// removeNavbar
// Elimina la navbar del DOM
// Se usa cuando el usuario cierra sesión
// ─────────────────────────────────────────
export function removeNavbar() {
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.remove();
}