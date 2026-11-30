/* ==========================================================================
   DeliveryPro - Live Order Tracking Simulation Module
   ========================================================================== */

window.DP = window.DP || {};

DP.tracking = (() => {
  const STAGES = [
    { step: 1, title: 'Order Placed', desc: 'Order received and confirmed by platform.', icon: 'clipboard-check', status: 'Pending' },
    { step: 2, title: 'Restaurant Preparing', desc: 'Kitchen is preparing your fresh dishes.', icon: 'flame', status: 'Preparing' },
    { step: 3, title: 'Food Ready', desc: 'Order packed and awaiting partner pickup.', icon: 'package-check', status: 'Preparing' },
    { step: 4, title: 'Out for Delivery', desc: 'Delivery partner is on the way.', icon: 'bike', status: 'Out for Delivery' },
    { step: 5, title: 'Delivered', desc: 'Order delivered to customer doorstep.', icon: 'check-circle-2', status: 'Delivered' }
  ];

  let selectedOrderId = null;
  let simTimer = null;

  function stopAutoSim() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
  }

  function advanceStage(orderId, container) {
    let nextStage = 1;
    let finished = false;
    DP.data.updateState(s => {
      const o = s.orders.find(x => x.id === orderId);
      if (!o || o.status === 'Cancelled') return;
      const cur = Number(o.trackingStage) || 1;
      if (cur < 5) {
        nextStage = cur + 1;
        o.trackingStage = nextStage;
        const stMeta = STAGES[nextStage - 1];
        o.status = stMeta.status;
        o.etaMinutes = nextStage === 5 ? 0 : Math.max(4, (5 - nextStage) * 7);

        if (nextStage === 4 && !o.partnerId) {
          const avail = s.partners.find(p => p.status === 'Available') || s.partners[0];
          if (avail) {
            o.partnerId = avail.id;
            o.partnerName = avail.name;
            if (!avail.assignedOrders.includes(o.id)) avail.assignedOrders.push(o.id);
            avail.status = 'On Delivery';
          }
        }
        if (nextStage === 5) {
          finished = true;
          if (o.partnerId) {
            const p = s.partners.find(x => x.id === o.partnerId);
            if (p) {
              p.assignedOrders = p.assignedOrders.filter(id => id !== o.id);
              if (!p.history.some(h => h.orderId === o.id)) {
                p.completedDeliveries += 1;
                p.history.unshift({
                  orderId: o.id,
                  restaurant: o.restaurantName,
                  date: DP.utils.todayISO(),
                  earning: Math.max(40, Math.round(o.amount * 0.12))
                });
              }
              if (p.assignedOrders.length === 0) p.status = 'Available';
            }
          }
        }
      }
    });

    if (finished) stopAutoSim();
    DP.app.refreshAllBadges();
    DP.utils.showToast('Tracking Updated', `${orderId} moved to "${STAGES[nextStage - 1].title}".`, 'success');
    render(container, { orderId });
  }

  function render(container, context = null) {
    const state = DP.data.getState();
    if (context && context.orderId) {
      selectedOrderId = context.orderId;
    }
    if (!selectedOrderId || !state.orders.some(o => o.id === selectedOrderId)) {
      const preferred = state.orders.find(o => o.status === 'Out for Delivery') || state.orders[0];
      selectedOrderId = preferred ? preferred.id : null;
    }

    const order = state.orders.find(o => o.id === selectedOrderId);
    const restaurant = order ? state.restaurants.find(r => r.id === order.restaurantId) : null;
    const customer = order ? state.customers.find(c => c.id === order.customerId) : null;
    const partner = order && order.partnerId ? state.partners.find(p => p.id === order.partnerId) : null;
    const currentStage = order ? (Number(order.trackingStage) || 1) : 1;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Live Order Tracking</h1>
          <p class="page-subtitle">Interactive 5-stage delivery progress timeline with simulated status progression.</p>
        </div>
        <div class="page-actions">
          <select id="trackOrderSelect" class="toolbar-input" style="min-width:240px;">
            ${state.orders.map(o => `
              <option value="${o.id}" ${o.id === selectedOrderId ? 'selected' : ''}>
                ${DP.utils.escapeHTML(o.id)} — ${DP.utils.escapeHTML(o.customerName)} (${o.status})
              </option>
            `).join('')}
          </select>
        </div>
      </div>

      <div class="sim-banner">
        <i data-lucide="info" style="width:18px;height:18px;flex-shrink:0;"></i>
        <span><strong>Frontend Simulation Notice:</strong> Live tracking stages and ETAs are simulated using JavaScript timers and LocalStorage state. Real-time GPS hardware is not connected.</span>
      </div>

      ${order ? `
        <div class="card mb-4">
          <div class="card-header">
            <div class="flex items-center gap-3">
              <h3 class="card-title">Order ${DP.utils.escapeHTML(order.id)}</h3>
              ${DP.utils.statusBadge(order.status)}
            </div>
            <div class="flex items-center gap-2" style="flex-wrap:wrap;">
              ${order.status !== 'Delivered' && order.status !== 'Cancelled' ? `
                <button type="button" class="btn btn-sm btn-outline" id="advanceStageBtn">
                  <i data-lucide="step-forward"></i>
                  <span>Advance Stage</span>
                </button>
                <button type="button" class="btn btn-sm ${simTimer ? 'btn-danger' : 'btn-primary'}" id="toggleAutoSimBtn">
                  <i data-lucide="${simTimer ? 'square' : 'play'}"></i>
                  <span>${simTimer ? 'Stop Auto-Simulation' : 'Simulate Live Updates'}</span>
                </button>
              ` : ''}
            </div>
          </div>

          <div class="card-body">
            <!-- ETA & Summary Bar -->
            <div class="stats-grid stats-grid-4 mb-4">
              <div class="stat-card">
                <div class="text-xs text-muted">Estimated Delivery Time</div>
                <div class="stat-value" style="font-size:1.3rem;color:var(--primary-ink);">
                  ${order.status === 'Delivered' ? 'Delivered' : order.status === 'Cancelled' ? 'Cancelled' : `${order.etaMinutes || 18} mins`}
                </div>
              </div>
              <div class="stat-card">
                <div class="text-xs text-muted">Order Value</div>
                <div class="stat-value" style="font-size:1.3rem;">${DP.utils.formatCurrency(order.amount)}</div>
              </div>
              <div class="stat-card">
                <div class="text-xs text-muted">Current Stage</div>
                <div class="stat-value" style="font-size:1.1rem;">${order.status === 'Cancelled' ? 'Order Cancelled' : STAGES[currentStage - 1].title}</div>
              </div>
              <div class="stat-card">
                <div class="text-xs text-muted">Payment Method</div>
                <div class="stat-value" style="font-size:1.1rem;">${DP.utils.escapeHTML(order.paymentMethod)}</div>
              </div>
            </div>

            <!-- 5-Stage Visual Stepper -->
            <div class="tracking-stepper">
              ${STAGES.map(st => {
                const stateClass = order.status === 'Cancelled'
                  ? ''
                  : (st.step < currentStage ? 'completed' : st.step === currentStage ? 'active' : '');
                return `
                  <div class="tracking-step ${stateClass}">
                    <div class="step-circle">
                      <i data-lucide="${st.icon}" style="width:19px;height:19px;"></i>
                    </div>
                    <div>
                      <div class="text-sm font-semibold">${st.step}. ${st.title}</div>
                      <div class="text-xs text-muted mt-1">${st.desc}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- Participant Info Cards -->
        <div class="charts-grid-3">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Customer Information</h3></div>
            <div class="card-body flex-col gap-2 text-sm">
              <div><strong>Name:</strong> ${DP.utils.escapeHTML(order.customerName)}</div>
              <div><strong>Phone:</strong> ${DP.utils.escapeHTML(customer ? customer.phone : '+91 98000 00000')}</div>
              <div><strong>Delivery Address:</strong> ${DP.utils.escapeHTML(order.address)}</div>
              <div><strong>Ordered Items:</strong> ${DP.utils.escapeHTML(order.items)} (×${order.quantity})</div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">Restaurant Information</h3></div>
            <div class="card-body flex-col gap-2 text-sm">
              <div><strong>Kitchen:</strong> ${DP.utils.escapeHTML(order.restaurantName)}</div>
              <div><strong>Cuisine:</strong> ${DP.utils.escapeHTML(restaurant ? restaurant.cuisine : 'Multi-cuisine')}</div>
              <div><strong>Location:</strong> ${DP.utils.escapeHTML(restaurant ? restaurant.location : 'Bengaluru')}</div>
              <div><strong>Contact:</strong> ${DP.utils.escapeHTML(restaurant ? restaurant.phone : '—')}</div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 class="card-title">Delivery Partner</h3></div>
            <div class="card-body">
              ${partner ? `
                <div class="flex items-center gap-3 mb-3">
                  <img src="${DP.utils.escapeHTML(partner.image)}" alt="${DP.utils.escapeHTML(partner.name)}" class="partner-avatar-img" style="width:46px;height:46px;" />
                  <div>
                    <div class="font-semibold">${DP.utils.escapeHTML(partner.name)}</div>
                    <div class="text-xs text-muted">${DP.utils.escapeHTML(partner.vehicleType)} • ★ ${partner.rating}</div>
                  </div>
                </div>
                <div class="text-sm"><strong>Phone:</strong> ${DP.utils.escapeHTML(partner.phone)}</div>
                <div class="mt-2">${DP.utils.statusBadge(partner.status)}</div>
              ` : `
                <p class="text-sm text-muted">No delivery partner assigned yet.</p>
                <button type="button" class="btn btn-sm btn-outline mt-3" onclick="DP.app.navigate('delivery')">
                  Assign Partner
                </button>
              `}
            </div>
          </div>
        </div>
      ` : `
        <div class="card empty-state">
          <p>No orders available to track. Create an order first.</p>
        </div>
      `}
    `;

    document.getElementById('trackOrderSelect').addEventListener('change', (e) => {
      stopAutoSim();
      selectedOrderId = e.target.value;
      render(container, { orderId: selectedOrderId });
    });

    const advBtn = document.getElementById('advanceStageBtn');
    if (advBtn) {
      advBtn.addEventListener('click', () => advanceStage(order.id, container));
    }

    const simBtn = document.getElementById('toggleAutoSimBtn');
    if (simBtn) {
      simBtn.addEventListener('click', () => {
        if (simTimer) {
          stopAutoSim();
          render(container, { orderId: order.id });
          return;
        }
        DP.utils.showToast('Simulation Started', 'Advancing stage every 2.5 seconds...', 'info');
        simTimer = setInterval(() => {
          const latest = DP.data.getState().orders.find(x => x.id === order.id);
          if (!latest || latest.trackingStage >= 5 || latest.status === 'Cancelled') {
            stopAutoSim();
            render(container, { orderId: order.id });
            return;
          }
          advanceStage(order.id, container);
        }, 2500);
        DP.app.registerTimer(simTimer);
        render(container, { orderId: order.id });
      });
    }

    DP.utils.refreshIcons();
  }

  return { render };
})();
