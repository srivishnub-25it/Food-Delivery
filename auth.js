/* ==========================================================================
   DeliveryPro - Simulated Authentication & Role-Based Access Control (RBAC)
   ========================================================================== */

window.DP = window.DP || {};

DP.auth = (() => {
  const USERS_KEY = 'deliverypro_users_v1';
  const SESSION_KEY = 'deliverypro_auth_v1';

  const DEMO_USERS = [
    {
      id: 'USR-1',
      name: 'Aarav Sharma',
      email: 'admin@deliverypro.in',
      password: 'Admin@123',
      role: 'Admin',
      phone: '+91 98000 00001'
    },
    {
      id: 'USR-2',
      name: 'Meera Krishnan',
      email: 'manager@spicegarden.in',
      password: 'Manager@123',
      role: 'Restaurant Manager',
      restaurantId: 'REST-101',
      phone: '+91 98450 11223'
    },
    {
      id: 'USR-3',
      name: 'Rahul Kumar',
      email: 'rahul@deliverypro.in',
      password: 'Partner@123',
      role: 'Delivery Partner',
      partnerId: 'DP-201',
      phone: '+91 99001 12345'
    },
    {
      id: 'USR-4',
      name: 'Ananya Sharma',
      email: 'ananya@customer.in',
      password: 'Customer@123',
      role: 'Customer',
      customerId: 'CUST-301',
      phone: '+91 98111 10001'
    }
  ];

  // Role permissions defining allowed modules
  const ROLE_PERMISSIONS = {
    'Admin': ['dashboard', 'orders', 'restaurants', 'delivery', 'tracking', 'routes', 'customers', 'payments', 'reviews', 'reports', 'settings'],
    'Restaurant Manager': ['dashboard', 'orders', 'restaurants', 'tracking', 'reviews', 'reports', 'settings'],
    'Delivery Partner': ['dashboard', 'orders', 'tracking', 'routes', 'reviews', 'settings'],
    'Customer': ['dashboard', 'restaurants', 'orders', 'tracking', 'payments', 'reviews', 'settings']
  };

  function getUsers() {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS));
      return [...DEMO_USERS];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : [...DEMO_USERS];
    } catch {
      return [...DEMO_USERS];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try {
      const local = localStorage.getItem(SESSION_KEY);
      if (local) return JSON.parse(local);
      const sess = sessionStorage.getItem(SESSION_KEY);
      return sess ? JSON.parse(sess) : null;
    } catch {
      return null;
    }
  }

  function setSession(user, remember = true) {
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      restaurantId: user.restaurantId || '',
      partnerId: user.partnerId || '',
      customerId: user.customerId || '',
      loggedInAt: new Date().toISOString()
    };
    const serialized = JSON.stringify(safeUser);
    if (remember) {
      localStorage.setItem(SESSION_KEY, serialized);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, serialized);
      localStorage.removeItem(SESSION_KEY);
    }
    return safeUser;
  }

  function updateProfile(updates) {
    const session = getSession();
    if (!session) return null;
    const users = getUsers();
    const idx = users.findIndex(u => u.id === session.id || u.email === session.email);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      saveUsers(users);
    }
    const updated = { ...session, ...updates };
    if (localStorage.getItem(SESSION_KEY)) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    }
    return updated;
  }

  function login(email, password, role, remember = true) {
    const users = getUsers();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { ok: false, error: 'No account found with that email address.' };
    }
    if (user.password !== password) {
      return { ok: false, error: 'Incorrect password. Please verify or use demo credentials below.' };
    }
    if (role && user.role !== role) {
      return { ok: false, error: `This account is registered as "${user.role}", not "${role}".` };
    }
    const session = setSession(user, remember);
    return { ok: true, user: session };
  }

  function register({ name, email, password, role, phone }) {
    const users = getUsers();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: 'USR-' + Date.now(),
      name: name.trim(),
      email: cleanEmail,
      password,
      role,
      phone: phone || '+91 98000 00000'
    };
    users.push(newUser);
    saveUsers(users);
    const session = setSession(newUser, true);
    return { ok: true, user: session };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  }

  function canAccess(viewId, role) {
    const allowed = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS['Admin'];
    return allowed.includes(viewId);
  }

  function getAllowedViews(role) {
    return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS['Admin'];
  }

  function getDemoCredentials() {
    return DEMO_USERS;
  }

  function initLoginPage() {
    DP.utils.applyTheme(DP.utils.getTheme());
    const form = document.getElementById('loginForm');
    if (!form) return;

    // If already logged in, redirect to dashboard
    if (getSession()) {
      window.location.href = 'index.html';
      return;
    }

    const emailInput = document.getElementById('loginEmail');
    const passInput = document.getElementById('loginPassword');
    const roleSelect = document.getElementById('loginRole');
    const rememberInput = document.getElementById('rememberMe');
    const alertBox = document.getElementById('loginAlert');
    const toggleBtn = document.getElementById('toggleLoginPassword');

    toggleBtn.addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      toggleBtn.innerHTML = `<i data-lucide="${isPass ? 'eye-off' : 'eye'}" style="width:17px;height:17px;"></i>`;
      DP.utils.refreshIcons();
    });

    // Demo quick-fill & login buttons
    document.querySelectorAll('[data-demo-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetRole = btn.getAttribute('data-demo-role');
        const demo = DEMO_USERS.find(u => u.role === targetRole);
        if (!demo) return;
        emailInput.value = demo.email;
        passInput.value = demo.password;
        roleSelect.value = demo.role;
        const res = login(demo.email, demo.password, demo.role, true);
        if (res.ok) {
          window.location.href = 'index.html';
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      document.getElementById('loginEmailErr').textContent = '';
      document.getElementById('loginPassErr').textContent = '';
      alertBox.classList.add('hidden');

      const email = emailInput.value.trim();
      const pass = passInput.value;
      const role = roleSelect.value;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('loginEmailErr').textContent = 'Please enter a valid email address.';
        valid = false;
      }
      if (pass.length < 6) {
        document.getElementById('loginPassErr').textContent = 'Password must be at least 6 characters.';
        valid = false;
      }
      if (!valid) return;

      const result = login(email, pass, role, rememberInput.checked);
      if (!result.ok) {
        alertBox.textContent = result.error;
        alertBox.className = 'auth-alert error';
        alertBox.classList.remove('hidden');
        return;
      }
      window.location.href = 'index.html';
    });

    DP.utils.refreshIcons();
  }

  function initRegisterPage() {
    DP.utils.applyTheme(DP.utils.getTheme());
    const form = document.getElementById('registerForm');
    if (!form) return;

    const nameInput = document.getElementById('regName');
    const emailInput = document.getElementById('regEmail');
    const phoneInput = document.getElementById('regPhone');
    const roleSelect = document.getElementById('regRole');
    const passInput = document.getElementById('regPassword');
    const confirmInput = document.getElementById('regConfirmPassword');
    const alertBox = document.getElementById('registerAlert');
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    document.getElementById('toggleRegPassword').addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      confirmInput.type = isPass ? 'text' : 'password';
      document.getElementById('toggleRegPassword').innerHTML = `<i data-lucide="${isPass ? 'eye-off' : 'eye'}" style="width:17px;height:17px;"></i>`;
      DP.utils.refreshIcons();
    });

    passInput.addEventListener('input', () => {
      const v = passInput.value;
      let score = 0;
      if (v.length >= 6) score++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
      if (/\d/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v)) score++;
      const colors = ['#DC2626', '#EAB308', '#F97316', '#16A34A'];
      const labels = ['Weak', 'Fair', 'Good', 'Strong'];
      strengthFill.style.width = `${(score / 4) * 100}%`;
      strengthFill.style.backgroundColor = colors[Math.max(0, score - 1)] || '#E2E8F0';
      strengthText.textContent = v ? `Strength: ${labels[Math.max(0, score - 1)]}` : '';
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      ['regNameErr', 'regEmailErr', 'regPassErr', 'regConfirmErr'].forEach(id => {
        document.getElementById(id).textContent = '';
      });
      alertBox.classList.add('hidden');

      if (nameInput.value.trim().length < 2) {
        document.getElementById('regNameErr').textContent = 'Full name is required (min 2 characters).';
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        document.getElementById('regEmailErr').textContent = 'Please enter a valid email address.';
        valid = false;
      }
      if (passInput.value.length < 6) {
        document.getElementById('regPassErr').textContent = 'Password must be at least 6 characters.';
        valid = false;
      }
      if (confirmInput.value !== passInput.value) {
        document.getElementById('regConfirmErr').textContent = 'Passwords do not match.';
        valid = false;
      }
      if (!valid) return;

      const res = register({
        name: nameInput.value,
        email: emailInput.value,
        password: passInput.value,
        role: roleSelect.value,
        phone: phoneInput.value
      });

      if (!res.ok) {
        alertBox.textContent = res.error;
        alertBox.className = 'auth-alert error';
        alertBox.classList.remove('hidden');
        return;
      }

      alertBox.textContent = 'Account created successfully! Redirecting to dashboard...';
      alertBox.className = 'auth-alert success';
      alertBox.classList.remove('hidden');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 650);
    });

    DP.utils.refreshIcons();
  }

  return {
    getSession,
    login,
    register,
    logout,
    updateProfile,
    canAccess,
    getAllowedViews,
    getDemoCredentials,
    initLoginPage,
    initRegisterPage
  };
})();
