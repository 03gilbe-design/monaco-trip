/* Monaco di Baviera — Interactive Trip Planner App (Zero-backend URL hash group sharing + Leaflet Map) */
(function () {
  'use strict';

  let LUOGHI = window.MONACO_LUOGHI || [];
  let ITINERARI = window.MONACO_ITINERARI || {};
  let DRITTE = window.MONACO_DRITTE || [];
  let BY_ID = Object.fromEntries(LUOGHI.map((p) => [p.id, p]));

  const CAT_LABELS = {
    must: 'Must-See',
    cool: 'Cosa Figa',
    calm: 'Tranquillo',
    food: 'Cibo & Sera',
    trip: 'Gita Treno',
    event: 'Evento',
  };

  const CAT_PIN_COLORS = {
    must: '#C9522E',
    cool: '#7A49A5',
    calm: '#2F7D52',
    food: '#C28222',
    trip: '#2E7B88',
    event: '#D64363',
  };

  const SVG_PIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
  const SVG_PLAY = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  const SVG_LINK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
  const SVG_TICKET = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9a3 3 0 0 1 0 6v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4a3 3 0 0 1 0-6V5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v2M13 17v2M13 11v2"/></svg>`;
  const SVG_COMPASS = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;

  const STORAGE_KEY = 'monaco_trip_scelti_v1';

  const state = {
    view: 'esplora',
    cat: 'all',
    search: '',
    freeOnly: false,
    sunsetOnly: false,
    indoorOnly: false,
    itin: '3g',
    saved: new Set(),
  };

  let leafletMap = null;
  let markersById = {};

  function loadSavedState() {
    const hash = window.location.hash || '';
    const m = hash.match(/scelti=([a-z0-9,-]+)/i);
    if (m && m[1]) {
      m[1].split(',').forEach((id) => {
        if (BY_ID[id]) state.saved.add(id);
      });
      persistLocal();
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        JSON.parse(raw).forEach((id) => {
          if (BY_ID[id]) state.saved.add(id);
        });
      }
    } catch (_) {}
  }

  function persistLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(state.saved)));
    } catch (_) {}
    syncUrlHash();
  }

  function syncUrlHash() {
    const arr = Array.from(state.saved);
    const newHash = arr.length ? '#scelti=' + arr.join(',') : '';
    if (window.location.hash !== newHash) {
      history.replaceState(null, '', window.location.pathname + window.location.search + newHash);
    }
  }

  function buildShareUrl() {
    const arr = Array.from(state.saved);
    const base = window.location.origin + window.location.pathname;
    return arr.length ? `${base}#scelti=${arr.join(',')}` : base;
  }

  function showToast(msg) {
    const el = document.getElementById('toast-msg');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-shown');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-shown'), 2500);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mapsUrl(place) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place.maps_q || place.nome + ' München');
  }

  function renderPlaceCard(p) {
    const isSaved = state.saved.has(p.id);
    const freeClass = p.fascia === 'free' ? ' is-free' : '';
    const isGif = /\.gif(\?|#|$)/i.test(p.img || '');
    const hasCoords = Number.isFinite(p.lat) && Number.isFinite(p.lng);
    const metaTags = [];
    if (p.quando) metaTags.push(`<span class="meta-tag is-when">📅 ${escapeHtml(p.quando)}</span>`);
    if (p.prezzo) metaTags.push(`<span class="meta-tag${freeClass}">${escapeHtml(p.prezzo)}</span>`);
    if (p.tempo) metaTags.push(`<span class="meta-tag">${escapeHtml(p.tempo)}</span>`);
    if (p.quartiere) metaTags.push(`<span class="meta-tag">${escapeHtml(p.quartiere)}</span>`);

    const actions = [];
    actions.push(`<a class="btn-action btn-maps" href="${escapeHtml(mapsUrl(p))}" target="_blank" rel="noopener noreferrer">${SVG_PIN}<span>Google Maps</span></a>`);
    if (p.website) {
      actions.push(`<a class="btn-action btn-website" href="${escapeHtml(p.website)}" target="_blank" rel="noopener noreferrer">${SVG_LINK}<span>Sito</span></a>`);
    }
    if (p.tickets_url) {
      actions.push(`<a class="btn-action btn-tickets" href="${escapeHtml(p.tickets_url)}" target="_blank" rel="noopener noreferrer">${SVG_TICKET}<span>Biglietti</span></a>`);
    }
    if (p.instagram) {
      actions.push(`<a class="btn-action btn-instagram" href="${escapeHtml(p.instagram)}" target="_blank" rel="noopener noreferrer">${SVG_LINK}<span>Instagram</span></a>`);
    }
    if (p.ra_url) {
      actions.push(`<a class="btn-action btn-ra" href="${escapeHtml(p.ra_url)}" target="_blank" rel="noopener noreferrer">${SVG_LINK}<span>RA</span></a>`);
    }
    if (p.tiktok_url) {
      actions.push(`<a class="btn-action btn-tiktok" href="${escapeHtml(p.tiktok_url)}" target="_blank" rel="noopener noreferrer" title="Video TikTok di ${escapeHtml(p.tiktok_creator || '')}">${SVG_PLAY}<span>Video TikTok</span></a>`);
    }
    actions.push(`<button type="button" class="btn-action btn-map-pin" data-focus-map="${escapeHtml(p.id)}" title="Mostra posizione sulla mappa">${SVG_COMPASS}<span>Su mappa</span></button>`);

    return `
      <article class="place-card" data-id="${escapeHtml(p.id)}">
        <div class="card-media">
          <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.nome)}" loading="lazy" width="960" height="640" />
          <span class="cat-badge" data-cat="${escapeHtml(p.cat)}">${escapeHtml(CAT_LABELS[p.cat] || p.cat)}</span>
          ${isGif ? '<span class="media-badge">GIF</span>' : ''}
          <button type="button" class="fav-btn${isSaved ? ' is-saved' : ''}" data-fav-id="${escapeHtml(p.id)}" aria-pressed="${isSaved}">
            <span>${isSaved ? '♥ Scelto' : '♡ Salva'}</span>
          </button>
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(p.nome)}</h3>
          ${p.verdetto ? `<p class="card-verdict">${escapeHtml(p.verdetto)}</p>` : ''}
          <div class="meta-list">${metaTags.join('')}</div>
          ${p.dritta ? `<div class="tip-box"><span class="tip-label">Dritta</span>${escapeHtml(p.dritta)}</div>` : ''}
          <div class="card-actions" style="grid-template-columns:repeat(auto-fit,minmax(96px,1fr));">
            ${actions.join('')}
          </div>
        </div>
      </article>
    `;
  }

  function getFilteredPlaces() {
    const q = state.search.trim().toLowerCase();
    return LUOGHI.filter((p) => {
      if (state.cat !== 'all' && p.cat !== state.cat) return false;
      if (state.freeOnly && p.fascia !== 'free') return false;
      if (state.sunsetOnly && !p.sunset) return false;
      if (state.indoorOnly && !p.indoor) return false;
      if (q) {
        const tags = Array.isArray(p.tags) ? p.tags.join(' ') : (p.tags || '');
        const hay = `${p.nome} ${p.quartiere || ''} ${p.verdetto || ''} ${p.dritta || ''} ${p.prezzo || ''} ${p.quando || ''} ${tags}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderExplore() {
    let list = getFilteredPlaces();
    if (state.cat === 'event') {
      list = list.slice().sort((a, b) => String(a.id).slice(-10).localeCompare(String(b.id).slice(-10)));
    }
    const grid = document.getElementById('places-grid');
    const counter = document.getElementById('results-counter');
    const resetBtn = document.getElementById('btn-reset-filters');

    const hasFilter = state.cat !== 'all' || state.search.trim() !== '' || state.freeOnly || state.sunsetOnly || state.indoorOnly;
    if (resetBtn) resetBtn.hidden = !hasFilter;
    if (counter) {
      counter.textContent = list.length === 1 ? '1 luogo trovato' : `${list.length} luoghi mostrati`;
    }

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p style="font-weight:700;margin-bottom:6px;">Nessun luogo con questi filtri</p><p style="font-size:0.88rem;">Prova ad azzerare i filtri per rivedere tutte le ${LUOGHI.length} tappe.</p></div>`;
      return;
    }
    grid.innerHTML = list.map(renderPlaceCard).join('');
  }

  function renderItineraries() {
    const plan = ITINERARI[state.itin];
    const box = document.getElementById('itinerary-container');
    if (!plan || !box) return;

    const allIdsInPlan = [];
    plan.giorni.forEach((g) => g.tappe.forEach((t) => { if (BY_ID[t.id]) allIdsInPlan.push(t.id); }));

    let html = `
      <div class="itin-header-card">
        <div>
          <h2 style="font-size:1.3rem; margin-bottom:3px;">${escapeHtml(plan.titolo)}</h2>
          <p style="font-size:0.88rem; color:var(--ink-secondary);">${escapeHtml(plan.sottotitolo)}</p>
        </div>
        <button type="button" class="btn-primary-share" data-save-plan="${escapeHtml(allIdsInPlan.join(','))}">
          ♥ Aggiungi tappe agli Scelti
        </button>
      </div>
      <div class="days-stack">
    `;

    plan.giorni.forEach((g) => {
      html += `<div class="day-card"><h3 class="day-title">${escapeHtml(g.giorno)}</h3><div class="timeline">`;
      g.tappe.forEach((t) => {
        const p = BY_ID[t.id];
        if (!p) return;
        html += `
          <div class="timeline-step">
            <div class="step-head">
              <span class="step-time">${escapeHtml(t.ora)}</span>
              <span class="step-name">${escapeHtml(p.nome)}</span>
            </div>
            <div class="step-note">${escapeHtml(t.nota)}</div>
            <div class="step-links">
              <a class="mini-link" href="${escapeHtml(mapsUrl(p))}" target="_blank" rel="noopener noreferrer">${SVG_PIN}<span>Google Maps</span></a>
              ${p.tiktok_url ? `<a class="mini-link is-tiktok" href="${escapeHtml(p.tiktok_url)}" target="_blank" rel="noopener noreferrer">${SVG_PLAY}<span>Video TikTok</span></a>` : ''}
              <button type="button" class="mini-link" data-focus-map="${escapeHtml(p.id)}">${SVG_COMPASS}<span>Su mappa</span></button>
            </div>
          </div>
        `;
      });
      html += `</div></div>`;
    });

    html += `</div>`;
    box.innerHTML = html;
  }

  function renderPractical() {
    const grid = document.getElementById('tips-grid');
    if (!grid) return;
    grid.innerHTML = DRITTE.map((d) => `
      <article class="practical-card">
        <div class="practical-icon" aria-hidden="true">${escapeHtml(d.icona)}</div>
        <h3 class="practical-title">${escapeHtml(d.titolo)}</h3>
        <p class="practical-text">${escapeHtml(d.testo)}</p>
      </article>
    `).join('');
  }

  function renderSavedList() {
    const container = document.getElementById('fav-places-container');
    const sub = document.getElementById('list-subtitle');
    if (!container) return;

    const items = Array.from(state.saved).map((id) => BY_ID[id]).filter(Boolean);
    if (sub) {
      if (!items.length) {
        sub.textContent = 'Premi ♥ sulle schede che ti piacciono, poi tocca «Invia Link Scelte al Gruppo»: chi apre il tuo link vedrà subito tutte le tappe selezionate!';
      } else {
        const estDays = Math.max(1, Math.ceil(items.length / 5));
        sub.textContent = `${items.length} tappe scelte (~${estDays} ${estDays === 1 ? 'giorno pieno' : 'giorni'}) · Premi «Invia Link Scelte al Gruppo» per mandare questa selezione su WhatsApp/Telegram!`;
      }
    }

    if (!items.length) {
      container.innerHTML = `
        <div class="empty-state">
          <p style="font-weight:700; font-size:1.05rem; margin-bottom:6px;">Ancora nessuna tappa selezionata</p>
          <p style="font-size:0.9rem;">Vai su Luoghi e premi ♡ Salva sui posti che vuoi proporre al gruppo, oppure carica la selezione Top 10 qui sopra.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `<div class="places-grid">${items.map(renderPlaceCard).join('')}</div>`;
  }

  function updateCounters() {
    const n = state.saved.size;
    const favBadge = document.getElementById('nav-count-fav');
    const favTab = document.getElementById('tab-lista');
    const floatBar = document.getElementById('floating-bar');
    const floatLbl = document.getElementById('floating-count');
    const topShareBtn = document.getElementById('btn-top-share');

    if (favBadge) favBadge.textContent = String(n);
    if (favTab) favTab.classList.toggle('has-items', n > 0);
    if (floatLbl) floatLbl.textContent = n === 1 ? '♥ 1 scelto' : `♥ ${n} scelti`;
    if (floatBar) {
      floatBar.classList.toggle('is-active', n > 0 && state.view !== 'lista');
    }
    if (topShareBtn) {
      const span = topShareBtn.querySelector('span');
      if (span) span.textContent = n > 0 ? `Condividi (${n})` : 'Condividi guida';
    }
  }

  function ensureMap() {
    if (leafletMap || typeof L === 'undefined') return;
    leafletMap = L.map('monaco-map', { scrollWheelZoom: true }).setView([48.141, 11.572], 13);
    const primaryTiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(leafletMap);
    let fallbackAdded = false;
    primaryTiles.on('tileerror', () => {
      if (!fallbackAdded && leafletMap) {
        fallbackAdded = true;
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          maxZoom: 19,
        }).addTo(leafletMap);
      }
    });

    LUOGHI.forEach((p) => {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return;
      const color = CAT_PIN_COLORS[p.cat] || '#B85233';
      const icon = L.divIcon({
        className: 'custom-pin',
        html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      const marker = L.marker([p.lat, p.lng], { icon }).addTo(leafletMap);
      const popupLinks = [`<a href="${escapeHtml(mapsUrl(p))}" target="_blank" rel="noopener" style="flex:1;text-align:center;background:#191816;color:#fff;text-decoration:none;padding:6px 8px;border-radius:6px;font-size:0.76rem;font-weight:700;">Google Maps</a>`];
      if (p.website) popupLinks.push(`<a href="${escapeHtml(p.website)}" target="_blank" rel="noopener" style="flex:1;text-align:center;background:#F9EAE4;color:#B85233;text-decoration:none;padding:6px 8px;border-radius:6px;font-size:0.76rem;font-weight:700;">Sito</a>`);
      if (p.tickets_url) popupLinks.push(`<a href="${escapeHtml(p.tickets_url)}" target="_blank" rel="noopener" style="flex:1;text-align:center;background:#F9EAE4;color:#B85233;text-decoration:none;padding:6px 8px;border-radius:6px;font-size:0.76rem;font-weight:700;">Biglietti</a>`);
      if (p.instagram) popupLinks.push(`<a href="${escapeHtml(p.instagram)}" target="_blank" rel="noopener" style="flex:1;text-align:center;background:#F9EAE4;color:#B85233;text-decoration:none;padding:6px 8px;border-radius:6px;font-size:0.76rem;font-weight:700;">Instagram</a>`);
      if (p.tiktok_url) popupLinks.push(`<a href="${escapeHtml(p.tiktok_url)}" target="_blank" rel="noopener" style="flex:1;text-align:center;background:#F9EAE4;color:#B85233;text-decoration:none;padding:6px 8px;border-radius:6px;font-size:0.76rem;font-weight:700;">Video TikTok</a>`);
      marker.bindPopup(`
        <div style="min-width:210px;max-width:250px;font-family:'Plus Jakarta Sans',sans-serif;">
          <img src="${escapeHtml(p.img)}" alt="" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:7px;" />
          <div style="font-weight:700;font-size:0.95rem;margin-bottom:3px;color:#191816;">${escapeHtml(p.nome)}</div>
          <div style="font-size:0.78rem;color:#45413B;margin-bottom:8px;">${escapeHtml([p.quando, p.prezzo, p.quartiere].filter(Boolean).join(' · '))}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${popupLinks.join('')}
          </div>
        </div>
      `);
      markersById[p.id] = marker;
    });
  }

  function switchView(viewName, focusPlaceId) {
    state.view = viewName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('is-visible', sec.id === 'view-' + viewName);
    });

    if (viewName === 'lista') renderSavedList();
    if (viewName === 'mappa') {
      ensureMap();
      setTimeout(() => {
        if (!leafletMap) return;
        leafletMap.invalidateSize();
        if (focusPlaceId && BY_ID[focusPlaceId] && markersById[focusPlaceId]) {
          const p = BY_ID[focusPlaceId];
          leafletMap.setView([p.lat, p.lng], p.cat === 'trip' ? 11 : 15);
          markersById[focusPlaceId].openPopup();
        }
      }, 90);
    }
    updateCounters();
  }

  function toggleFavorite(id) {
    if (!BY_ID[id]) return;
    if (state.saved.has(id)) {
      state.saved.delete(id);
    } else {
      state.saved.add(id);
    }
    persistLocal();
    renderExplore();
    if (state.view === 'lista') renderSavedList();
    updateCounters();
  }

  async function shareCurrentList() {
    const url = buildShareUrl();
    const count = state.saved.size;
    const text = count > 0
      ? `Ecco le ${count} tappe che ho scelto per il nostro viaggio a Monaco di Baviera:`
      : 'Guida interattiva per organizzare il nostro viaggio a Monaco di Baviera:';

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Monaco di Baviera — Il nostro viaggio', text, url });
        return;
      } catch (_) {}
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(count > 0 ? `Link con ${count} tappe scelte copiato!` : 'Link guida copiato negli appunti!');
    } catch (_) {
      window.prompt('Copia questo link e invialo sul gruppo:', url);
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.querySelectorAll('.vibe-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.cat = pill.dataset.cat;
        document.querySelectorAll('.vibe-pill').forEach((p) => p.classList.toggle('is-active', p === pill));
        renderExplore();
      });
    });

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value || '';
        renderExplore();
      });
    }

    document.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.toggle;
        if (key === 'free') state.freeOnly = !state.freeOnly;
        if (key === 'sunset') state.sunsetOnly = !state.sunsetOnly;
        if (key === 'indoor') state.indoorOnly = !state.indoorOnly;
        chip.classList.toggle('is-active');
        renderExplore();
      });
    });

    const resetBtn = document.getElementById('btn-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.cat = 'all';
        state.search = '';
        state.freeOnly = false;
        state.sunsetOnly = false;
        state.indoorOnly = false;
        if (searchInput) searchInput.value = '';
        document.querySelectorAll('.vibe-pill').forEach((p) => p.classList.toggle('is-active', p.dataset.cat === 'all'));
        document.querySelectorAll('.quick-chip').forEach((c) => c.classList.remove('is-active'));
        renderExplore();
      });
    }

    document.querySelectorAll('.itin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.itin = btn.dataset.itin;
        document.querySelectorAll('.itin-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderItineraries();
      });
    });

    document.body.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav-id]');
      if (favBtn) {
        toggleFavorite(favBtn.getAttribute('data-fav-id'));
        return;
      }
      const mapBtn = e.target.closest('[data-focus-map]');
      if (mapBtn) {
        switchView('mappa', mapBtn.getAttribute('data-focus-map'));
        return;
      }
      const planBtn = e.target.closest('[data-save-plan]');
      if (planBtn) {
        const ids = (planBtn.getAttribute('data-save-plan') || '').split(',').filter(Boolean);
        ids.forEach((id) => { if (BY_ID[id]) state.saved.add(id); });
        persistLocal();
        renderExplore();
        updateCounters();
        showToast(`${ids.length} tappe aggiunte agli Scelti!`);
      }
    });

    document.getElementById('btn-share-list')?.addEventListener('click', shareCurrentList);
    document.getElementById('btn-top-share')?.addEventListener('click', shareCurrentList);
    document.getElementById('floating-share-now')?.addEventListener('click', shareCurrentList);
    document.getElementById('floating-open-list')?.addEventListener('click', () => switchView('lista'));

    document.getElementById('btn-add-must')?.addEventListener('click', () => {
      ['marienplatz', 'alter-peter', 'eisbachwelle', 'alte-utting', 'olympiaberg', 'frischhut', 'augustiner-braeu', 'muellersches-bad', 'nymphenburg', 'eibsee-zugspitze'].forEach((id) => {
        if (BY_ID[id]) state.saved.add(id);
      });
      persistLocal();
      renderExplore();
      renderSavedList();
      updateCounters();
      showToast('Top 10 tappe aggiunte agli Scelti!');
    });

    document.getElementById('btn-clear-list')?.addEventListener('click', () => {
      state.saved.clear();
      persistLocal();
      renderExplore();
      renderSavedList();
      updateCounters();
    });
  }

  function init() {
    document.getElementById('stat-tot-places').textContent = String(LUOGHI.length);
    document.getElementById('nav-count-all').textContent = String(LUOGHI.length);
    const evCount = LUOGHI.filter((p) => p.cat === 'event').length;
    const evPill = document.getElementById('pill-count-event');
    if (evPill) evPill.textContent = evCount ? `(${evCount})` : '';
    loadSavedState();
    renderExplore();
    renderItineraries();
    renderPractical();
    renderSavedList();
    updateCounters();
    bindEvents();

    if (window.location.hash.includes('scelti=') && state.saved.size > 0) {
      showToast(`Selezione caricata (${state.saved.size} tappe)`);
    }
  }

  function applyData(data) {
    if (Array.isArray(data)) {
      LUOGHI = data;
    } else if (data && typeof data === 'object') {
      if (Array.isArray(data.luoghi)) LUOGHI = data.luoghi;
      if (data.itinerari && typeof data.itinerari === 'object') ITINERARI = data.itinerari;
      if (Array.isArray(data.dritte)) DRITTE = data.dritte;
    }
    BY_ID = Object.fromEntries(LUOGHI.map((p) => [p.id, p]));
  }

  async function bootstrap() {
    try {
      const res = await fetch('places.json', { cache: 'no-store' });
      if (res.ok) applyData(await res.json());
    } catch (_) {}
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  bootstrap();
})();
