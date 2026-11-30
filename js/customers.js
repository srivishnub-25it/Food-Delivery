/* ==========================================================================
   DeliveryPro - Customer Management Module
   ========================================================================== */

window.DP = window.DP || {};

DP.customers = (() => {
  let search = '';

  function getCustomerMetrics(customerId, orders) {
    const custOrders = orders.filter(o => o.customerId === customerId);
    const totalOrders = custOrders.length;
    const totalSpent = custOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.amount || 0), 0);
    return { custOrders, totalOrders, totalSpent };
  }

  function render(container, context = null) {
    if (context && context.search) {
      search = context.search;
    }

    const state = DP.data.getState();
    const q = search.trim().toLowerCase();
    const list = state.customers.filter(c =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q) ||
      (c.preferences || '').toLowerCase().includes(q)
    );

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Customer Management</h1>
          <p class="page-subtitle">Manage customer profiles, dining preferences, spending totals, and order history.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary" id="addCustomerBtn">
            <i data-lucide="user-plus"></i>
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" id="custSearchInput" class="toolbar-input" style="min-width:260px;" placeholder="Search name, email, address, preferences..." value="${DP.utils.escapeHTML(search)}" />
          </div>
          <div class="text-sm text-muted">Showing <strong>${list.length}</strong> of ${state.customers.length} customers</div>
        </div>

        <div class="table-responsive">
          ${list.length ? `
            <table class="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th>Preferences</th>
                  <th>Total Orders</th>
                  <th>Total Spending</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(c => {
                  const m = getCustomerMetrics(c.id, state.orders);
                  return `
                    <tr>
                      <td>
                        <div class="font-semibold">${DP.utils.escapeHTML(c.name)}</div>
                        <div class="text-xs text-muted">${DP.utils.escapeHTML(c.id)}</div>
                      </td>
                      <td>
                        <div class="text-sm">${DP.utils.escapeHTML(c.email)}</div>
                        <div class="text-xs text-muted">${DP.utils.escapeHTML(c.phone)}</div>
                      </td>
                      <td style="max-width:210px;">${DP.utils.escapeHTML(c.address)}</td>
                      <td><span class="badge badge-neutral">${DP.utils.escapeHTML(c.preferences || 'Standard')}</span></td>
                      <td class="font-semibold">${m.totalOrders}</td>
                      <td class="font-bold" style="color:var(--primary-ink);">${DP.utils.formatCurrency(m.totalSpent)}</td>
                      <td class="text-right" style="white-space:nowrap;">
                        <button type="button" class="btn-icon" title="View Profile &amp; History" data-view-cust="${c.id}">
                          <i data-lucide="eye" style="width:15px;height:15px;"></i>
                        </button>
                        <button type="button" class="btn-icon" title="Edit Customer" data-edit-cust="${c.id}">
                          <i data-lucide="pencil" style="width:15px;height:15px;"></i>
                        </button>
                        <button type="button" class="btn-icon" title="Delete Customer" data-delete-cust="${c.id}" style="color:var(--danger);">
                          <i data-lucide="trash-2" style="width:15px;height:15px;"></i>
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          ` : `
            <div class="empty-state">
              <div class="empty-state-icon"><i data-lucide="users"></i></div>
              <h4>No customers found</h4>
              <p class="text-sm mt-1">Clear your search or add a new customer.</p>
            </div>
          `}
        </div>
      </div>
    `;

    document.getElementById('custSearchInput').addEventListener('input', (e) => {
      search = e.target.value;
      render(container);
      const inp = document.getElementById('custSearchInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });

    document.getElementById('addCustomerBtn').addEventListener('click', () => openCustomerFormModal(null, container));

    container.querySelectorAll('[data-view-cust]').forEach(b => {
      b.addEventListener('click', () => openCustomerProfileModal(b.getAttribute('data-view-cust')));
    });

    container.querySelectorAll('[data-edit-cust]').forEach(b => {
      b.addEventListener('click', () => {
        const c = state.customers.find(x => x.id === b.getAttribute('data-edit-cust'));
        if (c) openCustomerFormModal(c, container);
      });
    });

    container.querySelectorAll('[data-delete-cust]').forEach(b => {
      b.addEventListener('click', async () => {
        const cid = b.getAttribute('data-delete-cust');
        const ok = await DP.utils.confirmDialog({
          title: 'Delete Customer?',
          message: 'Remove this customer profile from the directory? Historical order records will remain intact.',
          confirmText: 'Delete Customer',
          danger: true
        });
        if (ok) {
          DP.data.updateState(s => {
            s.customers = s.customers.filter(x => x.id !== cid);
          });
          DP.data.addActivity(`Deleted customer ${cid}`, 'customer');
          render(container);
          DP.utils.showToast('Customer Deleted', 'Customer profile removed.', 'info');
        }
      });
    });

    DP.utils.refreshIcons();
  }

  function openCustomerProfileModal(customerId) {
    const state = DP.data.getState();
    const c = state.customers.find(x => x.id === customerId);
    if (!c) return;
    const m = getCustomerMetrics(c.id, state.orders);

    DP.utils.openModal({
      title: `Customer Profile — ${c.name}`,
      size: 'modal-lg',
      bodyHTML: `
        <div class="stats-grid stats-grid-4 mb-4">
          <div class="stat-card" style="padding:12px;">
            <div class="text-xs text-muted">Total Orders</div>
            <div class="stat-value" style="font-size:1.3rem;">${m.totalOrders}</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div class="text-xs text-muted">Total Spending</div>
            <div class="stat-value" style="font-size:1.3rem;color:var(--primary-ink);">${DP.utils.formatCurrency(m.totalSpent)}</div>
          </div>
          <div class="stat-card" style="padding:12px;grid-column:span 2;">
            <div class="text-xs text-muted">Preferences</div>
            <div class="text-sm font-semibold mt-1">${DP.utils.escapeHTML(c.preferences || 'No special preferences')}</div>
          </div>
        </div>

        <div class="stat-card mb-4 text-sm" style="padding:14px;">
          <div><strong>Email:</strong> ${DP.utils.escapeHTML(c.email)} • <strong>Phone:</strong> ${DP.utils.escapeHTML(c.phone)}</div>
          <div class="mt-1"><strong>Address:</strong> ${DP.utils.escapeHTML(c.address)}</div>
        </div>

        <h4 class="mb-2">Order History</h4>
        ${m.custOrders.length ? `
          <div class="table-responsive">
            <table class="data-table">
              <thead><tr><th>Order ID</th><th>Restaurant</th><th>Items</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                ${m.custOrders.map(o => `
                  <tr>
                    <td class="font-semibold">${DP.utils.escapeHTML(o.id)}</td>
                    <td>${DP.utils.escapeHTML(o.restaurantName)}</td>
                    <td>${DP.utils.escapeHTML(o.items)}</td>
                    <td class="text-xs text-muted">${DP.utils.formatDate(o.date)}</td>
                    <td class="font-semibold">${DP.utils.formatCurrency(o.amount)}</td>
                    <td>${DP.utils.statusBadge(o.status)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<p class="text-sm text-muted">No orders placed by this customer yet.</p>'}
      `,
      footerHTML: `<button type="button" class="btn btn-primary" onclick="DP.utils.closeModal()">Close</button>`
    });
  }

  function openCustomerFormModal(existing, container) {
    const isEdit = !!existing;
    DP.utils.openModal({
      title: isEdit ? `Edit ${existing.name}` : 'Add New Customer',
      bodyHTML: `
        <form id="custModalForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="cName">Full Name <span class="required">*</span></label>
              <input type="text" id="cName" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.name : '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="cPhone">Phone Number <span class="required">*</span></label>
              <input type="tel" id="cPhone" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.phone : '+91 98111 00000')}" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="cEmail">Email Address <span class="required">*</span></label>
            <input type="email" id="cEmail" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.email : '')}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="cAddress">Delivery Address <span class="required">*</span></label>
            <input type="text" id="cAddress" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.address : '')}" required />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="cPrefs">Food &amp; Delivery Preferences</label>
            <input type="text" id="cPrefs" class="form-control" placeholder="e.g. Vegetarian, Less Spicy, Contactless" value="${DP.utils.escapeHTML(existing ? existing.preferences : '')}" />
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Cancel</button>
        <button type="submit" form="custModalForm" class="btn btn-primary">${isEdit ? 'Save Customer' : 'Add Customer'}</button>
      `
    });

    document.getElementById('custModalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('cName').value.trim(),
        phone: document.getElementById('cPhone').value.trim(),
        email: document.getElementById('cEmail').value.trim(),
        address: document.getElementById('cAddress').value.trim(),
        preferences: document.getElementById('cPrefs').value.trim() || 'Standard'
      };

      DP.data.updateState(s => {
        if (isEdit) {
          const idx = s.customers.findIndex(x => x.id === existing.id);
          if (idx !== -1) s.customers[idx] = { ...s.customers[idx], ...payload };
        } else {
          const newId = DP.utils.generateId('CUST-', s.customers);
          s.customers.push({
            id: newId,
            coords: { x: Math.floor(15 + Math.random() * 70), y: Math.floor(15 + Math.random() * 70) },
            ...payload
          });
        }
      });

      DP.data.addActivity(`${isEdit ? 'Updated' : 'Added'} customer ${payload.name}`, 'customer');
      DP.utils.closeModal();
      render(container);
      DP.utils.showToast(isEdit ? 'Customer Updated' : 'Customer Added', payload.name, 'success');
    });
  }

  return { render };
})();
