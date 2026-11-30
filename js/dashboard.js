/* ==========================================================================
   DeliveryPro - Admin & Role-Aware Analytics Dashboard (Chart.js)
   ========================================================================== */

window.DP = window.DP || {};

DP.dashboard = (() => {
  let charts = [];

  function destroyCharts() {
    charts.forEach(c => {
      try { c.destroy(); } catch (e) {}
    });
    charts = [];
  }

  function buildLast7DaysSeries(orders) {
    const labels = [];
    const orderCounts = [];
    const revenues = [];

    for (let i = 6; i >= 0; i--) {
      const iso = DP.utils.daysAgoISO(i);
      const dt = new Date(iso);
      labels.push(dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }));
      const dayOrders = orders.filter(o => o.date === iso);
      orderCounts.push(dayOrders.length);
      revenues.push(
        dayOrders
          .filter(o => o.status !== 'Cancelled')
          .reduce((sum, o) => sum + Number(o.amount || 0), 0)
      );
    }

    return { labels, orderCounts, revenues };
  }

  function render(container) {
    destroyCharts();
    const state = DP.data.getState();
    const user = DP.auth.getSession();

    const totalOrders = state.orders.length;
    const totalRevenue = state.orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.amount || 0), 0);
    const activeDeliveries = state.orders.filter(o =>
      ['Pending', 'Preparing', 'Out for Delivery'].includes(o.status)
    ).length;
    const totalRestaurants = state.restaurants.length;
    const totalCustomers = state.customers.length;
    const availablePartners = state.partners.filter(p => p.status === 'Available').length;

    const deliveredCount = state.orders.filter(o => o.status === 'Delivered').length;
    const nonCancelled = state.orders.filter(o => o.status !== 'Cancelled').length || 1;
    const completionRate = Math.round((deliveredCount / nonCancelled) * 100);
    const avgPartnerRating = state.partners.length
      ? (state.partners.reduce((s, p) => s + Number(p.rating || 0), 0) / state.partners.length).toFixed(1)
      : '4.8';

    // Top-performing restaurants computed from orders
    const restPerf = state.restaurants.map(r => {
      const rOrders = state.orders.filter(o => o.restaurantId === r.id && o.status !== 'Cancelled');
      const rev = rOrders.reduce((s, o) => s + Number(o.amount || 0), 0);
      return { ...r, orderCount: rOrders.length, revenue: rev };
    }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Platform Dashboard</h1>
          <p class="page-subtitle">
            Welcome back, <strong>${DP.utils.escapeHTML(user.name)}</strong> (${DP.utils.escapeHTML(user.role)}) — Live LocalStorage metrics across orders, kitchens &amp; fleet.
          </p>
        </div>
        <div class="page-actions">
          ${DP.auth.canAccess('orders', user.role) ? `
            <button type="button" class="btn btn-primary" id="dashNewOrderBtn">
              <i data-lucide="plus"></i>
              <span>Create Order</span>
            </button>
          ` : ''}
          ${DP.auth.canAccess('reports', user.role) ? `
            <button type="button" class="btn btn-outline" onclick="DP.app.navigate('reports')">
              <i data-lucide="bar-chart-3"></i>
              <span>View Reports</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- 6 KPI Stat Cards -->
      <section class="stats-grid" aria-label="Key Performance Indicators">
        <div class="stat-card">
          <div class="stat-top">
            <div class="stat-icon orange"><i data-lucide="shopping-bag" style="width:20px;height:20px;"></i></div>
            <span class="stat-trend badge-success">+12%</span>
          </div>
          <div class="stat-value">${totalOrders}</div>
          <div class="stat-label">Total Orders</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <div class="stat-icon green"><i data-lucide="indian-rupee" style="width:20px;height:20px;"></i></div>
            <span class="stat-trend badge-success">+18%</span>
          </div>
          <div class="stat-value">${DP.utils.formatCurrency(totalRevenue)}</div>
          <div class="stat-label">Total Revenue</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <div class="stat-icon blue"><i data-lucide="truck" style="width:20px;height:20px;"></i></div>
            <span class="stat-trend badge-info">Live</span>
          </div>
          <div class="stat-value">${activeDeliveries}</div>
          <div class="stat-label">Active Deliveries</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <div class="stat-icon purple"><i data-lucide="store" style="width:20px;height:20px;"></i></div>
            <span class="stat-trend badge-primary">${state.restaurants.filter(r => r.status === 'Open').length} Open</span>
          </div>
          <div class="stat-value">${totalRestaurants}</div>
          <div class="stat-label">Total Restaurants</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <div class="stat-icon yellow"><i data-lucide="users" style="width:20px;height:20px;"></i></div>
            <span class="stat-trend badge-neutral">Active</span>
          </div>
          <div class="stat-value">${totalCustomers}</div>
          <div class="stat-label">Total Customers</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <div class="stat-icon green"><i data-lucide="bike" style="width:20px;height:20px;"></i></div>
            <span class="stat-trend badge-success">Ready</span>
          </div>
          <div class="stat-value">${availablePartners}</div>
          <div class="stat-label">Available Partners</div>
        </div>
      </section>

      <!-- Charts Row -->
      <section class="charts-grid-3">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Daily Orders (Last 7 Days)</h3>
              <p class="text-xs text-muted">Order volume from LocalStorage records</p>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="dailyOrdersChart"></canvas></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Weekly Revenue Trend (₹)</h3>
              <p class="text-xs text-muted">Excludes cancelled orders</p>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="weeklyRevenueChart"></canvas></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Order Status Split</h3>
              <p class="text-xs text-muted">Live pipeline distribution</p>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="orderStatusChart"></canvas></div>
          </div>
        </div>
      </section>

      <!-- Recent Orders & Delivery Performance -->
      <section class="dashboard-bottom-grid">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Recent Orders</h3>
            <button type="button" class="btn btn-sm btn-outline" onclick="DP.app.navigate('orders')">View All</button>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Restaurant</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${state.orders.slice(0, 6).map(o => `
                  <tr>
                    <td class="font-semibold">${DP.utils.escapeHTML(o.id)}</td>
                    <td>${DP.utils.escapeHTML(o.customerName)}</td>
                    <td>${DP.utils.escapeHTML(o.restaurantName)}</td>
                    <td class="font-semibold">${DP.utils.formatCurrency(o.amount)}</td>
                    <td>${DP.utils.statusBadge(o.status)}</td>
                    <td>
                      <button type="button" class="btn btn-sm btn-ghost" onclick="DP.app.navigate('tracking', { orderId: '${DP.utils.escapeHTML(o.id)}' })" title="Track Order">
                        <i data-lucide="map-pin" style="width:14px;height:14px;color:var(--primary-ink);"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Delivery Performance Metrics -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Delivery Performance Metrics</h3>
            <span class="badge badge-success">SLA Healthy</span>
          </div>
          <div class="card-body flex-col gap-4">
            <div>
              <div class="flex justify-between text-sm mb-1">
                <span>Order Completion Rate</span>
                <strong>${completionRate}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${completionRate}%;background:var(--success);"></div></div>
            </div>

            <div>
              <div class="flex justify-between text-sm mb-1">
                <span>On-Time Delivery SLA (&lt; 35 mins)</span>
                <strong>94%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:94%;"></div></div>
            </div>

            <div>
              <div class="flex justify-between text-sm mb-1">
                <span>Fleet Utilization</span>
                <strong>${Math.round(((state.partners.length - availablePartners) / (state.partners.length || 1)) * 100)}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((state.partners.length - availablePartners) / (state.partners.length || 1)) * 100)}%;background:var(--info);"></div></div>
            </div>

            <div class="form-row mt-2">
              <div class="stat-card" style="padding:12px;">
                <div class="text-xs text-muted">Avg Delivery Time</div>
                <div class="text-sm font-bold mt-1">26 mins</div>
              </div>
              <div class="stat-card" style="padding:12px;">
                <div class="text-xs text-muted">Avg Partner Rating</div>
                <div class="text-sm font-bold mt-1">★ ${avgPartnerRating} / 5.0</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Top Restaurants & Recent Activities -->
      <section class="charts-grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Top-Performing Restaurants</h3>
            <button type="button" class="btn btn-sm btn-outline" onclick="DP.app.navigate('restaurants')">Manage</button>
          </div>
          <div class="card-body flex-col gap-3">
            ${restPerf.map((r, i) => `
              <div class="flex items-center justify-between gap-3" style="padding:8px 0;border-bottom:1px solid var(--border-light);">
                <div class="flex items-center gap-3">
                  <span class="badge badge-primary">#${i + 1}</span>
                  <img src="${DP.utils.escapeHTML(r.image)}" alt="${DP.utils.escapeHTML(r.name)}" style="width:44px;height:36px;border-radius:8px;object-fit:cover;" />
                  <div>
                    <div class="text-sm font-semibold">${DP.utils.escapeHTML(r.name)}</div>
                    <div class="text-xs text-muted">${DP.utils.escapeHTML(r.cuisine)} • ★ ${r.rating}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-bold">${DP.utils.formatCurrency(r.revenue)}</div>
                  <div class="text-xs text-muted">${r.orderCount} orders</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Recent Platform Activities</h3>
            <span class="badge badge-neutral">Live Feed</span>
          </div>
          <div class="card-body flex-col gap-3">
            ${state.activities.slice(0, 6).map(a => `
              <div class="flex items-start gap-3" style="padding-bottom:10px;border-bottom:1px solid var(--border-light);">
                <div class="stat-icon orange" style="width:32px;height:32px;flex-shrink:0;">
                  <i data-lucide="activity" style="width:15px;height:15px;"></i>
                </div>
                <div style="flex:1;">
                  <div class="text-sm">${DP.utils.escapeHTML(a.text)}</div>
                  <div class="text-xs text-muted mt-1">${DP.utils.formatTimeAgo(a.time)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    const newOrderBtn = document.getElementById('dashNewOrderBtn');
    if (newOrderBtn) {
      newOrderBtn.addEventListener('click', () => {
        DP.app.navigate('orders', { openCreate: true });
      });
    }

    initCharts(state);
    DP.utils.refreshIcons();
  }

  function initCharts(state) {
    if (typeof window.Chart === 'undefined') return;

    const theme = getComputedStyle(document.documentElement);
    const textColor = theme.getPropertyValue('--text-secondary').trim();
    const gridColor = theme.getPropertyValue('--border-color').trim();
    const orange = theme.getPropertyValue('--primary').trim();
    const series = buildLast7DaysSeries(state.orders);

    // 1. Daily Orders Bar Chart
    const c1 = document.getElementById('dailyOrdersChart');
    if (c1) {
      charts.push(new Chart(c1, {
        type: 'bar',
        data: {
          labels: series.labels,
          datasets: [{
            label: 'Orders',
            data: series.orderCounts,
            backgroundColor: orange,
            borderRadius: 6,
            maxBarThickness: 32
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11 } } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
          }
        }
      }));
    }

    // 2. Weekly Revenue Line Chart
    const c2 = document.getElementById('weeklyRevenueChart');
    if (c2) {
      charts.push(new Chart(c2, {
        type: 'line',
        data: {
          labels: series.labels,
          datasets: [{
            label: 'Revenue (₹)',
            data: series.revenues,
            borderColor: theme.getPropertyValue('--primary-hover').trim(),
            backgroundColor: theme.getPropertyValue('--primary-soft').trim(),
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: orange,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11 } } },
            y: {
              beginAtZero: true,
              ticks: { color: textColor, callback: (v) => '₹' + v },
              grid: { color: gridColor }
            }
          }
        }
      }));
    }

    // 3. Order Status Doughnut Chart
    const statuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const statusCounts = statuses.map(st => state.orders.filter(o => o.status === st).length);
    const c3 = document.getElementById('orderStatusChart');
    if (c3) {
      charts.push(new Chart(c3, {
        type: 'doughnut',
        data: {
          labels: statuses,
          datasets: [{
            data: statusCounts,
            backgroundColor: ['#EAB308', '#7C3AED', '#2563EB', '#16A34A', '#DC2626'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '65%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textColor, boxWidth: 10, padding: 12, font: { size: 11 } }
            }
          }
        }
      }));
    }
  }

  return { render };
})();
