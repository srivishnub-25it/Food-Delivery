/* ==========================================================================
   DeliveryPro - Delivery Partner Management Module
   ========================================================================== */

window.DP = window.DP || {};

DP.delivery = (() => {
  let filters = {
    search: '',
    status: 'All'
  };

  function render(container, context = null) {
    if (context && context.search) {
      filters.search = context.search;
    }

    const state = DP.data.getState();
    const q = filters.search.trim().toLowerCase();
    const list = state.partners.filter(p => {
      const matchQ = !q ||
        p.name.toLowerCase().includes(q) ||
        p.vehicleType.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q);
      const matchSt = filters.status === 'All' || p.status === filters.status;
      return matchQ && matchSt;
    });

    const unassignedOrders = state.orders.filter(o =>
      !o.partnerId && ['Pending', 'Preparing'].includes(o.status)
    );

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Delivery Partner Management</h1>
          <p class="page-subtitle">Manage fleet partners, availability status, order assignments, and delivery history.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary" id="addPartnerBtn">
            <i data-lucide="user-plus"></i>
            <span>Add Delivery Partner</span>
          </button>
        </div>
      </div>

      <!-- Summary Strip -->
      <div class="stats-grid stats-grid-4 mb-4">
        <div class="stat-card">
          <div class="stat-value" style="color:var(--success);">${state.partners.filter(p => p.status === 'Available').length}</div>
          <div class="stat-label">Available Now</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--info);">${state.partners.filter(p => p.status === 'On Delivery').length}</div>
          <div class="stat-label">On Active Delivery</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--warning-text);">${state.partners.filter(p => p.status === 'Break').length}</div>
          <div class="stat-label">On Break</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${unassignedOrders.length}</div>
          <div class="stat-label">Orders Awaiting Pickup</div>
        </div>
      </div>

      <div class="card mb-4">
        <div class="toolbar" style="border-bottom:none;">
          <div class="toolbar-group">
            <input type="search" id="partnerSearchInput" class="toolbar-input" style="min-width:240px;" placeholder="Search partner name, vehicle, phone..." value="${DP.utils.escapeHTML(filters.search)}" />
            <select id="partnerStatusFilter" class="toolbar-input">
              <option value="All">All Statuses</option>
              ${['Available', 'On Delivery', 'Offline', 'Break'].map(st => `
                <option value="${st}" ${filters.status === st ? 'selected' : ''}>${st}</option>
              `).join('')}
            </select>
          </div>
          <div class="text-sm text-muted">${list.length} partner(s)</div>
        </div>
      </div>

      ${list.length ? `
        <div class="cards-grid">
          ${list.map(p => `
            <div class="partner-card">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <img src="${DP.utils.escapeHTML(p.image)}" alt="${DP.utils.escapeHTML(p.name)}" class="partner-avatar-img" onerror="this.src='assets/images/avatar-default.svg'" />
                  <div>
                    <h3 style="font-size:1rem;">${DP.utils.escapeHTML(p.name)}</h3>
                    <div class="text-xs text-muted">${DP.utils.escapeHTML(p.vehicleType)} • ${DP.utils.escapeHTML(p.id)}</div>
                    <div class="mt-1">${DP.utils.renderStars(p.rating)}</div>
                  </div>
                </div>
                ${DP.utils.statusBadge(p.status)}
              </div>

              <div class="form-row mt-3" style="gap:10px;">
                <div class="stat-card" style="padding:10px;">
                  <div class="text-xs text-muted">Assigned Orders</div>
                  <div class="font-bold text-sm mt-1">${p.assignedOrders.length ? DP.utils.escapeHTML(p.assignedOrders.join(', ')) : 'None'}</div>
                </div>
                <div class="stat-card" style="padding:10px;">
                  <div class="text-xs text-muted">Completed</div>
                  <div class="font-bold text-sm mt-1">${p.completedDeliveries} deliveries</div>
                </div>
              </div>

              <div class="text-xs text-muted mt-3 flex-col gap-1">
                <div><strong>Phone:</strong> ${DP.utils.escapeHTML(p.phone)}</div>
                <div><strong>Email:</strong> ${DP.utils.escapeHTML(p.email)}</div>
              </div>

              <div class="flex items-center justify-between gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border-light);flex-wrap:wrap;">
                <select class="toolbar-input partner-status-sel" data-pid="${p.id}" style="padding:5px 8px;font-size:0.78rem;">
                  ${['Available', 'On Delivery', 'Offline', 'Break'].map(st => `
                    <option value="${st}" ${p.status === st ? 'selected' : ''}>${st}</option>
                  `).join('')}
                </select>
                <div class="flex gap-1">
                  <button type="button" class="btn btn-sm btn-primary" data-assign-partner="${p.id}" title="Assign Order">
                    Assign
                  </button>
                  <button type="button" class="btn-icon" data-history-partner="${p.id}" title="Delivery History">
                    <i data-lucide="history" style="width:15px;height:15px;"></i>
                  </button>
                  <button type="button" class="btn-icon" data-edit-partner="${p.id}" title="Edit Partner">
                    <i data-lucide="pencil" style="width:15px;height:15px;"></i>
                  </button>
                  <button type="button" class="btn-icon" data-delete-partner="${p.id}" title="Remove Partner" style="color:var(--danger);">
                    <i data-lucide="trash-2" style="width:15px;height:15px;"></i>
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="card empty-state">
          <div class="empty-state-icon"><i data-lucide="bike"></i></div>
          <h4>No delivery partners found</h4>
          <p class="text-sm mt-1">Try adjusting your search or add a new delivery partner.</p>
        </div>
      `}
    `;

    document.getElementById('partnerSearchInput').addEventListener('input', (e) => {
      filters.search = e.target.value;
      render(container);
      const inp = document.getElementById('partnerSearchInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });

    document.getElementById('partnerStatusFilter').addEventListener('change', (e) => {
      filters.status = e.target.value;
      render(container);
    });

    document.getElementById('addPartnerBtn').addEventListener('click', () => openPartnerFormModal(null, container));

    container.querySelectorAll('.partner-status-sel').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const pid = sel.getAttribute('data-pid');
        const next = e.target.value;
        DP.data.updateState(s => {
          const p = s.partners.find(x => x.id === pid);
          if (p) p.status = next;
        });
        DP.app.refreshAllBadges();
        render(container);
        DP.utils.showToast('Availability Updated', `Partner set to ${next}.`, 'info');
      });
    });

    container.querySelectorAll('[data-assign-partner]').forEach(btn => {
      btn.addEventListener('click', () => openAssignModal(btn.getAttribute('data-assign-partner'), container));
    });

    container.querySelectorAll('[data-history-partner]').forEach(btn => {
      btn.addEventListener('click', () => openHistoryModal(btn.getAttribute('data-history-partner'), container));
    });

    container.querySelectorAll('[data-edit-partner]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.partners.find(x => x.id === btn.getAttribute('data-edit-partner'));
        if (p) openPartnerFormModal(p, container);
      });
    });

    container.querySelectorAll('[data-delete-partner]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const pid = btn.getAttribute('data-delete-partner');
        const ok = await DP.utils.confirmDialog({
          title: 'Remove Delivery Partner?',
          message: 'This removes the partner from the fleet roster and unassigns any active orders.',
          confirmText: 'Remove Partner',
          danger: true
        });
        if (ok) {
          DP.data.updateState(s => {
            s.orders.forEach(o => {
              if (o.partnerId === pid && !['Delivered', 'Cancelled'].includes(o.status)) {
                o.partnerId = '';
                o.partnerName = 'Unassigned';
              }
            });
            s.partners = s.partners.filter(x => x.id !== pid);
          });
          DP.app.refreshAllBadges();
          render(container);
          DP.utils.showToast('Partner Removed', 'Delivery partner removed from roster.', 'info');
        }
      });
    });

    DP.utils.refreshIcons();
  }

  function openAssignModal(partnerId, container) {
    const state = DP.data.getState();
    const partner = state.partners.find(p => p.id === partnerId);
    if (!partner) return;

    const assignable = state.orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status) && o.partnerId !== partnerId);

    DP.utils.openModal({
      title: `Assign Order to ${partner.name}`,
      bodyHTML: assignable.length ? `
        <p class="text-sm text-muted mb-3">Assigning an order automatically marks <strong>${DP.utils.escapeHTML(partner.name)}</strong> as <em>On Delivery</em>.</p>
        <div class="flex-col gap-2">
          ${assignable.map(o => `
            <div class="stat-card flex items-center justify-between gap-3" style="padding:12px;">
              <div>
                <div class="font-semibold text-sm">${DP.utils.escapeHTML(o.id)} — ${DP.utils.escapeHTML(o.restaurantName)}</div>
                <div class="text-xs text-muted">To: ${DP.utils.escapeHTML(o.customerName)} (${DP.utils.escapeHTML(o.address)})</div>
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-pick-order="${o.id}">Assign</button>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="empty-state" style="padding:24px;">
          <p class="text-sm">No unassigned or active orders available right now.</p>
        </div>
      `
    });

    document.querySelectorAll('[data-pick-order]').forEach(btn => {
      btn.addEventListener('click', () => {
        const oid = btn.getAttribute('data-pick-order');
        DP.data.updateState(s => {
          const ord = s.orders.find(x => x.id === oid);
          const part = s.partners.find(x => x.id === partnerId);
          if (!ord || !part) return;

          // Release previous partner if any
          if (ord.partnerId && ord.partnerId !== partnerId) {
            const prev = s.partners.find(x => x.id === ord.partnerId);
            if (prev) {
              prev.assignedOrders = prev.assignedOrders.filter(id => id !== oid);
              if (prev.assignedOrders.length === 0 && prev.status === 'On Delivery') prev.status = 'Available';
            }
          }

          ord.partnerId = part.id;
          ord.partnerName = part.name;
          ord.status = 'Out for Delivery';
          ord.trackingStage = 4;
          ord.etaMinutes = 16;

          if (!part.assignedOrders.includes(oid)) part.assignedOrders.push(oid);
          part.status = 'On Delivery';
        });

        DP.data.addActivity(`Assigned ${oid} to ${partner.name}`, 'delivery');
        DP.utils.closeModal();
        DP.app.refreshAllBadges();
        render(container);
        DP.utils.showToast('Order Assigned', `${oid} dispatched with ${partner.name}.`, 'success');
      });
    });
  }

  function openHistoryModal(partnerId, container) {
    const state = DP.data.getState();
    const partner = state.partners.find(p => p.id === partnerId);
    if (!partner) return;

    const activeAssigned = state.orders.filter(o => o.partnerId === partnerId && !['Delivered', 'Cancelled'].includes(o.status));

    DP.utils.openModal({
      title: `${partner.name} — Delivery History`,
      size: 'modal-lg',
      bodyHTML: `
        ${activeAssigned.length ? `
          <h4 class="mb-2">Currently Assigned Orders</h4>
          <div class="flex-col gap-2 mb-4">
            ${activeAssigned.map(o => `
              <div class="stat-card flex items-center justify-between gap-2" style="padding:12px;">
                <div>
                  <div class="font-semibold text-sm">${DP.utils.escapeHTML(o.id)} • ${DP.utils.escapeHTML(o.restaurantName)}</div>
                  <div class="text-xs text-muted">${DP.utils.escapeHTML(o.address)}</div>
                </div>
                <button type="button" class="btn btn-sm btn-success" data-complete-delivery="${o.id}">
                  <i data-lucide="check"></i> Mark Delivered
                </button>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <h4 class="mb-2">Completed Deliveries (${partner.completedDeliveries} total)</h4>
        ${partner.history && partner.history.length ? `
          <table class="data-table">
            <thead>
              <tr><th>Order ID</th><th>Restaurant</th><th>Date</th><th>Delivery Fee</th></tr>
            </thead>
            <tbody>
              ${partner.history.map(h => `
                <tr>
                  <td class="font-semibold">${DP.utils.escapeHTML(h.orderId)}</td>
                  <td>${DP.utils.escapeHTML(h.restaurant)}</td>
                  <td>${DP.utils.formatDate(h.date)}</td>
                  <td class="font-semibold" style="color:var(--success);">${DP.utils.formatCurrency(h.earning)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : '<p class="text-sm text-muted">No recent delivery logs recorded yet.</p>'}
      `,
      footerHTML: `<button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Close</button>`
    });

    document.querySelectorAll('[data-complete-delivery]').forEach(btn => {
      btn.addEventListener('click', () => {
        const oid = btn.getAttribute('data-complete-delivery');
        DP.orders.updateOrderStatus(oid, 'Delivered');
        DP.utils.closeModal();
        render(container);
      });
    });

    DP.utils.refreshIcons();
  }

  function openPartnerFormModal(existing, container) {
    const isEdit = !!existing;
    DP.utils.openModal({
      title: isEdit ? `Edit ${existing.name}` : 'Add Delivery Partner',
      bodyHTML: `
        <form id="partnerModalForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="pName">Full Name <span class="required">*</span></label>
              <input type="text" id="pName" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.name : '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="pVehicle">Vehicle Type</label>
              <select id="pVehicle" class="form-control">
                ${['Electric Scooter', 'Motorbike', 'Bicycle', 'Scooter'].map(v => `
                  <option value="${v}" ${existing && existing.vehicleType === v ? 'selected' : ''}>${v}</option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="pPhone">Phone Number <span class="required">*</span></label>
              <input type="tel" id="pPhone" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.phone : '+91 99001 00000')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="pEmail">Email <span class="required">*</span></label>
              <input type="email" id="pEmail" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.email : '')}" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="pStatus">Availability Status</label>
              <select id="pStatus" class="form-control">
                ${['Available', 'On Delivery', 'Offline', 'Break'].map(st => `
                  <option value="${st}" ${existing && existing.status === st ? 'selected' : ''}>${st}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="pRating">Rating</label>
              <input type="number" id="pRating" class="form-control" min="1" max="5" step="0.1" value="${existing ? existing.rating : 4.7}" />
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="pImage">Profile Image Path</label>
            <input type="text" id="pImage" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.image : 'assets/images/avatar-default.svg')}" />
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Cancel</button>
        <button type="submit" form="partnerModalForm" class="btn btn-primary">${isEdit ? 'Save Partner' : 'Add Partner'}</button>
      `
    });

    document.getElementById('partnerModalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('pName').value.trim(),
        vehicleType: document.getElementById('pVehicle').value,
        phone: document.getElementById('pPhone').value.trim(),
        email: document.getElementById('pEmail').value.trim(),
        status: document.getElementById('pStatus').value,
        rating: Math.min(5, Math.max(1, Number(document.getElementById('pRating').value) || 4.7)),
        image: document.getElementById('pImage').value.trim() || 'assets/images/avatar-default.svg'
      };

      DP.data.updateState(s => {
        if (isEdit) {
          const idx = s.partners.findIndex(x => x.id === existing.id);
          if (idx !== -1) s.partners[idx] = { ...s.partners[idx], ...payload };
        } else {
          const newId = DP.utils.generateId('DP-', s.partners);
          s.partners.push({
            id: newId,
            assignedOrders: [],
            completedDeliveries: 0,
            history: [],
            ...payload
          });
        }
      });

      DP.data.addActivity(`${isEdit ? 'Updated' : 'Added'} delivery partner ${payload.name}`, 'delivery');
      DP.utils.closeModal();
      DP.app.refreshAllBadges();
      render(container);
      DP.utils.showToast(isEdit ? 'Partner Updated' : 'Partner Added', payload.name, 'success');
    });
  }

  return { render };
})();
