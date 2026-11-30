/* ==========================================================================
   DeliveryPro - Order Management Module (CRUD, Search, Filters, Sort, Modals)
   ========================================================================== */

window.DP = window.DP || {};

DP.orders = (() => {
  const STATUS_STAGE_MAP = {
    'Pending': 1,
    'Preparing': 2,
    'Out for Delivery': 4,
    'Delivered': 5,
    'Cancelled': 1
  };

  let filters = {
    search: '',
    status: 'All',
    date: '',
    sort: 'date-desc'
  };

  function syncPartnerAssignment(state, order, previousPartnerId, newStatus) {
    // Release old partner if changed or order finished
    if (previousPartnerId && (previousPartnerId !== order.partnerId || ['Delivered', 'Cancelled'].includes(newStatus))) {
      const oldP = state.partners.find(p => p.id === previousPartnerId);
      if (oldP) {
        oldP.assignedOrders = oldP.assignedOrders.filter(id => id !== order.id);
        if (newStatus === 'Delivered' && previousPartnerId === order.partnerId) {
          if (!oldP.history.some(h => h.orderId === order.id)) {
            oldP.completedDeliveries += 1;
            oldP.history.unshift({
              orderId: order.id,
              restaurant: order.restaurantName,
              date: DP.utils.todayISO(),
              earning: Math.max(40, Math.round(order.amount * 0.12))
            });
          }
        }
        if (oldP.assignedOrders.length === 0 && oldP.status === 'On Delivery') {
          oldP.status = 'Available';
        }
      }
    }

    // Assign new partner if order is active
    if (order.partnerId && !['Delivered', 'Cancelled'].includes(newStatus)) {
      const newP = state.partners.find(p => p.id === order.partnerId);
      if (newP) {
        if (!newP.assignedOrders.includes(order.id)) {
          newP.assignedOrders.push(order.id);
        }
        newP.status = 'On Delivery';
      }
    }
  }

  function getFilteredOrders(orders) {
    const q = filters.search.trim().toLowerCase();
    let list = orders.filter(o => {
      const matchQ = !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.restaurantName.toLowerCase().includes(q) ||
        o.items.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q);
      const matchStatus = filters.status === 'All' || o.status === filters.status;
      const matchDate = !filters.date || o.date === filters.date;
      return matchQ && matchStatus && matchDate;
    });

    list.sort((a, b) => {
      if (filters.sort === 'date-desc') return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
      if (filters.sort === 'date-asc') return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
      if (filters.sort === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (filters.sort === 'amount-asc') return Number(a.amount) - Number(b.amount);
      if (filters.sort === 'status') return a.status.localeCompare(b.status);
      return 0;
    });

    return list;
  }

  function render(container, context = null) {
    const state = DP.data.getState();
    const list = getFilteredOrders(state.orders);
    const highlightId = context && context.highlightId ? context.highlightId : null;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Order Management</h1>
          <p class="page-subtitle">Create, edit, assign partners, filter, and manage all customer food orders.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-outline" id="exportOrdersCsvBtn">
            <i data-lucide="download"></i>
            <span>Export CSV</span>
          </button>
          <button type="button" class="btn btn-primary" id="newOrderBtn">
            <i data-lucide="plus"></i>
            <span>Create New Order</span>
          </button>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" id="orderSearchInput" class="toolbar-input" style="min-width:240px;" placeholder="Search ID, customer, restaurant, food..." value="${DP.utils.escapeHTML(filters.search)}" />
            <select id="orderStatusFilter" class="toolbar-input">
              <option value="All">All Statuses</option>
              ${['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map(s => `
                <option value="${s}" ${filters.status === s ? 'selected' : ''}>${s}</option>
              `).join('')}
            </select>
            <input type="date" id="orderDateFilter" class="toolbar-input" value="${DP.utils.escapeHTML(filters.date)}" title="Filter by order date" />
          </div>
          <div class="toolbar-group">
            <select id="orderSortSelect" class="toolbar-input" title="Sort orders">
              <option value="date-desc" ${filters.sort === 'date-desc' ? 'selected' : ''}>Newest First</option>
              <option value="date-asc" ${filters.sort === 'date-asc' ? 'selected' : ''}>Oldest First</option>
              <option value="amount-desc" ${filters.sort === 'amount-desc' ? 'selected' : ''}>Amount: High to Low</option>
              <option value="amount-asc" ${filters.sort === 'amount-asc' ? 'selected' : ''}>Amount: Low to High</option>
              <option value="status" ${filters.sort === 'status' ? 'selected' : ''}>Status A–Z</option>
            </select>
            ${(filters.search || filters.status !== 'All' || filters.date) ? `
              <button type="button" class="btn btn-sm btn-ghost" id="clearOrderFiltersBtn">Reset</button>
            ` : ''}
          </div>
        </div>

        <div class="table-responsive">
          ${list.length ? `
            <table class="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Food Items</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Partner</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(o => `
                  <tr style="${highlightId === o.id ? 'background:var(--primary-soft);' : ''}">
                    <td class="font-semibold">${DP.utils.escapeHTML(o.id)}</td>
                    <td>
                      <div class="font-semibold">${DP.utils.escapeHTML(o.customerName)}</div>
                      <div class="text-xs text-muted" style="max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${DP.utils.escapeHTML(o.address)}">${DP.utils.escapeHTML(o.address)}</div>
                    </td>
                    <td>${DP.utils.escapeHTML(o.restaurantName)}</td>
                    <td style="max-width:190px;">${DP.utils.escapeHTML(o.items)}</td>
                    <td>${o.quantity}</td>
                    <td class="font-semibold">${DP.utils.formatCurrency(o.amount)}</td>
                    <td><span class="badge badge-neutral">${DP.utils.escapeHTML(o.paymentMethod)}</span></td>
                    <td class="text-xs text-muted">${DP.utils.formatDate(o.date)}</td>
                    <td>${DP.utils.escapeHTML(o.partnerName || 'Unassigned')}</td>
                    <td>
                      <select class="toolbar-input quick-order-status" data-order-id="${DP.utils.escapeHTML(o.id)}" style="padding:4px 8px;font-size:0.78rem;">
                        ${['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map(st => `
                          <option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>
                        `).join('')}
                      </select>
                    </td>
                    <td class="text-right" style="white-space:nowrap;">
                      <button type="button" class="btn-icon" title="View Details" data-view-order="${o.id}">
                        <i data-lucide="eye" style="width:15px;height:15px;"></i>
                      </button>
                      <button type="button" class="btn-icon" title="Edit Order" data-edit-order="${o.id}">
                        <i data-lucide="pencil" style="width:15px;height:15px;"></i>
                      </button>
                      <button type="button" class="btn-icon" title="Delete Order" data-delete-order="${o.id}" style="color:var(--danger);">
                        <i data-lucide="trash-2" style="width:15px;height:15px;"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `
            <div class="empty-state">
              <div class="empty-state-icon"><i data-lucide="shopping-bag"></i></div>
              <h4>No orders match your filters</h4>
              <p class="text-sm mt-1">Try clearing filters or create a new order.</p>
            </div>
          `}
        </div>
      </div>
    `;

    // Bind Filters & Toolbar
    document.getElementById('orderSearchInput').addEventListener('input', (e) => {
      filters.search = e.target.value;
      render(container);
      const inp = document.getElementById('orderSearchInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });

    document.getElementById('orderStatusFilter').addEventListener('change', (e) => {
      filters.status = e.target.value;
      render(container);
    });

    document.getElementById('orderDateFilter').addEventListener('change', (e) => {
      filters.date = e.target.value;
      render(container);
    });

    document.getElementById('orderSortSelect').addEventListener('change', (e) => {
      filters.sort = e.target.value;
      render(container);
    });

    const clearBtn = document.getElementById('clearOrderFiltersBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        filters = { search: '', status: 'All', date: '', sort: 'date-desc' };
        render(container);
      });
    }

    document.getElementById('newOrderBtn').addEventListener('click', () => openOrderFormModal(null, container, context));

    document.getElementById('exportOrdersCsvBtn').addEventListener('click', () => {
      DP.utils.exportCSV(
        `deliverypro-orders-${DP.utils.todayISO()}.csv`,
        ['Order ID', 'Customer', 'Restaurant', 'Items', 'Quantity', 'Total (INR)', 'Payment Method', 'Date', 'Partner', 'Address', 'Status'],
        list.map(o => [o.id, o.customerName, o.restaurantName, o.items, o.quantity, o.amount, o.paymentMethod, o.date, o.partnerName, o.address, o.status])
      );
    });

    // Quick status update
    container.querySelectorAll('.quick-order-status').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const orderId = sel.getAttribute('data-order-id');
        const nextStatus = e.target.value;
        updateOrderStatus(orderId, nextStatus);
        render(container);
      });
    });

    // Row actions
    container.querySelectorAll('[data-view-order]').forEach(btn => {
      btn.addEventListener('click', () => openOrderDetailModal(btn.getAttribute('data-view-order')));
    });

    container.querySelectorAll('[data-edit-order]').forEach(btn => {
      btn.addEventListener('click', () => {
        const o = DP.data.getState().orders.find(x => x.id === btn.getAttribute('data-edit-order'));
        if (o) openOrderFormModal(o, container);
      });
    });

    container.querySelectorAll('[data-delete-order]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete-order');
        const ok = await DP.utils.confirmDialog({
          title: `Delete Order ${id}?`,
          message: 'This permanently removes the order and releases any assigned delivery partner.',
          confirmText: 'Delete Order',
          danger: true
        });
        if (ok) {
          DP.data.updateState(s => {
            const target = s.orders.find(x => x.id === id);
            if (target && target.partnerId) {
              syncPartnerAssignment(s, target, target.partnerId, 'Cancelled');
            }
            s.orders = s.orders.filter(x => x.id !== id);
          });
          DP.data.addActivity(`Deleted order ${id}`, 'order');
          DP.app.refreshAllBadges();
          render(container);
          DP.utils.showToast('Order Deleted', `${id} was removed.`, 'info');
        }
      });
    });

    if (context && context.openCreate) {
      openOrderFormModal(null, container, context);
    }

    DP.utils.refreshIcons();
  }

  function updateOrderStatus(orderId, nextStatus) {
    let updatedOrder = null;
    DP.data.updateState(s => {
      const o = s.orders.find(x => x.id === orderId);
      if (!o) return;
      o.status = nextStatus;
      o.trackingStage = STATUS_STAGE_MAP[nextStatus] || 1;
      o.etaMinutes = nextStatus === 'Delivered' || nextStatus === 'Cancelled' ? 0 : (nextStatus === 'Out for Delivery' ? 12 : 25);
      syncPartnerAssignment(s, o, o.partnerId, nextStatus);
      updatedOrder = { ...o };
    });

    if (updatedOrder) {
      DP.data.addActivity(`Order ${updatedOrder.id} updated to "${nextStatus}"`, 'order');
      const cust = DP.data.getState().customers.find(c => c.id === updatedOrder.customerId);
      if (cust) {
        DP.utils.simulateEmail(
          cust.email,
          `Order ${updatedOrder.id} Status: ${nextStatus}`,
          `Hi ${cust.name}, your order from ${updatedOrder.restaurantName} is now ${nextStatus}.`
        );
      }
      DP.app.refreshAllBadges();
      DP.utils.showToast('Status Updated', `${updatedOrder.id} → ${nextStatus}`, 'success');
    }
  }

  function openOrderDetailModal(orderId) {
    const state = DP.data.getState();
    const o = state.orders.find(x => x.id === orderId);
    if (!o) return;

    DP.utils.openModal({
      title: `Order Details — ${o.id}`,
      bodyHTML: `
        <div class="flex items-center justify-between mb-4">
          ${DP.utils.statusBadge(o.status)}
          <span class="text-xs text-muted">Placed on ${DP.utils.formatDate(o.date)}</span>
        </div>

        <div class="form-row mb-3">
          <div class="stat-card" style="padding:12px;">
            <div class="text-xs text-muted">Customer</div>
            <div class="font-semibold mt-1">${DP.utils.escapeHTML(o.customerName)}</div>
            <div class="text-xs text-muted mt-1">${DP.utils.escapeHTML(o.address)}</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div class="text-xs text-muted">Restaurant &amp; Partner</div>
            <div class="font-semibold mt-1">${DP.utils.escapeHTML(o.restaurantName)}</div>
            <div class="text-xs text-muted mt-1">Partner: ${DP.utils.escapeHTML(o.partnerName || 'Unassigned')}</div>
          </div>
        </div>

        <div class="stat-card mb-3" style="padding:14px;">
          <div class="text-xs text-muted mb-1">Ordered Food Items (Qty: ${o.quantity})</div>
          <div class="font-semibold">${DP.utils.escapeHTML(o.items)}</div>
          <div class="flex justify-between items-center mt-3" style="border-top:1px solid var(--border-light);padding-top:10px;">
            <span class="text-sm text-muted">Payment: <strong>${DP.utils.escapeHTML(o.paymentMethod)}</strong></span>
            <span class="text-sm font-bold" style="color:var(--primary-ink);font-size:1.1rem;">Total: ${DP.utils.formatCurrency(o.amount)}</span>
          </div>
        </div>
      `,
      footerHTML: `
        <button type="button" class="btn btn-outline" id="sendReceiptBtn">
          <i data-lucide="mail"></i>
          <span>Send Simulated Receipt</span>
        </button>
        <button type="button" class="btn btn-primary" onclick="DP.utils.closeModal(); DP.app.navigate('tracking', { orderId: '${DP.utils.escapeHTML(o.id)}' });">
          <i data-lucide="map-pin"></i>
          <span>Track Order</span>
        </button>
      `
    });

    document.getElementById('sendReceiptBtn').addEventListener('click', () => {
      const cust = state.customers.find(c => c.id === o.customerId);
      DP.utils.simulateEmail(
        cust ? cust.email : 'customer@deliverypro.in',
        `Receipt for Order ${o.id}`,
        `Total paid: ${DP.utils.formatCurrency(o.amount)} via ${o.paymentMethod} at ${o.restaurantName}.`
      );
      DP.app.refreshAllBadges();
      DP.utils.showToast('Simulated Receipt Sent', `Email logged for ${o.customerName}`, 'success');
    });
  }

  function openOrderFormModal(existingOrder, container, context = null) {
    const state = DP.data.getState();
    const isEdit = !!existingOrder;
    const preRestId = (context && context.restaurantId) || (existingOrder ? existingOrder.restaurantId : state.restaurants[0]?.id);
    const defaultRest = state.restaurants.find(r => r.id === preRestId) || state.restaurants[0];

    DP.utils.openModal({
      title: isEdit ? `Edit Order ${existingOrder.id}` : 'Create New Order',
      size: 'modal-lg',
      bodyHTML: `
        <form id="orderModalForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ordCust">Customer <span class="required">*</span></label>
              <select id="ordCust" class="form-control" required>
                ${state.customers.map(c => `
                  <option value="${c.id}" ${existingOrder && existingOrder.customerId === c.id ? 'selected' : ''}>${DP.utils.escapeHTML(c.name)}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ordRest">Restaurant <span class="required">*</span></label>
              <select id="ordRest" class="form-control" required>
                ${state.restaurants.map(r => `
                  <option value="${r.id}" ${r.id === preRestId ? 'selected' : ''}>${DP.utils.escapeHTML(r.name)} (${DP.utils.escapeHTML(r.cuisine)})</option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Quick Add Menu Dish</label>
            <div id="menuQuickPills" class="flex gap-2" style="flex-wrap:wrap;"></div>
          </div>

          <div class="form-group">
            <label class="form-label" for="ordItems">Ordered Food Items <span class="required">*</span></label>
            <input type="text" id="ordItems" class="form-control" value="${DP.utils.escapeHTML(existingOrder ? existingOrder.items : (defaultRest?.menu[0]?.name || ''))}" required placeholder="e.g. Paneer Butter Masala, Garlic Naan" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ordQty">Quantity <span class="required">*</span></label>
              <input type="number" id="ordQty" class="form-control" min="1" max="50" value="${existingOrder ? existingOrder.quantity : 1}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="ordAmount">Total Amount (₹) <span class="required">*</span></label>
              <input type="number" id="ordAmount" class="form-control" min="1" step="1" value="${existingOrder ? existingOrder.amount : (defaultRest?.menu[0]?.price || 250)}" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ordPayment">Payment Method</label>
              <select id="ordPayment" class="form-control">
                ${['UPI', 'Credit Card', 'Cash on Delivery', 'Net Banking', 'Mobile Wallet'].map(m => `
                  <option value="${m}" ${existingOrder && existingOrder.paymentMethod === m ? 'selected' : ''}>${m}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ordPartner">Delivery Partner</label>
              <select id="ordPartner" class="form-control">
                <option value="">Unassigned</option>
                ${state.partners.map(p => `
                  <option value="${p.id}" ${existingOrder && existingOrder.partnerId === p.id ? 'selected' : ''}>
                    ${DP.utils.escapeHTML(p.name)} (${p.status})
                  </option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ordStatus">Order Status</label>
              <select id="ordStatus" class="form-control">
                ${['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map(st => `
                  <option value="${st}" ${existingOrder && existingOrder.status === st ? 'selected' : ''}>${st}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="ordDate">Order Date</label>
              <input type="date" id="ordDate" class="form-control" value="${existingOrder ? existingOrder.date : DP.utils.todayISO()}" required />
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="ordAddress">Delivery Address <span class="required">*</span></label>
            <input type="text" id="ordAddress" class="form-control" value="${DP.utils.escapeHTML(existingOrder ? existingOrder.address : (state.customers[0]?.address || ''))}" required />
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Cancel</button>
        <button type="submit" form="orderModalForm" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Create Order'}</button>
      `
    });

    const custSel = document.getElementById('ordCust');
    const restSel = document.getElementById('ordRest');
    const itemsInput = document.getElementById('ordItems');
    const qtyInput = document.getElementById('ordQty');
    const amtInput = document.getElementById('ordAmount');
    const addrInput = document.getElementById('ordAddress');
    const pillsBox = document.getElementById('menuQuickPills');

    function renderMenuPills(restId) {
      const r = state.restaurants.find(x => x.id === restId);
      if (!r || !r.menu) { pillsBox.innerHTML = ''; return; }
      pillsBox.innerHTML = r.menu.map(m => `
        <button type="button" class="btn btn-sm btn-outline" data-dish-name="${DP.utils.escapeHTML(m.name)}" data-dish-price="${m.price}">
          + ${DP.utils.escapeHTML(m.name)} (${DP.utils.formatCurrency(m.price)})
        </button>
      `).join('');
      pillsBox.querySelectorAll('[data-dish-name]').forEach(b => {
        b.addEventListener('click', () => {
          const dName = b.getAttribute('data-dish-name');
          const dPrice = Number(b.getAttribute('data-dish-price'));
          const cur = itemsInput.value.trim();
          itemsInput.value = cur ? `${cur}, ${dName}` : dName;
          amtInput.value = Number(amtInput.value || 0) + dPrice;
        });
      });
    }

    renderMenuPills(restSel.value);

    restSel.addEventListener('change', () => {
      renderMenuPills(restSel.value);
      if (!isEdit) {
        const r = state.restaurants.find(x => x.id === restSel.value);
        if (r && r.menu && r.menu[0]) {
          itemsInput.value = r.menu[0].name;
          qtyInput.value = 1;
          amtInput.value = r.menu[0].price;
        }
      }
    });

    custSel.addEventListener('change', () => {
      const c = state.customers.find(x => x.id === custSel.value);
      if (c && !isEdit) addrInput.value = c.address;
    });

    document.getElementById('orderModalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const customer = state.customers.find(c => c.id === custSel.value);
      const restaurant = state.restaurants.find(r => r.id === restSel.value);
      const partnerId = document.getElementById('ordPartner').value;
      const partner = state.partners.find(p => p.id === partnerId);
      const status = document.getElementById('ordStatus').value;

      const payload = {
        customerId: customer.id,
        customerName: customer.name,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        items: itemsInput.value.trim(),
        quantity: Number(qtyInput.value) || 1,
        amount: Number(amtInput.value) || 0,
        paymentMethod: document.getElementById('ordPayment').value,
        date: document.getElementById('ordDate').value,
        partnerId: partner ? partner.id : '',
        partnerName: partner ? partner.name : 'Unassigned',
        address: addrInput.value.trim(),
        status,
        trackingStage: STATUS_STAGE_MAP[status] || 1,
        etaMinutes: ['Delivered', 'Cancelled'].includes(status) ? 0 : 24
      };

      let savedId = '';
      DP.data.updateState(s => {
        if (isEdit) {
          const idx = s.orders.findIndex(x => x.id === existingOrder.id);
          if (idx !== -1) {
            const prevPartnerId = s.orders[idx].partnerId;
            s.orders[idx] = { ...s.orders[idx], ...payload };
            syncPartnerAssignment(s, s.orders[idx], prevPartnerId, status);
            savedId = s.orders[idx].id;
          }
        } else {
          const newId = DP.utils.generateId('ORD-', s.orders);
          const created = { id: newId, ...payload };
          s.orders.unshift(created);
          syncPartnerAssignment(s, created, '', status);
          // Create simulated payment transaction automatically
          const payId = DP.utils.generateId('PAY-', s.payments);
          s.payments.unshift({
            id: payId,
            orderId: newId,
            customerName: created.customerName,
            amount: created.amount,
            method: created.paymentMethod,
            status: created.paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Successful',
            date: created.date,
            reference: `SIM/${payId}`
          });
          savedId = newId;
        }
      });

      DP.data.addActivity(`${isEdit ? 'Updated' : 'Created'} order ${savedId} (${restaurant.name})`, 'order');
      DP.utils.simulateEmail(
        customer.email,
        `${isEdit ? 'Order Updated' : 'Order Confirmed'}: ${savedId}`,
        `Order from ${restaurant.name} for ${DP.utils.formatCurrency(payload.amount)} is ${status}.`
      );

      DP.utils.closeModal();
      DP.app.refreshAllBadges();
      render(container);
      DP.utils.showToast(isEdit ? 'Order Updated' : 'Order Created', `${savedId} saved successfully.`, 'success');
    });
  }

  return { render, updateOrderStatus };
})();
