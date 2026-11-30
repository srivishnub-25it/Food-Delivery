/* ==========================================================================
   DeliveryPro - Restaurant Management Module
   ========================================================================== */

window.DP = window.DP || {};

DP.restaurants = (() => {
  let filters = {
    search: '',
    cuisine: 'All',
    status: 'All'
  };

  function render(container, context = null) {
    if (context && context.search) {
      filters.search = context.search;
    }

    const state = DP.data.getState();
    const cuisines = ['All', ...new Set(state.restaurants.map(r => r.cuisine))];
    const q = filters.search.trim().toLowerCase();

    const list = state.restaurants.filter(r => {
      const matchQ = !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q);
      const matchCuisine = filters.cuisine === 'All' || r.cuisine === filters.cuisine;
      const matchStatus = filters.status === 'All' || r.status === filters.status;
      return matchQ && matchCuisine && matchStatus;
    });

    const user = DP.auth.getSession();
    const canManage = ['Admin', 'Restaurant Manager'].includes(user.role);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Restaurant Management</h1>
          <p class="page-subtitle">Browse partner kitchens, inspect menus, manage ratings &amp; availability.</p>
        </div>
        <div class="page-actions">
          ${canManage ? `
            <button type="button" class="btn btn-primary" id="addRestBtn">
              <i data-lucide="plus"></i>
              <span>Add Restaurant</span>
            </button>
          ` : ''}
        </div>
      </div>

      <div class="card mb-4">
        <div class="toolbar" style="border-bottom:none;">
          <div class="toolbar-group">
            <input type="search" id="restSearchInput" class="toolbar-input" style="min-width:240px;" placeholder="Search restaurant, cuisine, location..." value="${DP.utils.escapeHTML(filters.search)}" />
            <select id="restCuisineFilter" class="toolbar-input">
              ${cuisines.map(c => `<option value="${DP.utils.escapeHTML(c)}" ${filters.cuisine === c ? 'selected' : ''}>${DP.utils.escapeHTML(c === 'All' ? 'All Cuisines' : c)}</option>`).join('')}
            </select>
            <select id="restStatusFilter" class="toolbar-input">
              <option value="All" ${filters.status === 'All' ? 'selected' : ''}>All Statuses</option>
              <option value="Open" ${filters.status === 'Open' ? 'selected' : ''}>Open</option>
              <option value="Closed" ${filters.status === 'Closed' ? 'selected' : ''}>Closed</option>
            </select>
          </div>
          <div class="text-sm text-muted">Showing <strong>${list.length}</strong> of ${state.restaurants.length} restaurants</div>
        </div>
      </div>

      ${list.length ? `
        <div class="cards-grid">
          ${list.map(r => `
            <article class="restaurant-card">
              <div class="restaurant-cover">
                <img src="${DP.utils.escapeHTML(r.image)}" alt="${DP.utils.escapeHTML(r.name)}" onerror="this.src='assets/images/rest-default.svg'" />
                <div class="status-float">${DP.utils.statusBadge(r.status)}</div>
                <div class="rating-float">★ ${Number(r.rating).toFixed(1)}</div>
              </div>

              <div class="restaurant-body">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3 style="font-size:1.05rem;">${DP.utils.escapeHTML(r.name)}</h3>
                    <span class="badge badge-primary mt-1">${DP.utils.escapeHTML(r.cuisine)}</span>
                  </div>
                </div>

                <div class="flex-col gap-2 mt-3 text-xs text-muted">
                  <div class="flex items-center gap-2">
                    <i data-lucide="map-pin" style="width:14px;height:14px;color:var(--primary-ink);flex-shrink:0;"></i>
                    <span>${DP.utils.escapeHTML(r.location)}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <i data-lucide="clock" style="width:14px;height:14px;flex-shrink:0;"></i>
                    <span>${DP.utils.escapeHTML(r.hours)}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <i data-lucide="phone" style="width:14px;height:14px;flex-shrink:0;"></i>
                    <span>${DP.utils.escapeHTML(r.phone)}</span>
                  </div>
                </div>
              </div>

              <div class="restaurant-footer">
                <button type="button" class="btn btn-sm btn-outline" data-view-rest="${r.id}">
                  <i data-lucide="eye"></i>
                  <span>Details</span>
                </button>
                <div class="flex gap-2">
                  ${canManage ? `
                    <button type="button" class="btn-icon" title="Toggle Open/Closed" data-toggle-rest="${r.id}">
                      <i data-lucide="power" style="width:15px;height:15px;"></i>
                    </button>
                    <button type="button" class="btn-icon" title="Edit Restaurant" data-edit-rest="${r.id}">
                      <i data-lucide="pencil" style="width:15px;height:15px;"></i>
                    </button>
                    <button type="button" class="btn-icon" title="Delete Restaurant" data-delete-rest="${r.id}" style="color:var(--danger);">
                      <i data-lucide="trash-2" style="width:15px;height:15px;"></i>
                    </button>
                  ` : `
                    <button type="button" class="btn btn-sm btn-primary" onclick="DP.app.navigate('orders', { openCreate: true, restaurantId: '${r.id}' })">
                      Order Now
                    </button>
                  `}
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="card empty-state">
          <div class="empty-state-icon"><i data-lucide="store"></i></div>
          <h4>No restaurants found</h4>
          <p class="text-sm mt-1">Adjust your cuisine filter or add a new partner restaurant.</p>
        </div>
      `}
    `;

    document.getElementById('restSearchInput').addEventListener('input', (e) => {
      filters.search = e.target.value;
      render(container);
      const inp = document.getElementById('restSearchInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });

    document.getElementById('restCuisineFilter').addEventListener('change', (e) => {
      filters.cuisine = e.target.value;
      render(container);
    });

    document.getElementById('restStatusFilter').addEventListener('change', (e) => {
      filters.status = e.target.value;
      render(container);
    });

    const addBtn = document.getElementById('addRestBtn');
    if (addBtn) addBtn.addEventListener('click', () => openRestFormModal(null, container));

    container.querySelectorAll('[data-view-rest]').forEach(b => {
      b.addEventListener('click', () => openRestDetailModal(b.getAttribute('data-view-rest')));
    });

    container.querySelectorAll('[data-edit-rest]').forEach(b => {
      b.addEventListener('click', () => {
        const rest = state.restaurants.find(x => x.id === b.getAttribute('data-edit-rest'));
        if (rest) openRestFormModal(rest, container);
      });
    });

    container.querySelectorAll('[data-toggle-rest]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-toggle-rest');
        let nextSt = '';
        DP.data.updateState(s => {
          const r = s.restaurants.find(x => x.id === id);
          if (r) {
            r.status = r.status === 'Open' ? 'Closed' : 'Open';
            nextSt = r.status;
          }
        });
        DP.app.refreshAllBadges();
        render(container);
        DP.utils.showToast('Availability Updated', `Restaurant marked ${nextSt}.`, 'info');
      });
    });

    container.querySelectorAll('[data-delete-rest]').forEach(b => {
      b.addEventListener('click', async () => {
        const id = b.getAttribute('data-delete-rest');
        const ok = await DP.utils.confirmDialog({
          title: 'Delete Restaurant?',
          message: 'Remove this restaurant from the active directory? Existing historical orders remain preserved.',
          confirmText: 'Remove Restaurant',
          danger: true
        });
        if (ok) {
          DP.data.updateState(s => {
            s.restaurants = s.restaurants.filter(x => x.id !== id);
          });
          DP.data.addActivity(`Removed restaurant ${id}`, 'restaurant');
          DP.app.refreshAllBadges();
          render(container);
          DP.utils.showToast('Restaurant Removed', 'Restaurant deleted successfully.', 'info');
        }
      });
    });

    DP.utils.refreshIcons();
  }

  function openRestDetailModal(restId) {
    const state = DP.data.getState();
    const r = state.restaurants.find(x => x.id === restId);
    if (!r) return;
    const revCount = state.reviews.filter(rv => rv.targetId === r.id).length;

    DP.utils.openModal({
      title: r.name,
      size: 'modal-lg',
      bodyHTML: `
        <div class="form-row mb-4">
          <img src="${DP.utils.escapeHTML(r.image)}" alt="${DP.utils.escapeHTML(r.name)}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;" onerror="this.src='assets/images/rest-default.svg'" />
          <div class="flex-col gap-2">
            <div class="flex items-center gap-2">
              ${DP.utils.statusBadge(r.status)}
              <span class="badge badge-primary">${DP.utils.escapeHTML(r.cuisine)}</span>
            </div>
            <div class="mt-1">${DP.utils.renderStars(r.rating)} <span class="text-xs text-muted">(${revCount} reviews)</span></div>
            <div class="text-sm mt-2"><strong>Location:</strong> ${DP.utils.escapeHTML(r.location)}</div>
            <div class="text-sm"><strong>Hours:</strong> ${DP.utils.escapeHTML(r.hours)}</div>
            <div class="text-sm"><strong>Phone:</strong> ${DP.utils.escapeHTML(r.phone)}</div>
            <div class="text-sm"><strong>Email:</strong> ${DP.utils.escapeHTML(r.email)}</div>
          </div>
        </div>

        <h4 class="mb-2">Popular Menu Items</h4>
        <div class="flex-col gap-2">
          ${(r.menu || []).map(m => `
            <div class="flex items-center justify-between stat-card" style="padding:10px 14px;">
              <span class="font-semibold text-sm">${DP.utils.escapeHTML(m.name)}</span>
              <span class="font-bold text-sm" style="color:var(--primary-ink);">${DP.utils.formatCurrency(m.price)}</span>
            </div>
          `).join('') || '<p class="text-xs text-muted">No menu items listed.</p>'}
        </div>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Close</button>
        <button type="button" class="btn btn-primary" onclick="DP.utils.closeModal(); DP.app.navigate('orders', { openCreate: true, restaurantId: '${r.id}' });">
          <i data-lucide="shopping-bag"></i>
          <span>Create Order Here</span>
        </button>
      `
    });
  }

  function openRestFormModal(existing, container) {
    const isEdit = !!existing;
    const defaultMenuText = existing && existing.menu
      ? existing.menu.map(m => `${m.name}:${m.price}`).join(', ')
      : 'Signature Platter:290, Special Beverage:90';

    DP.utils.openModal({
      title: isEdit ? `Edit ${existing.name}` : 'Add New Restaurant',
      bodyHTML: `
        <form id="restModalForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="rName">Restaurant Name <span class="required">*</span></label>
              <input type="text" id="rName" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.name : '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="rCuisine">Cuisine Type <span class="required">*</span></label>
              <input type="text" id="rCuisine" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.cuisine : '')}" placeholder="e.g. North Indian" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="rLocation">Location <span class="required">*</span></label>
              <input type="text" id="rLocation" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.location : '')}" placeholder="Area, City" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="rHours">Opening Hours <span class="required">*</span></label>
              <input type="text" id="rHours" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.hours : '10:00 AM - 11:00 PM')}" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="rPhone">Contact Number <span class="required">*</span></label>
              <input type="tel" id="rPhone" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.phone : '+91 98450 00000')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="rEmail">Email <span class="required">*</span></label>
              <input type="email" id="rEmail" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.email : '')}" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="rRating">Rating (1.0 - 5.0)</label>
              <input type="number" id="rRating" class="form-control" min="1" max="5" step="0.1" value="${existing ? existing.rating : 4.5}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="rStatus">Availability Status</label>
              <select id="rStatus" class="form-control">
                <option value="Open" ${existing && existing.status === 'Open' ? 'selected' : ''}>Open</option>
                <option value="Closed" ${existing && existing.status === 'Closed' ? 'selected' : ''}>Closed</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="rImage">Image Path / URL</label>
            <input type="text" id="rImage" class="form-control" value="${DP.utils.escapeHTML(existing ? existing.image : 'assets/images/rest-default.svg')}" />
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="rMenu">Menu Items (format: Dish Name:Price, ...)</label>
            <input type="text" id="rMenu" class="form-control" value="${DP.utils.escapeHTML(defaultMenuText)}" />
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Cancel</button>
        <button type="submit" form="restModalForm" class="btn btn-primary">${isEdit ? 'Save Restaurant' : 'Add Restaurant'}</button>
      `
    });

    document.getElementById('restModalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const menuStr = document.getElementById('rMenu').value;
      const parsedMenu = menuStr.split(',').map(part => {
        const [n, p] = part.split(':').map(x => x.trim());
        return n ? { name: n, price: Number(p) || 200 } : null;
      }).filter(Boolean);

      const payload = {
        name: document.getElementById('rName').value.trim(),
        cuisine: document.getElementById('rCuisine').value.trim(),
        location: document.getElementById('rLocation').value.trim(),
        hours: document.getElementById('rHours').value.trim(),
        phone: document.getElementById('rPhone').value.trim(),
        email: document.getElementById('rEmail').value.trim(),
        rating: Math.min(5, Math.max(1, Number(document.getElementById('rRating').value) || 4.5)),
        status: document.getElementById('rStatus').value,
        image: document.getElementById('rImage').value.trim() || 'assets/images/rest-default.svg',
        coords: existing ? existing.coords : { x: Math.floor(20 + Math.random() * 60), y: Math.floor(20 + Math.random() * 60) },
        menu: parsedMenu
      };

      DP.data.updateState(s => {
        if (isEdit) {
          const idx = s.restaurants.findIndex(x => x.id === existing.id);
          if (idx !== -1) s.restaurants[idx] = { ...s.restaurants[idx], ...payload };
        } else {
          const newId = DP.utils.generateId('REST-', s.restaurants);
          s.restaurants.push({ id: newId, ...payload });
        }
      });

      DP.data.addActivity(`${isEdit ? 'Updated' : 'Added'} restaurant "${payload.name}"`, 'restaurant');
      DP.utils.closeModal();
      DP.app.refreshAllBadges();
      render(container);
      DP.utils.showToast(isEdit ? 'Restaurant Updated' : 'Restaurant Added', payload.name, 'success');
    });
  }

  return { render };
})();
