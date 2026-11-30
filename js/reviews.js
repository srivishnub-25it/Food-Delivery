/* ==========================================================================
   DeliveryPro - Reviews & Ratings Module
   ========================================================================== */

window.DP = window.DP || {};

DP.reviews = (() => {
  let filters = {
    search: '',
    type: 'All',
    rating: 'All'
  };

  function avg(arr) {
    if (!arr.length) return 0;
    return arr.reduce((s, r) => s + Number(r.rating || 0), 0) / arr.length;
  }

  function render(container) {
    const state = DP.data.getState();
    const q = filters.search.trim().toLowerCase();

    const list = state.reviews.filter(rv => {
      const matchQ = !q ||
        rv.customerName.toLowerCase().includes(q) ||
        rv.targetName.toLowerCase().includes(q) ||
        rv.comment.toLowerCase().includes(q);
      const matchType = filters.type === 'All' || rv.targetType === filters.type;
      const matchRating = filters.rating === 'All' || Number(rv.rating) === Number(filters.rating);
      return matchQ && matchType && matchRating;
    });

    const overallAvg = avg(state.reviews);
    const restAvg = avg(state.reviews.filter(r => r.targetType === 'Restaurant'));
    const partnerAvg = avg(state.reviews.filter(r => r.targetType === 'Delivery Partner'));

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Reviews &amp; Ratings</h1>
          <p class="page-subtitle">Explore customer feedback for restaurants &amp; delivery partners and submit new ratings.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary" id="submitReviewBtn">
            <i data-lucide="star"></i>
            <span>Submit Review</span>
          </button>
        </div>
      </div>

      <div class="charts-grid-3 mb-4">
        <div class="card">
          <div class="card-body">
            <div class="text-xs text-muted">Overall Average Rating</div>
            <div class="flex items-center gap-3 mt-2">
              <div class="stat-value" style="font-size:2rem;color:var(--primary-ink);">${overallAvg.toFixed(1)}</div>
              <div>
                ${DP.utils.renderStars(overallAvg)}
                <div class="text-xs text-muted mt-1">Based on ${state.reviews.length} reviews</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-xs text-muted">Restaurant Rating Average</div>
            <div class="flex items-center gap-3 mt-2">
              <div class="stat-value" style="font-size:2rem;">${restAvg.toFixed(1)}</div>
              <div>
                ${DP.utils.renderStars(restAvg)}
                <div class="text-xs text-muted mt-1">${state.reviews.filter(r => r.targetType === 'Restaurant').length} kitchen reviews</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-xs text-muted">Delivery Partner Average</div>
            <div class="flex items-center gap-3 mt-2">
              <div class="stat-value" style="font-size:2rem;color:var(--success);">${partnerAvg.toFixed(1)}</div>
              <div>
                ${DP.utils.renderStars(partnerAvg)}
                <div class="text-xs text-muted mt-1">${state.reviews.filter(r => r.targetType === 'Delivery Partner').length} fleet reviews</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card mb-4">
        <div class="toolbar" style="border-bottom:none;">
          <div class="toolbar-group">
            <input type="search" id="revSearchInput" class="toolbar-input" style="min-width:230px;" placeholder="Search customer, restaurant, comment..." value="${DP.utils.escapeHTML(filters.search)}" />
            <select id="revTypeFilter" class="toolbar-input">
              <option value="All" ${filters.type === 'All' ? 'selected' : ''}>All Categories</option>
              <option value="Restaurant" ${filters.type === 'Restaurant' ? 'selected' : ''}>Restaurants</option>
              <option value="Delivery Partner" ${filters.type === 'Delivery Partner' ? 'selected' : ''}>Delivery Partners</option>
            </select>
            <select id="revRatingFilter" class="toolbar-input">
              <option value="All" ${filters.rating === 'All' ? 'selected' : ''}>All Star Ratings</option>
              ${[5, 4, 3, 2, 1].map(s => `<option value="${s}" ${Number(filters.rating) === s ? 'selected' : ''}>${s} Stars</option>`).join('')}
            </select>
          </div>
          <div class="text-sm text-muted">${list.length} review(s)</div>
        </div>
      </div>

      ${list.length ? `
        <div class="cards-grid">
          ${list.map(rv => `
            <article class="card">
              <div class="card-body flex-col gap-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="font-semibold">${DP.utils.escapeHTML(rv.customerName)}</div>
                    <div class="text-xs text-muted">${DP.utils.formatDate(rv.date)}</div>
                  </div>
                  <span class="badge ${rv.targetType === 'Restaurant' ? 'badge-primary' : 'badge-info'}">${DP.utils.escapeHTML(rv.targetType)}</span>
                </div>

                <div>${DP.utils.renderStars(rv.rating)}</div>

                <p class="text-sm" style="color:var(--text-main);line-height:1.55;">"${DP.utils.escapeHTML(rv.comment)}"</p>

                <div class="text-xs text-muted" style="padding-top:10px;border-top:1px solid var(--border-light);">
                  Rated: <strong>${DP.utils.escapeHTML(rv.targetName)}</strong>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="card empty-state">
          <div class="empty-state-icon"><i data-lucide="star"></i></div>
          <h4>No reviews match your filters</h4>
        </div>
      `}
    `;

    document.getElementById('revSearchInput').addEventListener('input', (e) => {
      filters.search = e.target.value;
      render(container);
      const inp = document.getElementById('revSearchInput');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });

    document.getElementById('revTypeFilter').addEventListener('change', (e) => {
      filters.type = e.target.value;
      render(container);
    });

    document.getElementById('revRatingFilter').addEventListener('change', (e) => {
      filters.rating = e.target.value;
      render(container);
    });

    document.getElementById('submitReviewBtn').addEventListener('click', () => openReviewModal(container));

    DP.utils.refreshIcons();
  }

  function openReviewModal(container) {
    const state = DP.data.getState();
    const user = DP.auth.getSession();
    let chosenStars = 5;

    DP.utils.openModal({
      title: 'Submit Simulated Review',
      bodyHTML: `
        <form id="reviewModalForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="rvCustomer">Reviewer Name <span class="required">*</span></label>
              <input type="text" id="rvCustomer" class="form-control" value="${DP.utils.escapeHTML(user ? user.name : 'Ananya Sharma')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="rvType">Review For</label>
              <select id="rvType" class="form-control">
                <option value="Restaurant">Restaurant</option>
                <option value="Delivery Partner">Delivery Partner</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="rvTarget">Select Restaurant / Partner</label>
            <select id="rvTarget" class="form-control"></select>
          </div>

          <div class="form-group">
            <label class="form-label">Star Rating</label>
            <div id="starPicker" class="star-picker flex gap-2">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="filled" data-star="${n}">★</button>`).join('')}
            </div>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="rvComment">Your Review <span class="required">*</span></label>
            <textarea id="rvComment" class="form-control" rows="3" placeholder="Share feedback about food quality or delivery experience..." required></textarea>
          </div>
        </form>
      `,
      footerHTML: `
        <button type="button" class="btn btn-secondary" onclick="DP.utils.closeModal()">Cancel</button>
        <button type="submit" form="reviewModalForm" class="btn btn-primary">Post Review</button>
      `
    });

    const typeSel = document.getElementById('rvType');
    const targetSel = document.getElementById('rvTarget');

    function populateTargets() {
      const items = typeSel.value === 'Restaurant' ? state.restaurants : state.partners;
      targetSel.innerHTML = items.map(x => `<option value="${x.id}">${DP.utils.escapeHTML(x.name)}</option>`).join('');
    }
    populateTargets();
    typeSel.addEventListener('change', populateTargets);

    const starBtns = document.querySelectorAll('#starPicker [data-star]');
    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        chosenStars = Number(btn.getAttribute('data-star'));
        starBtns.forEach(b => {
          b.classList.toggle('filled', Number(b.getAttribute('data-star')) <= chosenStars);
        });
      });
    });

    document.getElementById('reviewModalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const targetType = typeSel.value;
      const targetId = targetSel.value;
      const targetName = targetSel.options[targetSel.selectedIndex].text;
      const customerName = document.getElementById('rvCustomer').value.trim();
      const comment = document.getElementById('rvComment').value.trim();

      DP.data.updateState(s => {
        const revId = DP.utils.generateId('REV-', s.reviews);
        s.reviews.unshift({
          id: revId,
          customerName,
          targetType,
          targetId,
          targetName,
          rating: chosenStars,
          comment,
          date: DP.utils.todayISO()
        });

        // Recalculate rating for target
        const matching = s.reviews.filter(r => r.targetId === targetId);
        const newAvg = Number((matching.reduce((sum, r) => sum + Number(r.rating), 0) / matching.length).toFixed(1));
        if (targetType === 'Restaurant') {
          const rest = s.restaurants.find(r => r.id === targetId);
          if (rest) rest.rating = newAvg;
        } else {
          const part = s.partners.find(p => p.id === targetId);
          if (part) part.rating = newAvg;
        }
      });

      DP.data.addActivity(`New ${chosenStars}★ review posted for ${targetName}`, 'review');
      DP.utils.closeModal();
      render(container);
      DP.utils.showToast('Review Posted', 'Thank you! Average rating updated.', 'success');
    });
  }

  return { render };
})();
