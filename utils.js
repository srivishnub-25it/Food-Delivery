/* ==========================================================================
   DeliveryPro - Shared Utilities, Modals, Toasts, Theme & CSV Export
   ========================================================================== */

window.DP = window.DP || {};

DP.utils = (() => {
  const THEME_KEY = 'deliverypro_theme_v1';

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function daysAgoISO(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatTimeAgo(isoStr) {
    if (!isoStr) return 'Just now';
    const diffMs = Date.now() - new Date(isoStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function generateId(prefix, existingList = [], key = 'id') {
    const nums = existingList
      .map(item => {
        const match = String(item[key] || '').match(/\d+$/);
        return match ? parseInt(match[0], 10) : 0;
      })
      .filter(n => !Number.isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 100) + 1;
    return `${prefix}${next}`;
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try {
        window.lucide.createIcons();
      } catch (e) {
        // Ignore icon render errors if DOM node detached
      }
    }
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    return t;
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    return next;
  }

  function ensureToastContainer() {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(title, message = '', type = 'info') {
    const settings = DP.data ? DP.data.getSettings() : { toastEnabled: true };
    if (settings && settings.toastEnabled === false) return;

    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const iconName = type === 'success' ? 'check-circle'
      : type === 'error' ? 'alert-circle'
      : type === 'warning' ? 'alert-triangle' : 'info';

    toast.innerHTML = `
      <i data-lucide="${iconName}" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;"></i>
      <div class="toast-body">
        <div class="toast-title">${escapeHTML(title)}</div>
        ${message ? `<div class="toast-msg">${escapeHTML(message)}</div>` : ''}
      </div>
      <button type="button" class="btn-ghost" aria-label="Close" style="padding:2px;">
        <i data-lucide="x" style="width:14px;height:14px;"></i>
      </button>
    `;
    toast.querySelector('button').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(24px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3600);
  }

  function statusBadge(status) {
    const map = {
      'Delivered': 'badge-success',
      'Successful': 'badge-success',
      'Available': 'badge-success',
      'Open': 'badge-success',
      'Out for Delivery': 'badge-info',
      'On Delivery': 'badge-info',
      'Preparing': 'badge-purple',
      'Pending': 'badge-warning',
      'Break': 'badge-warning',
      'Refunded': 'badge-warning',
      'Cancelled': 'badge-danger',
      'Failed': 'badge-danger',
      'Closed': 'badge-danger',
      'Offline': 'badge-neutral'
    };
    const cls = map[status] || 'badge-neutral';
    return `<span class="badge badge-dot ${cls}">${escapeHTML(status)}</span>`;
  }

  function renderStars(rating) {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    const full = Math.floor(r);
    const half = r - full >= 0.5 ? 1 : 0;
    let html = '<span class="star-rating" title="' + r.toFixed(1) + ' / 5">';
    for (let i = 0; i < 5; i++) {
      if (i < full) {
        html += '★';
      } else if (i === full && half) {
        html += '★';
      } else {
        html += '<span style="color:var(--border-color)">★</span>';
      }
    }
    html += ` <span class="text-xs font-semibold" style="color:var(--text-main);margin-left:3px;">${r.toFixed(1)}</span></span>`;
    return html;
  }

  function openModal({ title, bodyHTML, footerHTML = '', size = '' }) {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.id = 'dpModalBackdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-dialog ${size}" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3 class="card-title">${escapeHTML(title)}</h3>
          <button type="button" class="btn-icon" id="dpModalCloseBtn" aria-label="Close modal">
            <i data-lucide="x" style="width:16px;height:16px;"></i>
          </button>
        </div>
        <div class="modal-body">${bodyHTML}</div>
        ${footerHTML ? `<div class="modal-footer">${footerHTML}</div>` : ''}
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector('#dpModalCloseBtn').addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    refreshIcons();
    return backdrop;
  }

  function closeModal() {
    const existing = document.getElementById('dpModalBackdrop');
    if (existing) existing.remove();
  }

  function confirmDialog({ title, message, confirmText = 'Confirm', danger = true }) {
    return new Promise((resolve) => {
      const backdrop = openModal({
        title,
        size: 'modal-sm',
        bodyHTML: `<p class="text-sm" style="color:var(--text-secondary);line-height:1.6;">${escapeHTML(message)}</p>`,
        footerHTML: `
          <button type="button" class="btn btn-secondary" id="dpConfirmCancel">Cancel</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="dpConfirmOk">${escapeHTML(confirmText)}</button>
        `
      });
      backdrop.querySelector('#dpConfirmCancel').addEventListener('click', () => {
        closeModal();
        resolve(false);
      });
      backdrop.querySelector('#dpConfirmOk').addEventListener('click', () => {
        closeModal();
        resolve(true);
      });
    });
  }

  function exportCSV(filename, headers, rows) {
    const csvEscape = (val) => {
      const str = String(val === null || val === undefined ? '' : val);
      if (/[",\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
      return str;
    };
    const lines = [headers.map(csvEscape).join(',')];
    rows.forEach(row => {
      lines.push(row.map(csvEscape).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('CSV Exported', `Downloaded ${filename}`, 'success');
  }

  function simulateEmail(to, subject, body) {
    if (!DP.data) return;
    const settings = DP.data.getSettings();
    if (!settings.emailSimEnabled) return;
    DP.data.addEmailLog({
      id: 'EML-' + Math.floor(1000 + Math.random() * 9000),
      to,
      subject,
      body,
      sentAt: new Date().toISOString()
    });
    DP.data.addNotification({
      title: `Simulated Email Sent`,
      message: `${subject} → ${to}`,
      type: 'info'
    });
  }

  return {
    escapeHTML,
    formatCurrency,
    todayISO,
    daysAgoISO,
    formatDate,
    formatTimeAgo,
    generateId,
    refreshIcons,
    getTheme,
    applyTheme,
    toggleTheme,
    showToast,
    statusBadge,
    renderStars,
    openModal,
    closeModal,
    confirmDialog,
    exportCSV,
    simulateEmail
  };
})();
