/* ==========================================================================
   DeliveryPro - Simulated Payment Management Module
   ========================================================================== */

window.DP = window.DP || {};

DP.payments = (() => {
  let filters = {
    search: '',
    status: 'All',
    method: 'All'
  };

  function render(container) {
    const state = DP.data.getState();
    const q = filters.search.trim().toLowerCase();

    const list = state.payments.filter(p => {
      const matchQ = !q ||
        p.id.toLowerCase().includes(q) ||
        p.orderId.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q);
      const matchSt = filters.status === 'All' || p.status === filters.status;
      const matchMethod = filters.method === 'All' || p.method === filters.method;
      return matchQ && matchSt && matchMethod;
    });

    const totalSuccess = state.payments.filter(p => p.status === 'Successful').reduce((s, p) => s + Number(p.amount), 0);
    const totalPending = state.payments.filter(p => p.status === 'Pending').reduce((s, p) => s + Number(p.amount), 0);
    const totalRefunded = state.payments.filter(p => p.status === 'Refunded').reduce((s, p) => s + Number(p.amount), 0);
    const failedCount = state.payments.filter(p => p.status === 'Failed').length;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Payment Management</h1>
          <p class="page-subtitle">Monitor simulated transactions, inspect receipts, test payment outcomes, and process refunds.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-outline" id="exportPayCsvBtn">
            <i data-lucide="download"></i>
            <span>Export CSV</span>
          </button>
          <button type="button" class="btn btn-primary" id="simPaymentBtn">
            <i data-lucide="credit-card"></i>
            <span>Simulate Payment</span>
          </button>
        </div>
      </div>

      <div class="sim-banner">
        <i data-lucide="shield-alert" style="width:18px;height:18px;flex-shrink:0;"></i>
        <span><strong>Simulated Transactions Only:</strong> DeliveryPro does not process real payments or collect real card/UPI credentials. All statuses are frontend demonstrations.</span>
      </div>

      <div class="stats-grid stats-grid-4 mb-4">
        <div class="stat-card">
          <div class="stat-value" style="color:var(--success);">${DP.utils.formatCurrency(totalSuccess)}</div>
          <div class="stat-label">Successful Payments</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--warning-text);">${DP.utils.formatCurrency(totalPending)}</div>
          <div class="stat-label">Pending Settlement</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--info);">${DP.utils.formatCurrency(totalRefunded)}</div>
          <div class="stat-label">Total Refunded</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--danger);">${failedCount}</div>
          <div class="stat-label">Failed Transactions</div>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" id="paySearchInput" class="toolbar-input" style="min-width:230px;" placeholder="Search Txn ID, Order ID, customer..." value="${DP.utils.escapeHTML(filters.search)}" />
            <select id="payStatusFilter" class="toolbar-input">
              <option value="All">All Statuses</option>
              ${['Successful', 'Pending', 'Failed', 'Refunded'].map(st => `<option value="${st}" ${filters.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
            <select id="payMethodFilter" class="toolbar-input">
              <option value="All">All Methods</option>
              ${['Credit Card', 'UPI', 'Cash on Delivery', 'Net Banking', 'Mobile Wallet'].map(m => `<option value="${m}" ${filters.method === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="text-sm text-muted">${list.length} transaction(s)</div>
        </div>

        <div class="table-responsive">
          ${list.length ? `
            <table class="data-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(p => `
                  <tr>
                    <td class="font-semibold">${DP.utils.escapeHTML(p.id)}</td>
                    <td>${DP.utils.escapeHTML(p.orderId)}</td>
                    <td>${DP.utils.escapeHTML(p.customerName)}</td>
                    <td><span class="badge badge-neutral">${DP.utils.escapeHTML(p.method)}</span></td>
                    <td class="text-xs text-muted">${DP.utils.escapeHTML(p.reference)}</td>
                    <td class="font-bold">${DP.utils.formatCurrency(p.amount)}</td>
                    <td class="text-xs text-muted">${DP.utils.formatDate(p.date)}</td>
                    <td>${DP.utils.statusBadge(p.status)}</td>
                    <td class="text-right" style="white-space:nowrap;">
                      <button type="button" class="btn-icon" title="View Details" data-view-pay="${p.id}">
                        <i data-lucide="eye" style="width:15px;height:15px;"></i>
                      </button>
                      ${p.status === 'Successful' ? `
                        <button type="button" class="btn btn-sm btn-outline" data-refund-pay="${p.id}">Refund</button>
                      ` : ''}
                      ${p.status === 'Failed' || p.status === 'Pending' ? `
                        <button type="button" class="btn btn-sm btn-success" data-retry-pay="${p.id}">Mark Paid</button>
                      ` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `
            <div class="empty-state">
              <div class="empty-state-icon"><i data-lucide="credit-card"></i></div>
              <h4>No transactions found</h4>
              <p class="text-sm mt-1">Adjust your search/filters or simulate a payment.</p>
            </div>
          `}
        </div>
      </div>
    `;

    document.getElementById('paySearchInput').addEventListener('input', (e) => {
      filters.search = e.target.value;
      render(container);
      const inp = document.getElementById('paySearchInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });

    document.getElementById('payStatusFilter').addEventListener('change', (e) => {
      filters.status = e.target.value;
      render(container);
    });

    document.getElementById('payMethodFilter').addEventListener('change', (e) => {
      filters.method = e.target.value;
      render(container);
    });

    document.getElementById('simPaymentBtn').addEventListener('click', () => openSimulatePaymentModal(container));

    document.getElementById('exportPayCsvBtn').addEventListener('click', () => {
      DP.utils.exportCSV(
        `deliverypro-payments-${DP.utils.todayISO()}.csv`,
        ['Transaction ID', 'Order ID', 'Customer', 'Method', 'Reference', 'Amount (INR)', 'Date', 'Status'],
        list.map(p => [p.id, p.orderId, p.customerName, p.method, p.reference, p.amount, p.date, p.status])
      );
    });

    container.querySelectorAll('[data-view-pay]').forEach(b => {
      b.addEventListener('click', () => openPayDetailModal(b.getAttribute('data-view-pay')));
    });

    container.querySelectorAll('[data-refund-pay]').forEach(b => {
      b.addEventListener('click', async () => {
        const pid = b.getAttribute('data-refund-pay');
        const ok = await DP.utils.confirmDialog({
          title: `Simulate Refund for ${pid}?`,
          message: 'This marks the transaction as Refunded and logs a simulated refund notification.',
          confirmText: 'Issue Refund',
          danger: true
        });
        if (ok) {
          let custName = '';
          DP.data.updateState(s => {
            const p = s.payments.find(x => x.id === pid);
            if (p) {
              p.status = 'Refunded';
              p.reference = 'REF/' + p.orderId;
              custName = p.customerName;
            }
          });
          DP.data.addActivity(`Simulated refund processed for ${pid} (${custName})`, 'payment');
          DP.utils.showToast('Refund Simulated', `${pid} marked as Refunded.`, 'warning');
          render(container);
        }
      });
    });

    container.querySelectorAll('[data-retry-pay]').forEach(b => {
      b.addEventListener('click', () => {
        const pid = b.getAttribute('data-retry-pay');
        DP.data.updateState(s => {
          const p = s.payments.find(x => x.id === pid);
          if (p) p.status = 'Successful';
        });
        DP.data.addActivity(`Simulated payment ${pid} completed successfully`, 'payment');
        DP.utils.showToast('Payment Successful', `${pid} marked Successful.`, 'success');
        render(container);
      });
    });

    DP.utils.refreshIcons();
  }

  function openPayDetailModal(payId) {
    const state = DP.data.getState();
    const p = state.payments.find(x => x.id === payId);
    if (!p) return;

    DP.utils.openModal({
      title: `Transaction Details — ${p.id}`,
      bodyHTML: `
        <div class="flex items-center justify-between mb-4">
          ${DP.utils.statusBadge(p.status)}
          <span class="text-xs text-muted">${DP.utils.formatDate(p.date)}</span>
        </div>
        <div class="stat-card flex-col gap-2 text-sm" style="padding:16px;">
          <div class="flex justify-between"><span class="text-muted">Transaction ID</span><strong>${DP.utils.escapeHTML(p.id)}</strong></div>
          <div class="flex justify-between"><span class="text-muted">Order ID</span><strong>${DP.utils.escapeHTML(p.orderId)}</strong></div>
          <div class="flex justify-between"><span class="text-muted">Customer</span><strong>${DP.utils.escapeHTML(p.customerName)}</strong></div>
          <div class="flex justify-between"><span class="text-muted">Payment Method</span><strong>${DP.utils.escapeHTML(p.method)}</strong></div>
          <div class="flex justify-between"><span class="text-muted">Simulated Reference</span><span>${DP.utils.escapeHTML(p.reference)}</span></div>
          <div class="dropdown-divider"></div>
          <div class="flex justify-between text-sm"><span>Amount</span><strong style="color:var(--primary-ink);font-size:1.1rem;">${DP.utils.formatCurrency(p.amount)}</strong></div>
        </div>
      `,
      footerHTML: `<button type="button" class="btn btn-primary" onclick="DP.utils.closeModal()">Done</button>`
    });
  }

  function openSimulatePaymentModal(container) {
    const state = DP.data.getState();
    DP.utils.openModal({
      title: 'Simulate Payment Transaction',
      bodyHTML: `
        <form id="simPayForm">
          <div class="form-group">
            <label class="form-label" for="spOrder">Select Order</label>
            <select id="spOrder" class="form-control">
              ${state.orders.map(o => `
                <option value="${o.id}" data-amt="${o.amount}" data-cust="${DP.utils.escapeHTML(o.customerName)}">
                  ${o.id} — ${DP.utils.escapeHTML(o.customerName)} (${DP.utils.formatCurrency(o.amount)})
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="spMethod">Payment Method</label>
              <select id="spMethod" class="form-control">
                <option value="UPI">UPI</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Mobile Wallet">Mobile Wallet</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="spOutcome">Simulated Outcome</label>
              <select id="spOutcome" class="form-control">
                <option value="Successful">Simulate Successful Payment</option>
                <option value="Failed">Simulate Failed Payment</option>
                <option value="Pending">Simulate Pending Payment</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="spAmount">Amount (₹)</label>
            <input type="number" id="spAmount" class="form-control" min="1" value="${state.orders[0]?.amount || 350}" required />
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Cancel</button>
        <button type="submit" form="simPayForm" class="btn btn-primary">Run Simulation</button>
      `
    });

    const ordSel = document.getElementById('spOrder');
    const amtInp = document.getElementById('spAmount');
    ordSel.addEventListener('change', () => {
      const opt = ordSel.options[ordSel.selectedIndex];
      amtInp.value = opt.getAttribute('data-amt') || 300;
    });

    document.getElementById('simPayForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const opt = ordSel.options[ordSel.selectedIndex];
      const orderId = ordSel.value;
      const customerName = opt.getAttribute('data-cust') || 'Customer';
      const method = document.getElementById('spMethod').value;
      const status = document.getElementById('spOutcome').value;
      const amount = Number(amtInp.value) || 0;

      let payId = '';
      DP.data.updateState(s => {
        payId = DP.utils.generateId('PAY-', s.payments);
        s.payments.unshift({
          id: payId,
          orderId,
          customerName,
          amount,
          method,
          status,
          date: DP.utils.todayISO(),
          reference: `SIM/${payId}`
        });
      });

      DP.data.addActivity(`Simulated ${status.toLowerCase()} payment ${payId} (${DP.utils.formatCurrency(amount)})`, 'payment');
      DP.utils.closeModal();
      render(container);
      DP.utils.showToast('Simulation Complete', `${payId}: ${status}`, status === 'Successful' ? 'success' : status === 'Failed' ? 'error' : 'warning');
    });
  }

  return { render };
})();
