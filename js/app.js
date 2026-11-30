/* ==========================================================================
   DeliveryPro - Application Router, Topbar, Sidebar, Settings & Chat Support
   ========================================================================== */

window.DP = window.DP || {};

DP.app = (() => {
  let currentView = 'dashboard';
  let viewContext = null;
  let activeTimers = [];

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', section: 'Core' },
    { id: 'orders', label: 'Orders', icon: 'shopping-bag', section: 'Core', badgeKey: 'activeOrders' },
    { id: 'restaurants', label: 'Restaurants', icon: 'store', section: 'Operations', badgeKey: 'openRestaurants' },
    { id: 'delivery', label: 'Delivery Partners', icon: 'bike', section: 'Operations', badgeKey: 'availablePartners' },
    { id: 'tracking', label: 'Live Tracking', icon: 'map-pin', section: 'Operations' },
    { id: 'routes', label: 'Route Optimization', icon: 'route', section: 'Operations' },
    { id: 'customers', label: 'Customers', icon: 'users', section: 'Management' },
    { id: 'payments', label: 'Payments', icon: 'credit-card', section: 'Management' },
    { id: 'reviews', label: 'Reviews & Ratings', icon: 'star', section: 'Management' },
    { id: 'reports', label: 'Reports', icon: 'bar-chart-3', section: 'Analytics' },
    { id: 'settings', label: 'Settings', icon: 'settings', section: 'System' }
  ];

  function registerTimer(timerId) {
    activeTimers.push(timerId);
  }

  function clearTimers() {
    activeTimers.forEach(id => clearInterval(id));
    activeTimers = [];
  }

  function getInitials(name) {
    return String(name || 'DP')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('');
  }

  function getBadgeCounts() {
    const s = DP.data.getState();
    return {
      activeOrders: s.orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status)).length,
      openRestaurants: s.restaurants.filter(r => r.status === 'Open').length,
      availablePartners: s.partners.filter(p => p.status === 'Available').length
    };
  }

  function renderSidebar() {
    const user = DP.auth.getSession();
    if (!user) return;

    const pill = document.getElementById('sidebarRolePill');
    pill.innerHTML = `
      <div class="role-avatar">${DP.utils.escapeHTML(getInitials(user.name))}</div>
      <div class="role-meta">
        <div class="role-name">${DP.utils.escapeHTML(user.name)}</div>
        <div class="role-badge">${DP.utils.escapeHTML(user.role)}</div>
      </div>
    `;

    const counts = getBadgeCounts();
    const nav = document.getElementById('sidebarNav');
    let html = '';
    let lastSection = '';

    NAV_ITEMS.forEach(item => {
      if (!DP.auth.canAccess(item.id, user.role)) return;
      if (item.section !== lastSection) {
        html += `<div class="nav-section-label">${item.section}</div>`;
        lastSection = item.section;
      }
      const isActive = item.id === currentView ? 'active' : '';
      const countVal = item.badgeKey ? counts[item.badgeKey] : null;
      html += `
        <button type="button" class="nav-item ${isActive}" data-nav="${item.id}">
          <i data-lucide="${item.icon}"></i>
          <span>${item.label}</span>
          ${countVal !== null ? `<span class="nav-count">${countVal}</span>` : ''}
        </button>
      `;
    });

    html += `
      <div class="nav-section-label">Account</div>
      <button type="button" class="nav-item nav-logout" id="sidebarLogoutBtn">
        <i data-lucide="log-out"></i>
        <span>Logout</span>
      </button>
    `;

    nav.innerHTML = html;

    nav.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(btn.getAttribute('data-nav'));
      });
    });

    document.getElementById('sidebarLogoutBtn').addEventListener('click', () => {
      DP.auth.logout();
    });

    DP.utils.refreshIcons();
  }

  function updateTopbarUser() {
    const user = DP.auth.getSession();
    if (!user) return;
    document.getElementById('topbarAvatar').textContent = getInitials(user.name);
    document.getElementById('topbarUserName').textContent = user.name;
    document.getElementById('topbarUserRole').textContent = user.role;
    document.getElementById('dropUserName').textContent = user.name;
    document.getElementById('dropUserEmail').textContent = user.email;
  }

  function updateThemeButton() {
    const theme = DP.utils.getTheme();
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${theme === 'dark' ? 'sun' : 'moon'}" style="width:17px;height:17px;"></i>`;
      DP.utils.refreshIcons();
    }
  }

  function refreshNotificationsUI() {
    const state = DP.data.getState();
    const unread = state.notifications.filter(n => n.unread).length;
    const badge = document.getElementById('notifBadge');
    if (unread > 0) {
      badge.textContent = unread > 9 ? '9+' : String(unread);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    const list = document.getElementById('notifList');
    if (!state.notifications.length) {
      list.innerHTML = `<div class="p-4 text-center text-xs text-muted" style="padding:24px;">No notifications right now.</div>`;
      return;
    }

    list.innerHTML = state.notifications.map(n => `
      <div class="dropdown-notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.id}">
        <div class="stat-icon ${n.type === 'success' ? 'green' : n.type === 'warning' ? 'yellow' : 'orange'}" style="width:32px;height:32px;flex-shrink:0;">
          <i data-lucide="${n.type === 'success' ? 'check-circle' : n.type === 'warning' ? 'alert-triangle' : 'bell'}" style="width:15px;height:15px;"></i>
        </div>
        <div style="flex:1;min-width:0;">
          <div class="text-xs font-semibold">${DP.utils.escapeHTML(n.title)}</div>
          <div class="text-xs text-muted" style="margin-top:2px;">${DP.utils.escapeHTML(n.message)}</div>
          <div class="text-xs" style="color:var(--text-muted);font-size:0.68rem;margin-top:4px;">${DP.utils.formatTimeAgo(n.time)}</div>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-notif-id]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-notif-id');
        DP.data.updateState(s => {
          const item = s.notifications.find(x => x.id === id);
          if (item) item.unread = false;
        });
        refreshNotificationsUI();
      });
    });

    DP.utils.refreshIcons();
  }

  function setupGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    const resultsBox = document.getElementById('globalSearchResults');

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        resultsBox.classList.add('hidden');
        return;
      }

      const s = DP.data.getState();
      const user = DP.auth.getSession();
      const matches = [];

      if (DP.auth.canAccess('orders', user.role)) {
        s.orders.filter(o =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.restaurantName.toLowerCase().includes(q) ||
          o.items.toLowerCase().includes(q)
        ).slice(0, 4).forEach(o => {
          matches.push({
            view: 'orders',
            ctx: { highlightId: o.id },
            title: `${o.id} — ${o.customerName}`,
            sub: `${o.restaurantName} • ${DP.utils.formatCurrency(o.amount)}`,
            badge: o.status
          });
        });
      }

      if (DP.auth.canAccess('restaurants', user.role)) {
        s.restaurants.filter(r =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
        ).slice(0, 3).forEach(r => {
          matches.push({
            view: 'restaurants',
            ctx: { search: r.name },
            title: r.name,
            sub: `${r.cuisine} • ${r.location}`,
            badge: r.status
          });
        });
      }

      if (DP.auth.canAccess('delivery', user.role)) {
        s.partners.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.vehicleType.toLowerCase().includes(q)
        ).slice(0, 3).forEach(p => {
          matches.push({
            view: 'delivery',
            ctx: { search: p.name },
            title: p.name,
            sub: `Partner • ${p.vehicleType}`,
            badge: p.status
          });
        });
      }

      if (DP.auth.canAccess('customers', user.role)) {
        s.customers.filter(c =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
        ).slice(0, 3).forEach(c => {
          matches.push({
            view: 'customers',
            ctx: { search: c.name },
            title: c.name,
            sub: `Customer • ${c.email}`,
            badge: 'Customer'
          });
        });
      }

      if (!matches.length) {
        resultsBox.innerHTML = `<div class="text-xs text-muted text-center" style="padding:16px;">No matching records for "${DP.utils.escapeHTML(q)}"</div>`;
      } else {
        resultsBox.innerHTML = matches.map((m, idx) => `
          <div class="search-result-item" data-sr-idx="${idx}">
            <div>
              <div class="text-sm font-semibold">${DP.utils.escapeHTML(m.title)}</div>
              <div class="text-xs text-muted">${DP.utils.escapeHTML(m.sub)}</div>
            </div>
            ${DP.utils.statusBadge(m.badge)}
          </div>
        `).join('');

        resultsBox.querySelectorAll('[data-sr-idx]').forEach(el => {
          el.addEventListener('click', () => {
            const picked = matches[Number(el.getAttribute('data-sr-idx'))];
            resultsBox.classList.add('hidden');
            input.value = '';
            navigate(picked.view, picked.ctx);
          });
        });
      }

      resultsBox.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.global-search-wrap')) {
        resultsBox.classList.add('hidden');
      }
    });
  }

  function closeAllDropdowns() {
    document.getElementById('notifDropdown').classList.add('hidden');
    document.getElementById('profileDropdown').classList.add('hidden');
  }

  function openMobileSidebar(open) {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (open) {
      sb.classList.add('open');
      bd.classList.add('open');
    } else {
      sb.classList.remove('open');
      bd.classList.remove('open');
    }
  }

  function openRoleSwitcher() {
    const demos = DP.auth.getDemoCredentials();
    const current = DP.auth.getSession();
    DP.utils.openModal({
      title: 'Switch Demo Role',
      size: 'modal-sm',
      bodyHTML: `
        <p class="text-sm text-muted mb-3">Preview DeliveryPro from any user role perspective. All LocalStorage data stays synced.</p>
        <div class="flex-col gap-2">
          ${demos.map(d => `
            <button type="button" class="btn ${current.role === d.role ? 'btn-primary' : 'btn-outline'} w-full justify-between" data-switch-role="${d.role}">
              <span><strong>${DP.utils.escapeHTML(d.role)}</strong> (${DP.utils.escapeHTML(d.name)})</span>
              <span class="text-xs">${current.role === d.role ? 'Active' : 'Switch →'}</span>
            </button>
          `).join('')}
        </div>
      `
    });
    document.querySelectorAll('[data-switch-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetRole = btn.getAttribute('data-switch-role');
        const demo = demos.find(x => x.role === targetRole);
        if (demo) {
          DP.auth.login(demo.email, demo.password, demo.role, true);
          DP.utils.closeModal();
          updateTopbarUser();
          renderSidebar();
          navigate('dashboard');
          DP.utils.showToast('Role Switched', `Now viewing as ${demo.role}`, 'success');
        }
      });
    });
  }

  function renderSettingsView(container) {
    const user = DP.auth.getSession();
    const settings = DP.data.getSettings();
    const state = DP.data.getState();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings &amp; Profile</h1>
          <p class="page-subtitle">Manage your account details, UI preferences, simulated emails, and LocalStorage data.</p>
        </div>
      </div>

      <div class="charts-grid-2">
        <!-- Profile Settings -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Profile Settings</h3>
            <span class="badge badge-primary">${DP.utils.escapeHTML(user.role)}</span>
          </div>
          <div class="card-body">
            <form id="profileSettingsForm">
              <div class="form-group">
                <label class="form-label" for="profName">Display Name</label>
                <input type="text" id="profName" class="form-control" value="${DP.utils.escapeHTML(user.name)}" required />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="profEmail">Email Address</label>
                  <input type="email" id="profEmail" class="form-control" value="${DP.utils.escapeHTML(user.email)}" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="profPhone">Phone Number</label>
                  <input type="tel" id="profPhone" class="form-control" value="${DP.utils.escapeHTML(user.phone || '+91 98000 00000')}" />
                </div>
              </div>
              <button type="submit" class="btn btn-primary">
                <i data-lucide="save"></i>
                <span>Save Profile</span>
              </button>
            </form>
          </div>
        </div>

        <!-- Preferences & Data Controls -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Preferences &amp; Data Controls</h3>
          </div>
          <div class="card-body flex-col gap-4">
            <label class="flex items-center justify-between" style="cursor:pointer;">
              <div>
                <div class="text-sm font-semibold">Dark Mode</div>
                <div class="text-xs text-muted">Switch between light and dark SaaS themes</div>
              </div>
              <input type="checkbox" id="prefDarkMode" ${DP.utils.getTheme() === 'dark' ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary);" />
            </label>

            <label class="flex items-center justify-between" style="cursor:pointer;">
              <div>
                <div class="text-sm font-semibold">Simulated Email Notifications</div>
                <div class="text-xs text-muted">Log simulated emails on order &amp; payment events</div>
              </div>
              <input type="checkbox" id="prefEmailSim" ${settings.emailSimEnabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary);" />
            </label>

            <label class="flex items-center justify-between" style="cursor:pointer;">
              <div>
                <div class="text-sm font-semibold">Toast Alerts</div>
                <div class="text-xs text-muted">Show instant confirmation popups after actions</div>
              </div>
              <input type="checkbox" id="prefToasts" ${settings.toastEnabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary);" />
            </label>

            <label class="flex items-center justify-between" style="cursor:pointer;">
              <div>
                <div class="text-sm font-semibold">Compact Table Density</div>
                <div class="text-xs text-muted">Reduce table row padding for denser data views</div>
              </div>
              <input type="checkbox" id="prefCompact" ${settings.compactMode ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary);" />
            </label>

            <div class="dropdown-divider"></div>

            <div class="flex gap-3" style="flex-wrap:wrap;">
              <button type="button" id="exportJsonBtn" class="btn btn-outline">
                <i data-lucide="download"></i>
                <span>Export Data (JSON)</span>
              </button>
              <button type="button" id="resetDemoDataBtn" class="btn btn-danger">
                <i data-lucide="rotate-ccw"></i>
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Simulated Email Outbox -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Simulated Email Notification Log</h3>
            <p class="text-xs text-muted">Frontend simulation of automated order &amp; payment emails</p>
          </div>
          <span class="badge badge-info">${state.emailLogs.length} emails logged</span>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Recipient</th>
                <th>Subject</th>
                <th>Message Preview</th>
                <th>Sent</th>
              </tr>
            </thead>
            <tbody>
              ${state.emailLogs.length ? state.emailLogs.map(e => `
                <tr>
                  <td class="font-semibold">${DP.utils.escapeHTML(e.id)}</td>
                  <td>${DP.utils.escapeHTML(e.to)}</td>
                  <td class="font-semibold">${DP.utils.escapeHTML(e.subject)}</td>
                  <td class="text-muted">${DP.utils.escapeHTML(e.body)}</td>
                  <td class="text-xs text-muted">${DP.utils.formatTimeAgo(e.sentAt)}</td>
                </tr>
              `).join('') : `<tr><td colspan="5" class="text-center text-muted" style="padding:24px;">No simulated emails logged yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('profileSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profName').value.trim();
      const email = document.getElementById('profEmail').value.trim();
      const phone = document.getElementById('profPhone').value.trim();
      if (!name || !email) {
        DP.utils.showToast('Validation Error', 'Name and email are required.', 'error');
        return;
      }
      DP.auth.updateProfile({ name, email, phone });
      updateTopbarUser();
      renderSidebar();
      DP.utils.showToast('Profile Updated', 'Your profile settings were saved.', 'success');
    });

    document.getElementById('prefDarkMode').addEventListener('change', (e) => {
      DP.utils.applyTheme(e.target.checked ? 'dark' : 'light');
      updateThemeButton();
    });

    document.getElementById('prefEmailSim').addEventListener('change', (e) => {
      DP.data.saveSettings({ emailSimEnabled: e.target.checked });
      DP.utils.showToast('Preference Saved', `Simulated emails ${e.target.checked ? 'enabled' : 'disabled'}.`, 'info');
    });

    document.getElementById('prefToasts').addEventListener('change', (e) => {
      DP.data.saveSettings({ toastEnabled: e.target.checked });
    });

    document.getElementById('prefCompact').addEventListener('change', (e) => {
      DP.data.saveSettings({ compactMode: e.target.checked });
      document.body.classList.toggle('compact-mode', e.target.checked);
      DP.utils.showToast('Density Updated', `Compact mode ${e.target.checked ? 'on' : 'off'}.`, 'info');
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      const dataStr = JSON.stringify(DP.data.getState(), null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deliverypro-backup-${DP.utils.todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      DP.utils.showToast('Backup Downloaded', 'Exported full LocalStorage snapshot.', 'success');
    });

    document.getElementById('resetDemoDataBtn').addEventListener('click', async () => {
      const ok = await DP.utils.confirmDialog({
        title: 'Reset All Demo Data?',
        message: 'This will restore initial sample orders, restaurants, partners, customers, payments, and reviews.',
        confirmText: 'Reset Data',
        danger: true
      });
      if (ok) {
        DP.data.resetState();
        refreshAllBadges();
        renderSettingsView(container);
        DP.utils.showToast('Data Reset', 'Restored clean DeliveryPro sample dataset.', 'success');
      }
    });

    DP.utils.refreshIcons();
  }

  function setupChatSupport() {
    const fab = document.getElementById('chatFab');
    const widget = document.getElementById('chatWidget');
    const closeBtn = document.getElementById('closeChatBtn');
    const msgBox = document.getElementById('chatMessages');
    const form = document.getElementById('chatForm');
    const input = document.getElementById('chatInput');

    function renderMessages() {
      const history = DP.data.getChatHistory();
      msgBox.innerHTML = history.map(m => `
        <div class="chat-bubble ${m.sender}">${DP.utils.escapeHTML(m.text)}</div>
      `).join('');
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function sendUserQuery(text) {
      const q = text.trim();
      if (!q) return;
      const history = DP.data.getChatHistory();
      history.push({ sender: 'user', text: q, time: new Date().toISOString() });

      const lower = q.toLowerCase();
      const s = DP.data.getState();
      let reply = 'Thanks for reaching out! You can manage orders, partners, payments, and live tracking directly from the left sidebar.';

      if (lower.includes('track') || lower.includes('order')) {
        const active = s.orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status));
        reply = `There are currently ${active.length} active order(s) in progress${active[0] ? ` (e.g., ${active[0].id} is "${active[0].status}")` : ''}. Open "Live Tracking" to inspect or simulate live stages!`;
      } else if (lower.includes('refund') || lower.includes('payment')) {
        reply = 'Simulated refunds can be issued from the Payments module on any "Successful" transaction. No real card details are stored.';
      } else if (lower.includes('dispatch') || lower.includes('partner') || lower.includes('route')) {
        const avail = s.partners.filter(p => p.status === 'Available').length;
        reply = `${avail} delivery partner(s) are currently Available. Use "Delivery Partners" to assign orders or "Route Optimization" to compare stop sequences.`;
      }

      history.push({ sender: 'bot', text: reply, time: new Date().toISOString() });
      DP.data.saveChatHistory(history);
      renderMessages();
    }

    fab.addEventListener('click', () => {
      widget.classList.toggle('hidden');
      if (!widget.classList.contains('hidden')) {
        renderMessages();
        input.focus();
      }
    });

    closeBtn.addEventListener('click', () => widget.classList.add('hidden'));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sendUserQuery(input.value);
      input.value = '';
    });

    widget.querySelectorAll('[data-chat-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        sendUserQuery(btn.getAttribute('data-chat-q'));
      });
    });

    renderMessages();
  }

  function refreshAllBadges() {
    renderSidebar();
    refreshNotificationsUI();
  }

  function navigate(viewId, context = null) {
    const user = DP.auth.getSession();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    if (!DP.auth.canAccess(viewId, user.role)) {
      DP.utils.showToast('Access Restricted', `${user.role} cannot access "${viewId}".`, 'warning');
      viewId = 'dashboard';
    }

    clearTimers();
    currentView = viewId;
    viewContext = context;
    window.location.hash = viewId;
    openMobileSidebar(false);
    renderSidebar();

    const container = document.getElementById('appView');
    container.innerHTML = '';

    const views = {
      dashboard: () => DP.dashboard.render(container, viewContext),
      orders: () => DP.orders.render(container, viewContext),
      restaurants: () => DP.restaurants.render(container, viewContext),
      delivery: () => DP.delivery.render(container, viewContext),
      tracking: () => DP.tracking.render(container, viewContext),
      routes: () => DP.routes.render(container, viewContext),
      customers: () => DP.customers.render(container, viewContext),
      payments: () => DP.payments.render(container, viewContext),
      reviews: () => DP.reviews.render(container, viewContext),
      reports: () => DP.reports.render(container, viewContext),
      settings: () => renderSettingsView(container)
    };

    const handler = views[viewId] || views.dashboard;
    handler();
    DP.utils.refreshIcons();
  }

  function init() {
    const user = DP.auth.getSession();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    DP.utils.applyTheme(DP.utils.getTheme());
    const settings = DP.data.getSettings();
    document.body.classList.toggle('compact-mode', !!settings.compactMode);

    // Date display
    const dateEl = document.getElementById('topbarDateText');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('en-IN', {
        weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
      });
    }

    updateTopbarUser();
    updateThemeButton();
    refreshNotificationsUI();
    setupGlobalSearch();
    setupChatSupport();

    // Topbar listeners
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      DP.utils.toggleTheme();
      updateThemeButton();
      // Re-render chart views on theme switch so chart grid/text contrast updates
      if (['dashboard', 'reports'].includes(currentView)) {
        navigate(currentView);
      }
    });

    document.getElementById('mobileMenuBtn').addEventListener('click', () => openMobileSidebar(true));
    document.getElementById('closeSidebarBtn').addEventListener('click', () => openMobileSidebar(false));
    document.getElementById('sidebarBackdrop').addEventListener('click', () => openMobileSidebar(false));

    const notifBtn = document.getElementById('notifTriggerBtn');
    const notifDrop = document.getElementById('notifDropdown');
    const profBtn = document.getElementById('profileTriggerBtn');
    const profDrop = document.getElementById('profileDropdown');

    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profDrop.classList.add('hidden');
      notifDrop.classList.toggle('hidden');
    });

    profBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDrop.classList.add('hidden');
      profDrop.classList.toggle('hidden');
    });

    document.getElementById('markAllReadBtn').addEventListener('click', () => {
      DP.data.updateState(s => s.notifications.forEach(n => { n.unread = false; }));
      refreshNotificationsUI();
    });

    document.getElementById('clearNotifBtn').addEventListener('click', () => {
      DP.data.updateState(s => { s.notifications = []; });
      refreshNotificationsUI();
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown-wrap')) closeAllDropdowns();
    });

    // Initial route from hash
    const hashView = window.location.hash.replace('#', '');
    const initialView = NAV_ITEMS.some(n => n.id === hashView) ? hashView : 'dashboard';
    navigate(initialView);
  }

  return {
    init,
    navigate,
    refreshAllBadges,
    closeAllDropdowns,
    openRoleSwitcher,
    registerTimer
  };
})();

window.addEventListener('DOMContentLoaded', () => {
  DP.app.init();
});
