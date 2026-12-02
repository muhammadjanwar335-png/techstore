/**
 * TECHSTORE - Authentication Management (Vanilla JS & LocalStorage)
 * Handles login, registration, session guards, and role-based redirects
 */

const TechAuth = {
  // Determine relative root prefix based on current window location
  getRootPrefix() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (path.includes('/pages/admin/') || path.includes('/pages/customer/') || path.includes('/pages/supplier/')) {
      return '../../';
    }
    if (path.includes('/auth/') || path.includes('/invoice/')) {
      return '../';
    }
    return './';
  },

  getCurrentUser() {
    try {
      if (typeof TechStorage !== 'undefined') {
        if (typeof TechStorage.getCurrentUser === 'function') {
          const user = TechStorage.getCurrentUser();
          if (user) return user;
        } else if (typeof TechStorage.getSession === 'function') {
          const session = TechStorage.getSession();
          if (session) return session;
        }
      }
      const raw = localStorage.getItem('techstore_session') || localStorage.getItem('techstore_user');
      if (raw && raw !== 'undefined' && raw !== 'null') {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[TechAuth] Error getting user session:', e);
    }
    return null;
  },

  getRedirectUrl(role) {
    const root = this.getRootPrefix();
    switch (role) {
      case 'admin':
        return root + 'pages/admin/dashboard.html';
      case 'supplier':
        return root + 'pages/supplier/dashboard.html';
      case 'customer':
      default:
        return root + 'pages/customer/dashboard.html';
    }
  },

  login(identifier, password) {
    if (!identifier || !password) {
      return { success: false, message: 'Username/Email dan Password wajib diisi.' };
    }

    const cleanId = identifier.trim().toLowerCase();
    let users = [];

    try {
      if (typeof TechStorage !== 'undefined' && typeof TechStorage.getUsers === 'function') {
        users = TechStorage.getUsers() || [];
      } else {
        const rawUsers = localStorage.getItem('techstore_users');
        if (rawUsers) users = JSON.parse(rawUsers);
      }
    } catch (e) {
      console.warn('[TechAuth] Error reading users list:', e);
    }

    if (!Array.isArray(users) || users.length === 0) {
      users = [
        { id: 'USR-ADMIN-01', username: 'admin', email: 'admin@techstore.com', password: 'admin123', role: 'admin', name: 'Super Administrator' },
        { id: 'USR-CUST-01', username: 'customer', email: 'customer@techstore.com', password: 'customer123', role: 'customer', name: 'Budi Santoso' },
        { id: 'USR-SUPP-01', username: '  ', email: 'supplier@techstore.com', password: 'supplier123', role: 'supplier', name: 'Hendra Wijaya', companyName: 'PT Nusantara Peripheral Utama' }
      ];
      try {
        localStorage.setItem('techstore_users', JSON.stringify(users));
      } catch (e) {}
    }

    const user = users.find(u => 
      ((u.email && u.email.toLowerCase() === cleanId) || (u.username && u.username.toLowerCase() === cleanId)) && 
      u.password === password
    );

    if (!user) {
      return { success: false, message: 'Email/Username atau Password tidak sesuai.' };
    }

    if (user.status && user.status === 'inactive') {
      return { success: false, message: 'Akun Anda sedang dinonaktifkan. Hubungi Admin.' };
    }

    // Set active session in both TechStorage and direct LocalStorage
    try {
      if (typeof TechStorage !== 'undefined') {
        if (typeof TechStorage.setCurrentUser === 'function') {
          TechStorage.setCurrentUser(user);
        } else if (typeof TechStorage.login === 'function') {
          TechStorage.login(cleanId, password);
        }
      }
      localStorage.setItem('techstore_session', JSON.stringify(user));
      localStorage.setItem('techstore_user', JSON.stringify(user));
    } catch (e) {
      console.error('[TechAuth] Error saving session to storage:', e);
    }

    return { 
      success: true, 
      user, 
      redirectUrl: this.getRedirectUrl(user.role) 
    };
  },

  registerCustomer(data) {
    const { name, username, email, password, phone, address } = data;
    if (!name || !username || !email || !password) {
      return { success: false, message: 'Mohon lengkapi semua kolom wajib bertanda (*).' };
    }

    const users = TechStorage.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUser = username.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Email sudah terdaftar. Gunakan email lain.' };
    }
    if (users.some(u => u.username.toLowerCase() === cleanUser)) {
      return { success: false, message: 'Username sudah digunakan. Pilih username lain.' };
    }

    const newUser = {
      id: 'USR-' + Date.now(),
      name: name.trim(),
      username: cleanUser,
      email: cleanEmail,
      password: password,
      role: 'customer',
      phone: phone || '',
      address: address || '',
      createdAt: new Date().toISOString()
    };

    TechStorage.saveUser(newUser);
    TechStorage.setCurrentUser(newUser);

    return {
      success: true,
      user: newUser,
      redirectUrl: this.getRedirectUrl('customer')
    };
  },

  registerSupplier(data) {
    const { name, companyName, username, email, password, phone, address, bankName, bankAccountNumber } = data;
    if (!name || !companyName || !username || !email || !password) {
      return { success: false, message: 'Mohon lengkapi nama PIC, nama perusahaan, email, dan password.' };
    }

    const users = TechStorage.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUser = username.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Email sudah terdaftar. Gunakan email lain.' };
    }
    if (users.some(u => u.username.toLowerCase() === cleanUser)) {
      return { success: false, message: 'Username sudah digunakan. Pilih username lain.' };
    }

    const newSupplier = {
      id: 'SUP-' + Date.now(),
      name: name.trim(),
      companyName: companyName.trim(),
      username: cleanUser,
      email: cleanEmail,
      password: password,
      role: 'supplier',
      phone: phone || '',
      address: address || '',
      bankName: bankName || 'BCA',
      bankAccountNumber: bankAccountNumber || '',
      bankAccount: bankAccountNumber || '',
      verified: true,
      createdAt: new Date().toISOString()
    };

    TechStorage.saveUser(newSupplier);
    TechStorage.setCurrentUser(newSupplier);

    return {
      success: true,
      user: newSupplier,
      redirectUrl: this.getRedirectUrl('supplier')
    };
  },

  logout() {
    try {
      if (typeof TechStorage !== 'undefined') {
        if (typeof TechStorage.logoutUser === 'function') {
          TechStorage.logoutUser();
        } else if (typeof TechStorage.logout === 'function') {
          TechStorage.logout();
        }
      }
      localStorage.removeItem('techstore_session');
      localStorage.removeItem('techstore_user');
    } catch (e) {
      console.warn('[TechAuth] Error during logout:', e);
    }
    const root = this.getRootPrefix();
    window.location.href = root + 'index.html';
  },

  /**
   * Guard protected page: Ensure current user is logged in with authorized role
   * @param {Array<string>} allowedRoles e.g. ['admin'] or ['customer'] or ['supplier']
   * @returns {Object|null} current active user
   */
  requireAuth(allowedRoles = []) {
    const user = this.getCurrentUser();
    const root = this.getRootPrefix();

    if (!user) {
      alert('Akses ditolak: Silakan login terlebih dahulu untuk mengakses halaman ini.');
      window.location.href = root + 'login.html';
      return null;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      alert(`Akses ditolak: Role akun Anda (${user.role.toUpperCase()}) tidak memiliki izin ke halaman ini.`);
      window.location.href = this.getRedirectUrl(user.role);
      return null;
    }

    return user;
  },

  /**
   * Demo Helper: Quick fill or quick login for presentation
   */
  quickFillDemo(role) {
    let email = '';
    let pass = '';

    if (role === 'admin') {
      email = 'admin@techstore.com';
      pass = 'admin123';
    } else if (role === 'supplier') {
      email = 'supplier@techstore.com';
      pass = 'supplier123';
    } else {
      email = 'customer@techstore.com';
      pass = 'customer123';
    }

    const emailInput = document.getElementById('loginIdentifier') || document.getElementById('email') || document.querySelector('input[type="email"], input[name="username"]');
    const passInput = document.getElementById('loginPassword') || document.getElementById('password') || document.querySelector('input[type="password"]');

    if (emailInput) emailInput.value = email;
    if (passInput) passInput.value = pass;
  }
};

// Global shorthand for inline script accessibility
window.TechAuth = TechAuth;
