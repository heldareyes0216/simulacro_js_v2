import { isAuthenticated, getCurrentUser, loginUser } from './auth.js';
import { navigate, renderNavbar } from './router.js';

// ─────────────────────────────────────────
// renderLogin
// Pinta el formulario de login en el div#app
// Tiene un diseño único con gradiente y card
// ─────────────────────────────────────────
export function renderLogin() {

  const app = document.getElementById('app');

  // innerHTML pinta todo el HTML del login
  // Usamos clases de Tailwind para el diseño
  app.innerHTML = `

    <!-- Fondo con gradiente que ocupa toda la pantalla -->
    <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 
                flex items-center justify-center px-4">

      <div class="w-full max-w-md">

        <!-- Logo y título arriba del card -->
        <div class="text-center mb-8">
          <div class="text-5xl mb-3">⬡</div>
          <h1 class="text-white text-3xl font-bold">ProjectHub</h1>
          <p class="text-blue-300 text-sm mt-1">Gestión de proyectos internos</p>
        </div>

        <!-- Card del formulario -->
        <div class="bg-white bg-opacity-10 backdrop-blur-sm border border-white 
                    border-opacity-20 rounded-2xl p-8 shadow-2xl">

          <h2 class="text-white text-xl font-semibold mb-6 text-center">
            Iniciar sesión
          </h2>

          <!-- Mensaje de error - empieza oculto con 'hidden' -->
          <div id="error-msg" class="hidden bg-red-500 bg-opacity-20 border border-red-500 
                                     text-red-200 text-sm px-4 py-3 rounded-lg mb-4">
          </div>

          <!-- Campo email -->
          <div class="mb-4">
            <label class="text-blue-200 text-sm font-medium block mb-2">
              Correo electrónico
            </label>
            <input 
              type="email" 
              id="input-email"
              placeholder="correo@ejemplo.com"
              class="w-full bg-white bg-opacity-10 border border-white border-opacity-20 
                     text-white placeholder-gray-400 rounded-lg px-4 py-3 text-sm
                     focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            >
          </div>

          <!-- Campo contraseña -->
          <div class="mb-6">
            <label class="text-blue-200 text-sm font-medium block mb-2">
              Contraseña
            </label>
            <input 
              type="password" 
              id="input-password"
              placeholder="••••••••"
              class="w-full bg-white bg-opacity-10 border border-white border-opacity-20 
                     text-white placeholder-gray-400 rounded-lg px-4 py-3 text-sm
                     focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            >
          </div>

          <!-- Botón de login -->
          <button 
            id="btn-login"
            class="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold 
                   py-3 rounded-lg transition-colors duration-200 text-sm">
            Entrar
          </button>

          <!-- Usuarios de prueba para que recuerdes -->
          <div class="mt-6 border-t border-white border-opacity-10 pt-4">
            <p class="text-gray-400 text-xs text-center mb-2">Usuarios de prueba:</p>
            <p class="text-gray-400 text-xs text-center">manager@test.com / 123456</p>
            <p class="text-gray-400 text-xs text-center">user@test.com / 123456</p>
          </div>

        </div>
      </div>
    </div>
  `;

  // IMPORTANTE: el addEventListener va DESPUÉS del innerHTML
  // porque el botón tiene que existir antes de poder escucharlo
  document.getElementById('btn-login').addEventListener('click', handleLogin);

  // También escuchamos la tecla Enter en los inputs
  document.getElementById('input-password').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
  });
}

// ─────────────────────────────────────────
// handleLogin
// Se ejecuta cuando hacen clic en "Entrar"
// Lee los inputs, llama a loginUser,
// y según el resultado navega o muestra error
// ─────────────────────────────────────────
async function handleLogin() {

  const email    = document.getElementById('input-email').value.trim();
  const password = document.getElementById('input-password').value.trim();

  // Validación: ¿escribió algo en los dos campos?
  if (!email || !password) {
    showError('Por favor completa todos los campos');
    return;
  }

  // Cambiamos el texto del botón para indicar que está cargando
  const btn = document.getElementById('btn-login');
  btn.textContent = 'Entrando...';
  btn.disabled = true;

  try {
    // Intentamos el login — si falla va al catch
    await loginUser(email, password);

    // Si llegamos aquí el login fue exitoso
    // navigate se encarga de mostrar la navbar y el dashboard
    navigate('dashboard');

  } catch (error) {
    // Mostramos el mensaje de error
    showError(error.message);

    // Volvemos el botón a su estado normal
    btn.textContent = 'Entrar';
    btn.disabled = false;
  }
}

// ─────────────────────────────────────────
// showError
// Muestra un mensaje de error en el div
// que dejamos preparado en el HTML
// ─────────────────────────────────────────
function showError(message) {
  const errorDiv = document.getElementById('error-msg');
  errorDiv.textContent = message;
  // Quitamos 'hidden' para que sea visible
  errorDiv.classList.remove('hidden');
}

// ─────────────────────────────────────────
// ESTO SE EJECUTA AUTOMÁTICAMENTE
// cuando la página carga por primera vez
// Revisa si hay sesión guardada en localStorage
// ─────────────────────────────────────────
if (isAuthenticated()) {
  // Si hay sesión, va directo al dashboard
  renderNavbar();
  navigate('dashboard');
} else {
  // Si no hay sesión, muestra el login
  renderLogin();
}