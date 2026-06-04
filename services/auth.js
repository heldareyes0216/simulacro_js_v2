// La dirección donde vive json-server
// Todos los archivos van a usar esta misma dirección
const API_URL = 'http://localhost:3000';

// ─────────────────────────────────────────
// loginUser
// Recibe el email y contraseña que escribió el usuario
// Los busca en json-server
// Si los encuentra, guarda al usuario en localStorage
// Si no los encuentra, lanza un error
// ─────────────────────────────────────────
export async function loginUser(email, password) {

  // fetch va a buscar en json-server un usuario
  // que tenga exactamente ese email y esa contraseña
  const response = await fetch(
    `${API_URL}/users?email=${email}&password=${password}`
  );

  // Convertimos la respuesta en un array de JavaScript
  const users = await response.json();

  // Si el array está vacío, nadie coincidió
  if (users.length === 0) {
    throw new Error('Correo o contraseña incorrectos');
  }

  // Tomamos el primer usuario que coincidió
  const user = users[0];

  // Lo guardamos en localStorage como texto
  // JSON.stringify convierte el objeto a texto
  // porque localStorage solo guarda texto
  localStorage.setItem('currentUser', JSON.stringify(user));

  // Devolvemos el usuario para usarlo en otros archivos
  return user;
}

// ─────────────────────────────────────────
// logoutUser
// Borra al usuario de localStorage
// ─────────────────────────────────────────
export function logoutUser() {
  localStorage.removeItem('currentUser');
}

// ─────────────────────────────────────────
// getCurrentUser
// Lee localStorage y devuelve al usuario conectado
// Si no hay nadie, devuelve null
// ─────────────────────────────────────────
export function getCurrentUser() {
  const userData = localStorage.getItem('currentUser');

  // Si no hay nada guardado, devuelve null
  if (!userData) return null;

  // JSON.parse convierte el texto de vuelta a objeto
  return JSON.parse(userData);
}

// ─────────────────────────────────────────
// isAuthenticated
// Devuelve true si hay alguien conectado
// Devuelve false si no hay nadie
// ─────────────────────────────────────────
export function isAuthenticated() {
  return getCurrentUser() !== null;
}

// ─────────────────────────────────────────
// isManager
// Devuelve true si el usuario conectado es manager
// ─────────────────────────────────────────
export function isManager() {
  const user = getCurrentUser();
  return user && user.role === 'manager';
}