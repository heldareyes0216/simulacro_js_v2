import { db } from './database.js';

export const authService = {
  login(email, password) {
    const user = db.users.getByEmail(email);
    
    if (!user) {
      throw new Error('User not found. Please check your email.');
    }
    
    if (user.password !== password) {
      throw new Error('Invalid password. Please try again.');
    }
    
    return db.session.set(user);
  },
  
  logout() {
    db.session.clear();
  },
  
  getCurrentUser() {
    return db.session.get();
  },
  
  isAuthenticated() {
    return db.session.get() !== null;
  },
  
  isAdmin() {
    const user = db.session.get();
    return user && user.role === 'admin';
  },
  
  hasRole(role) {
    const user = db.session.get();
    return user && user.role === role;
  }
};
