import { generateId } from '../utils/helpers.js';

// Seed Data
const SEED_USERS = [
  {
    id: 'user-admin-001',
    email: 'admin@test.com',
    password: 'Admin123',
    name: 'Alex Administrator',
    role: 'admin',
    avatar: 'A',
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'user-001',
    email: 'user@test.com',
    password: 'User123',
    name: 'John User',
    role: 'user',
    avatar: 'J',
    createdAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 'user-002',
    email: 'jane@test.com',
    password: 'User123',
    name: 'Jane Smith',
    role: 'user',
    avatar: 'J',
    createdAt: '2024-01-20T00:00:00Z'
  }
];

const SEED_WORKSPACES = [
  {
    id: 'ws-001',
    name: 'Executive Suite A',
    type: 'Private Office',
    capacity: 4,
    location: 'Floor 10, East Wing',
    status: 'Available',
    hourlyRate: 75,
    amenities: ['WiFi', 'Projector', 'Whiteboard', 'Coffee Machine']
  },
  {
    id: 'ws-002',
    name: 'Conference Room Alpha',
    type: 'Meeting Room',
    capacity: 12,
    location: 'Floor 5, North Wing',
    status: 'Available',
    hourlyRate: 120,
    amenities: ['WiFi', 'Video Conferencing', 'Whiteboard', 'Catering Option']
  },
  {
    id: 'ws-003',
    name: 'Open Workspace Hub',
    type: 'Coworking',
    capacity: 30,
    location: 'Floor 2, Main Building',
    status: 'Available',
    hourlyRate: 25,
    amenities: ['WiFi', 'Standing Desks', 'Lounge Area', 'Kitchen']
  },
  {
    id: 'ws-004',
    name: 'Grand Auditorium',
    type: 'Auditorium',
    capacity: 200,
    location: 'Ground Floor, West Wing',
    status: 'Available',
    hourlyRate: 500,
    amenities: ['WiFi', 'Stage', 'Professional Audio', 'Lighting System', 'Recording']
  },
  {
    id: 'ws-005',
    name: 'Innovation Lab',
    type: 'Meeting Room',
    capacity: 8,
    location: 'Floor 7, Innovation Center',
    status: 'Available',
    hourlyRate: 90,
    amenities: ['WiFi', 'Interactive Display', 'Prototyping Tools', 'VR Equipment']
  },
  {
    id: 'ws-006',
    name: 'Corner Office B',
    type: 'Private Office',
    capacity: 2,
    location: 'Floor 12, Corner Suite',
    status: 'Unavailable',
    hourlyRate: 60,
    amenities: ['WiFi', 'City View', 'Mini Fridge', 'Ergonomic Furniture']
  }
];

const SEED_BOOKINGS = [
  {
    id: 'booking-001',
    userId: 'user-001',
    userName: 'John User',
    workspaceId: 'ws-002',
    workspaceName: 'Conference Room Alpha',
    date: '2024-12-20',
    startTime: '09:00',
    endTime: '11:00',
    reason: 'Quarterly team meeting with stakeholders',
    status: 'Approved',
    createdAt: '2024-12-10T10:30:00Z'
  },
  {
    id: 'booking-002',
    userId: 'user-001',
    userName: 'John User',
    workspaceId: 'ws-003',
    workspaceName: 'Open Workspace Hub',
    date: '2024-12-22',
    startTime: '14:00',
    endTime: '18:00',
    reason: 'Project sprint work session',
    status: 'Pending',
    createdAt: '2024-12-12T14:00:00Z'
  },
  {
    id: 'booking-003',
    userId: 'user-002',
    userName: 'Jane Smith',
    workspaceId: 'ws-001',
    workspaceName: 'Executive Suite A',
    date: '2024-12-21',
    startTime: '10:00',
    endTime: '12:00',
    reason: 'Client presentation and demo',
    status: 'Pending',
    createdAt: '2024-12-11T09:00:00Z'
  },
  {
    id: 'booking-004',
    userId: 'user-002',
    userName: 'Jane Smith',
    workspaceId: 'ws-004',
    workspaceName: 'Grand Auditorium',
    date: '2024-12-28',
    startTime: '09:00',
    endTime: '17:00',
    reason: 'Annual company all-hands meeting',
    status: 'Approved',
    createdAt: '2024-12-05T16:00:00Z'
  },
  {
    id: 'booking-005',
    userId: 'user-001',
    userName: 'John User',
    workspaceId: 'ws-005',
    workspaceName: 'Innovation Lab',
    date: '2024-12-19',
    startTime: '13:00',
    endTime: '15:00',
    reason: 'Product brainstorming session',
    status: 'Rejected',
    createdAt: '2024-12-08T11:00:00Z'
  },
  {
    id: 'booking-006',
    userId: 'user-002',
    userName: 'Jane Smith',
    workspaceId: 'ws-002',
    workspaceName: 'Conference Room Alpha',
    date: '2024-12-18',
    startTime: '15:00',
    endTime: '17:00',
    reason: 'Interview candidates for design position',
    status: 'Cancelled',
    createdAt: '2024-12-06T08:00:00Z'
  }
];

// Storage keys
const STORAGE_KEYS = {
  USERS: 'wbs_users',
  WORKSPACES: 'wbs_workspaces',
  BOOKINGS: 'wbs_bookings',
  SESSION: 'wbs_session',
  DARK_MODE: 'wbs_dark_mode'
};

// Initialize data if not exists
function initializeData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.WORKSPACES)) {
    localStorage.setItem(STORAGE_KEYS.WORKSPACES, JSON.stringify(SEED_WORKSPACES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(SEED_BOOKINGS));
  }
}

// Generic CRUD operations
function getAll(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function getById(key, id) {
  const items = getAll(key);
  return items.find(item => item.id === id);
}

function create(key, item) {
  const items = getAll(key);
  const newItem = { ...item, id: item.id || generateId(), createdAt: new Date().toISOString() };
  items.push(newItem);
  localStorage.setItem(key, JSON.stringify(items));
  return newItem;
}

function update(key, id, updates) {
  const items = getAll(key);
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(key, JSON.stringify(items));
    return items[index];
  }
  return null;
}

function remove(key, id) {
  const items = getAll(key);
  const filtered = items.filter(item => item.id !== id);
  localStorage.setItem(key, JSON.stringify(filtered));
  return filtered.length < items.length;
}

// Database API
export const db = {
  init: initializeData,
  
  // Users
  users: {
    getAll: () => getAll(STORAGE_KEYS.USERS),
    getById: (id) => getById(STORAGE_KEYS.USERS, id),
    getByEmail: (email) => getAll(STORAGE_KEYS.USERS).find(u => u.email === email),
    create: (user) => create(STORAGE_KEYS.USERS, user),
    update: (id, updates) => update(STORAGE_KEYS.USERS, id, updates),
    delete: (id) => remove(STORAGE_KEYS.USERS, id)
  },
  
  // Workspaces
  workspaces: {
    getAll: () => getAll(STORAGE_KEYS.WORKSPACES),
    getById: (id) => getById(STORAGE_KEYS.WORKSPACES, id),
    getAvailable: () => getAll(STORAGE_KEYS.WORKSPACES).filter(w => w.status === 'Available'),
    create: (workspace) => create(STORAGE_KEYS.WORKSPACES, workspace),
    update: (id, updates) => update(STORAGE_KEYS.WORKSPACES, id, updates),
    delete: (id) => remove(STORAGE_KEYS.WORKSPACES, id)
  },
  
  // Bookings
  bookings: {
    getAll: () => getAll(STORAGE_KEYS.BOOKINGS),
    getById: (id) => getById(STORAGE_KEYS.BOOKINGS, id),
    getByUserId: (userId) => getAll(STORAGE_KEYS.BOOKINGS).filter(b => b.userId === userId),
    create: (booking) => {
      // Check for duplicate bookings
      const existingBookings = getAll(STORAGE_KEYS.BOOKINGS);
      const duplicate = existingBookings.find(b => 
        b.workspaceId === booking.workspaceId &&
        b.date === booking.date &&
        b.status !== 'Cancelled' &&
        b.status !== 'Rejected' &&
        ((booking.startTime >= b.startTime && booking.startTime < b.endTime) ||
         (booking.endTime > b.startTime && booking.endTime <= b.endTime) ||
         (booking.startTime <= b.startTime && booking.endTime >= b.endTime))
      );
      if (duplicate) {
        throw new Error('This workspace is already booked for the selected time slot.');
      }
      return create(STORAGE_KEYS.BOOKINGS, booking);
    },
    update: (id, updates) => update(STORAGE_KEYS.BOOKINGS, id, updates),
    delete: (id) => remove(STORAGE_KEYS.BOOKINGS, id),
    approve: (id) => update(STORAGE_KEYS.BOOKINGS, id, { status: 'Approved' }),
    reject: (id) => update(STORAGE_KEYS.BOOKINGS, id, { status: 'Rejected' }),
    cancel: (id) => update(STORAGE_KEYS.BOOKINGS, id, { status: 'Cancelled' })
  },
  
  // Session
  session: {
    get: () => {
      const session = localStorage.getItem(STORAGE_KEYS.SESSION);
      return session ? JSON.parse(session) : null;
    },
    set: (user) => {
      const sessionData = { ...user, loginAt: new Date().toISOString() };
      delete sessionData.password;
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
      return sessionData;
    },
    clear: () => {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  },
  
  // Dark Mode
  darkMode: {
    get: () => localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true',
    set: (value) => localStorage.setItem(STORAGE_KEYS.DARK_MODE, String(value))
  }
};
