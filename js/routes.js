/* ==========================================================================
   DeliveryPro - Simulated Route Optimization Module
   ========================================================================== */

window.DP = window.DP || {};

DP.routes = (() => {
  const KM_SCALE = 0.14; // Sample grid coordinate unit -> km
  const AVG_SPEED_KMPH = 24; // Simulated urban speed

  function distKm(a, b) {
    const dx = (a.x - b.x) * KM_SCALE;
    const dy = (a.y - b.y) * KM_SCALE;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function totalDistance(origin, stops) {
    if (!stops.length) return 0;
    let sum = distKm(origin, stops[0]);
    for (let i = 0; i < stops.length - 1; i++) {
      sum += distKm(stops[i], stops[i + 1]);
    }
    return sum;
  }

  // Nearest-neighbor heuristic + 2-opt swap refinement
  function optimizeRoute(origin, stops) {
    if (stops.length <= 1) return [...stops];
    const remaining = [...stops];
    const ordered = [];
    let current = origin;

    while (remaining.length) {
      let bestIdx = 0;
      let bestD = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = distKm(current, remaining[i]);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      const next = remaining.splice(bestIdx, 1)[0];
      ordered.push(next);
      current = next;
    }

    // 2-opt local optimization
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < ordered.length - 1; i++) {
        for (let k = i + 1; k < ordered.length; k++) {
          const candidate = [
            ...ordered.slice(0, i),
            ...ordered.slice(i, k + 1).reverse(),
            ...ordered.slice(k + 1)
          ];
          if (totalDistance(origin, candidate) + 0.001 < totalDistance(origin, ordered)) {
            ordered.splice(0, ordered.length, ...candidate);
            improved = true;
          }
        }
      }
    }

    return ordered;
  }

  let selectedRestId = null;
  let selectedCustIds = [];

  function render(container) {
    const state = DP.data.getState();
    if (!selectedRestId && state.restaurants.length) {
      selectedRestId = state.restaurants[0].id;
    }
    if (!selectedCustIds.length && state.customers.length >= 4) {
      selectedCustIds = state.customers.slice(0, 4).map(c => c.id);
    }

    const origin = state.restaurants.find(r => r.id === selectedRestId) || state.restaurants[0];
    const originNode = { label: origin.name, sub: origin.location, x: origin.coords?.x || 30, y: origin.coords?.y || 30 };

    const stops = selectedCustIds
      .map(id => state.customers.find(c => c.id === id))
      .filter(Boolean)
      .map(c => ({ id: c.id, label: c.name, sub: c.address, x: c.coords?.x || 50, y: c.coords?.y || 50 }));

    const unoptimizedDist = totalDistance(originNode, stops);
    const optimizedStops = optimizeRoute(originNode, stops);
    const optimizedDist = totalDistance(originNode, optimizedStops);

    const savedKm = Math.max(0, unoptimizedDist - optimizedDist);
    const savedPct = unoptimizedDist > 0 ? Math.round((savedKm / unoptimizedDist) * 100) : 0;
    const estUnoptMins = Math.round((unoptimizedDist / AVG_SPEED_KMPH) * 60) + stops.length * 4;
    const estOptMins = Math.round((optimizedDist / AVG_SPEED_KMPH) * 60) + stops.length * 4;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Route Optimization</h1>
          <p class="page-subtitle">Compare sequential delivery stops against a nearest-neighbor + 2-opt recommended route.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-outline" id="loadActiveStopsBtn">
            <i data-lucide="zap"></i>
            <span>Load Active Order Stops</span>
          </button>
        </div>
      </div>

      <div class="sim-banner">
        <i data-lucide="info" style="width:18px;height:18px;flex-shrink:0;"></i>
        <span><strong>Simulated Route Data:</strong> Distances and travel times are computed from sample 2D city coordinates and an average speed of 24 km/h. No live traffic or real-world GPS APIs are used.</span>
      </div>

      <div class="charts-grid-2">
        <!-- Controls & Route Comparison -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Route Configuration &amp; Comparison</h3>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label" for="routeOriginSelect">Pickup Restaurant (Origin)</label>
              <select id="routeOriginSelect" class="form-control">
                ${state.restaurants.map(r => `
                  <option value="${r.id}" ${r.id === origin.id ? 'selected' : ''}>${DP.utils.escapeHTML(r.name)} — ${DP.utils.escapeHTML(r.location)}</option>
                `).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Select Delivery Destinations (${stops.length} selected)</label>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-height:175px;overflow-y:auto;padding:4px;">
                ${state.customers.map(c => `
                  <label class="checkbox-label stat-card" style="padding:8px 10px;font-size:0.78rem;">
                    <input type="checkbox" class="route-stop-chk" value="${c.id}" ${selectedCustIds.includes(c.id) ? 'checked' : ''} />
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${DP.utils.escapeHTML(c.name)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <!-- Comparison Cards -->
            <div class="form-row mt-3">
              <div class="stat-card" style="padding:14px;">
                <div class="text-xs text-muted">Unoptimized Route</div>
                <div class="font-bold mt-1" style="font-size:1.25rem;">${unoptimizedDist.toFixed(2)} km</div>
                <div class="text-xs text-muted">Est. ${estUnoptMins} mins</div>
              </div>
              <div class="stat-card" style="padding:14px;background:var(--primary-tint);">
                <div class="text-xs font-semibold" style="color:var(--primary-ink);">Recommended Optimized</div>
                <div class="font-bold mt-1" style="font-size:1.25rem;color:var(--primary-ink);">${optimizedDist.toFixed(2)} km</div>
                <div class="text-xs" style="color:var(--success);font-weight:600;">
                  Est. ${estOptMins} mins (Saved ${savedKm.toFixed(2)} km / ${savedPct}%)
                </div>
              </div>
            </div>

            <div class="mt-4">
              <h4 class="text-sm font-semibold mb-2">Recommended Delivery Sequence</h4>
              ${optimizedStops.length ? `
                <ol style="padding-left:18px;font-size:0.84rem;display:grid;gap:6px;">
                  <li><strong>Origin:</strong> ${DP.utils.escapeHTML(originNode.label)}</li>
                  ${optimizedStops.map((s, idx) => {
                    const prev = idx === 0 ? originNode : optimizedStops[idx - 1];
                    const leg = distKm(prev, s).toFixed(2);
                    return `<li><strong>Stop ${idx + 1}:</strong> ${DP.utils.escapeHTML(s.label)} <span class="text-muted">(${leg} km leg)</span></li>`;
                  }).join('')}
                </ol>
              ` : '<p class="text-xs text-muted">Select at least 1 delivery stop.</p>'}
            </div>
          </div>
        </div>

        <!-- Visual Simulated Coordinate Map -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Simulated City Grid Map</h3>
            <div class="flex gap-3 text-xs">
              <span style="color:var(--text-muted);">--- Original</span>
              <span style="color:var(--primary-ink);font-weight:600;">— Optimized</span>
            </div>
          </div>
          <div class="card-body">
            <div class="route-map-container">
              ${renderRouteSVG(originNode, stops, optimizedStops)}
            </div>
            <p class="text-xs text-muted mt-3">
              Orange pins indicate customer destinations numbered by the optimized delivery sequence; dark pin marks the pickup kitchen.
            </p>
          </div>
        </div>
      </div>
    `;

    document.getElementById('routeOriginSelect').addEventListener('change', (e) => {
      selectedRestId = e.target.value;
      render(container);
    });

    container.querySelectorAll('.route-stop-chk').forEach(chk => {
      chk.addEventListener('change', () => {
        const id = chk.value;
        if (chk.checked) {
          if (!selectedCustIds.includes(id)) selectedCustIds.push(id);
        } else {
          selectedCustIds = selectedCustIds.filter(x => x !== id);
        }
        render(container);
      });
    });

    document.getElementById('loadActiveStopsBtn').addEventListener('click', () => {
      const active = state.orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status));
      if (!active.length) {
        DP.utils.showToast('No Active Orders', 'Loaded top 4 sample customer stops instead.', 'info');
        selectedCustIds = state.customers.slice(0, 4).map(c => c.id);
      } else {
        selectedRestId = active[0].restaurantId;
        selectedCustIds = [...new Set(active.map(o => o.customerId))];
        DP.utils.showToast('Active Stops Loaded', `Loaded ${selectedCustIds.length} stop(s) from active orders.`, 'success');
      }
      render(container);
    });

    DP.utils.refreshIcons();
  }

  function renderRouteSVG(origin, rawStops, optStops) {
    const scaleX = (x) => 30 + (x / 100) * 440;
    const scaleY = (y) => 25 + (y / 100) * 310;

    const rawPoints = [origin, ...rawStops].map(p => `${scaleX(p.x)},${scaleY(p.y)}`).join(' ');
    const optPoints = [origin, ...optStops].map(p => `${scaleX(p.x)},${scaleY(p.y)}`).join(' ');

    return `
      <svg class="route-svg" viewBox="0 0 500 360" xmlns="http://www.w3.org/2000/svg">
        <!-- Grid lines -->
        ${[0, 1, 2, 3, 4].map(i => `
          <line x1="20" y1="${40 + i * 70}" x2="480" y2="${40 + i * 70}" stroke="var(--border-color)" stroke-width="1" opacity="0.5" />
          <line x1="${50 + i * 100}" y1="20" x2="${50 + i * 100}" y2="340" stroke="var(--border-color)" stroke-width="1" opacity="0.5" />
        `).join('')}

        <!-- Unoptimized Dashed Route -->
        ${rawStops.length ? `<polyline points="${rawPoints}" fill="none" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="6 5" />` : ''}

        <!-- Optimized Solid Orange Route -->
        ${optStops.length ? `<polyline points="${optPoints}" fill="none" stroke="var(--primary-hover)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}

        <!-- Restaurant Origin Marker -->
        <circle cx="${scaleX(origin.x)}" cy="${scaleY(origin.y)}" r="12" fill="var(--text-main)" stroke="var(--bg-surface)" stroke-width="2.5" />
        <text x="${scaleX(origin.x)}" y="${scaleY(origin.y) + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--bg-surface)">R</text>
        <text x="${scaleX(origin.x)}" y="${scaleY(origin.y) - 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-main)">${DP.utils.escapeHTML(origin.label)}</text>

        <!-- Optimized Stops -->
        ${optStops.map((s, idx) => `
          <circle cx="${scaleX(s.x)}" cy="${scaleY(s.y)}" r="11" fill="var(--primary)" stroke="var(--bg-surface)" stroke-width="2" />
          <text x="${scaleX(s.x)}" y="${scaleY(s.y) + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--on-primary)">${idx + 1}</text>
          <text x="${scaleX(s.x)}" y="${scaleY(s.y) + 22}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-main)">${DP.utils.escapeHTML(s.label.split(' ')[0])}</text>
        `).join('')}
      </svg>
    `;
  }

  return { render };
})();
