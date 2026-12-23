/* Monaco 2026 - UI stile v12/v13 (dark, caroselli, card poster, bottom dock) su dati places.json
   Generi musicali: chip + copertine grafiche generate per genere (niente foto segnaposto). */
(function () {
  'use strict';

  let LUOGHI = window.MONACO_LUOGHI || [];
  let ITINERARI = window.MONACO_ITINERARI || {};
  let DRITTE = window.MONACO_DRITTE || [];
  let BY_ID = {};

  const STORAGE_KEY = 'monaco_trip_scelti_v1';
  const THEME_KEY = 'monaco_trip_theme';
  const IMG = 'assets/img/v12/';
  const FALLBACK_IMG = 'assets/img/marienplatz.jpg';

  const state = {
    tab: 'Esplora', filter: 'all', genre: 'all', search: '', day: 23, itin: '3g',
    mapFilter: 'all', selectedMapId: null, photoIdx: {}, expanded: {},
    saved: new Set(), theme: 'night',
  };

  const ICO = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>',
    nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 18l-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 18l6-6-6-6"/></svg>',
    mus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M4 10h16M5 10v8M9 10v8M15 10v8M19 10v8M2 10l10-6 10 6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6L12 3z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 16-10 16"/><path d="M4 21c4-4 7-7 11-10"/></svg>',
    beer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8z"/><path d="M15 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M5 8a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21l2-4M16 21l-2-4"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>',
  };

  // ===== GENERI MUSICALI (design chiaro: colore + icona + etichetta) =====
  const GENRES = {
    techno:    { label: 'Techno',      sub: 'Techno · Hard · Trance',    color: '#E11D48', color2: '#4C0519', path: '<path d="M2 12h4V5h4v14h4V8h4v4h4"/>' },
    house:     { label: 'House',       sub: 'House · Electro · Disco',   color: '#F59E0B', color2: '#5C2B05', path: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>' },
    dnb:       { label: 'DnB / Bass',  sub: 'Drum & Bass · Dubstep',     color: '#2563EB', color2: '#172554', path: '<path d="M2 14h3l2-8 3 12 3-10 2 6h7"/>' },
    edm:       { label: 'EDM',         sub: 'EDM · Club · Mainstage',    color: '#A855F7', color2: '#3B0764', path: '<path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/>' },
    rock:      { label: 'Rock / Metal',sub: 'Rock · Metal · Alternative', color: '#F97316', color2: '#431407', path: '<path d="m11 19 8-8-4-4-8 8v4h4ZM17 5l2 2M5 17l2 2"/>' },
    hiphop:    { label: 'Hip-Hop',     sub: 'Hip-Hop · Rap · Trap',      color: '#EAB308', color2: '#422006', path: '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>' },
    jazz:      { label: 'Jazz',        sub: 'Jazz · Soul · Live',        color: '#14B8A6', color2: '#042F2E', path: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>' },
    reggaeton: { label: 'Reggaeton',   sub: 'Reggaeton · Latin',         color: '#22C55E', color2: '#052E16', path: '<path d="M12 3c2 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 1-5 1-8Z"/>' },
    pop:       { label: 'Pop',         sub: 'Pop · Charts · Party',      color: '#EC4899', color2: '#500724', path: '<path d="m12 2 2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8Z"/>' },
    indie:     { label: 'Indie',       sub: 'Indie · Alternative',       color: '#6366F1', color2: '#1E1B4B', path: '<path d="M4 19V5l10-2v12"/><circle cx="7" cy="19" r="3"/><path d="M14 17V7l6-1"/>' },
  };
  const GENRE_ORDER = ['techno', 'house', 'dnb', 'edm', 'rock', 'hiphop', 'jazz', 'reggaeton', 'pop', 'indie'];

  const GENRE_ALIASES = {
    'techno': 'techno', 'hard techno': 'techno', 'industrial techno': 'techno', 'melodic techno': 'techno', 'trance': 'techno', 'tech house': 'house',
    'house': 'house', 'deep house': 'house', 'electro': 'house', 'disco': 'house', 'melodic house': 'house',
    'dnb': 'dnb', 'drum and bass': 'dnb', 'drum & bass': 'dnb', 'dubstep': 'dnb', 'bass music': 'dnb', 'bass': 'dnb',
    'edm': 'edm', 'club': 'edm', 'club music': 'edm', 'dance': 'edm', 'big room': 'edm',
    'rock': 'rock', 'metal': 'rock', 'punk': 'rock', 'alternative': 'rock', 'hard rock': 'rock',
    'hiphop': 'hiphop', 'hip hop': 'hiphop', 'hip-hop': 'hiphop', 'rap': 'hiphop', 'trap': 'hiphop',
    'jazz': 'jazz', 'soul': 'jazz', 'live': '',
    'reggaeton': 'reggaeton', 'latin': 'reggaeton', 'pop': 'pop', 'indie': 'indie', 'indie rock': 'indie',
  };

  function gIcon(g) {
    const G = GENRES[g]; if (!G) return '';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G.path}</svg>`;
  }

  function normalizeGenre(value) {
    const k = String(value || '').trim().toLowerCase();
    if (!k) return '';
    if (GENRE_ALIASES[k] !== undefined) return GENRE_ALIASES[k];
    if (GENRES[k]) return k;
    for (const [alias, g] of Object.entries(GENRE_ALIASES)) {
      if (g && k.includes(alias)) return g;
    }
    return '';
  }

  function genresOf(p) {
    const out = [];
    const add = (v) => { const g = normalizeGenre(v); if (g && !out.includes(g)) out.push(g); };
    if (Array.isArray(p.generi)) p.generi.forEach(add);
    if (!out.length && (p.cat === 'event' || (Array.isArray(p.tags) && p.tags.length))) {
      const hay = `${p.nome || ''} ${(p.tags || []).join(' ')} ${p.verdetto || ''} ${p.dritta || ''}`.toLowerCase();
      if (/drum and bass|drum & bass|\bdnb\b|dubstep|bass music/.test(hay)) add('dnb');
      if (/\b(metal|rock|punk|alternative)\b/.test(hay) && !/non elettronica/.test(hay)) add('rock');
      if (/hard techno|industrial techno|melodic techno|\btechno\b|\btrance\b/.test(hay)) add('techno');
      if (/\bhouse\b|deep house|tech house|\belectro\b|\bdisco\b/.test(hay)) add('house');
      if (/\bedm\b|club music/.test(hay)) add('edm');
      if (/hip.?hop|\brap\b|\btrap\b/.test(hay)) add('hiphop');
      if (/\bjazz\b/.test(hay)) add('jazz');
      if (/reggaeton|\blatin\b/.test(hay)) add('reggaeton');
      if (/\bpop\b|charts/.test(hay)) add('pop');
      if (/\bindie\b/.test(hay)) add('indie');
      (p.tags || []).forEach(add);
    }
    return out.slice(0, 4);
  }

  function genreCover(g) {
    const G = GENRES[g] || GENRES.edm;
    const label = G.label.toUpperCase();
    const bars = [];
    for (let i = 0; i < 28; i++) {
      const h = 22 + ((i * 37 + label.length * 13 + (g || '').length * 7) % 92);
      bars.push(`<rect x="${30 + i * 27}" y="${910 - h}" width="13" height="${h}" rx="6" fill="${G.color}" fill-opacity="${0.3 + (i % 3) * 0.16}"/>`);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${G.color2}"/><stop offset=".52" stop-color="#070A11"/><stop offset="1" stop-color="${G.color}"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".37" r=".6"><stop offset="0" stop-color="${G.color}" stop-opacity=".92"/><stop offset="1" stop-color="${G.color}" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1"/></pattern>
</defs>
<rect width="800" height="1000" fill="url(#bg)"/>
<rect width="800" height="1000" fill="url(#glow)"/>
<rect width="800" height="1000" fill="url(#grid)"/>
<g fill="none" stroke="#FFFFFF" stroke-opacity=".20" stroke-width="2"><circle cx="400" cy="378" r="150"/><circle cx="400" cy="378" r="228"/><circle cx="400" cy="378" r="308"/></g>
<g fill="none" stroke="${G.color}" stroke-opacity=".55" stroke-width="3" stroke-dasharray="3 10"><circle cx="400" cy="378" r="190"/><circle cx="400" cy="378" r="270"/></g>
<g transform="translate(278 256) scale(10.1)" fill="none" stroke="#FFFFFF" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${G.path}</g>
${bars.join('')}
<rect x="0" y="640" width="800" height="360" fill="url(#bg)" opacity=".35"/>
<text x="54" y="74" fill="rgba(255,255,255,.82)" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="4.5">MONACO 2026 · NOTTE</text>
<text x="746" y="74" text-anchor="end" fill="rgba(255,255,255,.92)" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="900" letter-spacing="1.5">${label}</text>
</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function genreChip(g, cls) {
    const G = GENRES[g]; if (!G) return '';
    return `<span class="g-chip ${cls || ''}" style="--gc:${G.color}">${gIcon(g)}<span>${esc(G.label)}</span></span>`;
  }

  const CATS = {
    must:  { label: 'Must-See', title: 'Must-See & Capolavori', pill: 'Must-See',  ico: ICO.mus, rail: 'hero-rail', color: '#C9522E' },
    cool:  { label: 'Cosa figa', title: 'Cose Fighe fuori dai radar', pill: 'Cose Fighe', ico: ICO.spark, rail: '', color: '#7A49A5' },
    calm:  { label: 'Tranquillo', title: 'Tranquilli & Relax', pill: 'Relax', ico: ICO.leaf, rail: '', color: '#2F7D52' },
    food:  { label: 'Cibo & Sera', title: 'Birrerie & Cucina', pill: 'Birrerie', ico: ICO.beer, rail: '', color: '#C28222' },
    trip:  { label: 'Gita', title: 'Gite in Treno 1-2h', pill: 'Gite', ico: ICO.train, rail: 'compact', color: '#2E7B88' },
    event: { label: 'Evento', title: 'Notte & Club — Eventi', pill: 'Notte & Club', ico: ICO.music, rail: '', color: '#D64363' },
  };
  const CAT_ORDER = ['must', 'event', 'cool', 'calm', 'food', 'trip'];

  // Gallerie extra recuperate dalla v12 (immagini incorporate originali)
  const EXTRA_PHOTOS = {
    'alte-pinakothek': [
      { url: IMG + 'vangogh.webp', tag: 'Van Gogh', cap: 'I Girasoli (1888) · Van Gogh' },
      { url: IMG + 'monet.webp', tag: 'Monet', cap: 'Ninfee · Claude Monet' },
      { url: IMG + 'klimt.webp', tag: 'Klimt', cap: 'Ritratto di M. Stonborough-Wittgenstein · Klimt' },
      { url: IMG + 'rubens.webp', tag: 'Rubens', cap: 'Il Giudizio Universale · Rubens' },
    ],
    'deutsches-museum': [
      { url: IMG + 'dm_space.webp', tag: 'Spazio', cap: 'Satelliti, razzi & stazione spaziale' },
      { url: IMG + 'dm_cell.webp', tag: 'Biologia', cap: 'Cella gigante & DNA' },
      { url: IMG + 'dm_chem.webp', tag: 'Chimica', cap: 'Tunnel della chimica & esperimenti' },
    ],
    'asamkirche': [{ url: IMG + 'asam_gif.gif', tag: 'GIF', cap: 'Interno barocco dal vivo (GIF)', gif: true }],
  };

  // ---------- util ----------
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const $ = (id) => document.getElementById(id);
  const mapsUrl = (p) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.maps_q || (p.nome + ' München'));
  const isPlaceholder = (u) => !u || /placeholder/i.test(u);
  const dayOf = (p) => { const m = String(p.quando || '').match(/(\d{1,2})\s*dic/i); return m ? +m[1] : null; };

  function photosOf(p) {
    // Eventi / club senza foto reale: copertina grafica per genere (nessuna GIF segnaposto).
    if (p.cat === 'event' || (isPlaceholder(p.img) && genresOf(p).length)) {
      let gs = genresOf(p);
      if (!gs.length) gs = ['edm'];
      return gs.map((g) => ({ url: genreCover(g), cap: (GENRES[g] ? GENRES[g].label : 'Evento') + ' · ' + (p.quando || p.quartiere || 'Monaco 2026'), genre: g }));
    }
    const list = [];
    if (!isPlaceholder(p.img)) list.push({ url: p.img, tag: EXTRA_PHOTOS[p.id] ? 'Esterno' : '', cap: p.quartiere });
    (EXTRA_PHOTOS[p.id] || []).forEach((x) => list.push(x));
    if (!list.length) list.push({ url: FALLBACK_IMG, cap: p.quartiere || 'Monaco di Baviera' });
    if (p.id === 'asamkirche') list.unshift(list.pop()); // GIF per prima
    return list;
  }

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2300);
  }

  // ---------- preferiti + link condivisibile ----------
  function loadSaved() {
    const m = (location.hash || '').match(/scelti=([a-z0-9,-]+)/i);
    if (m) { m[1].split(',').forEach((id) => BY_ID[id] && state.saved.add(id)); persist(); return; }
    try { (JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')).forEach((id) => BY_ID[id] && state.saved.add(id)); } catch (_) {}
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.saved])); } catch (_) {}
    const h = state.saved.size ? '#scelti=' + [...state.saved].join(',') : '';
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
    const b = $('favBadge'); if (b) { b.textContent = state.saved.size; b.classList.toggle('hidden', !state.saved.size); }
  }
  const shareUrl = () => location.origin + location.pathname + (state.saved.size ? '#scelti=' + [...state.saved].join(',') : '');
  async function share() {
    const url = shareUrl();
    const text = state.saved.size ? `Le mie ${state.saved.size} scelte per Monaco 🎄` : 'Guida Monaco 2026';
    if (navigator.share) { try { await navigator.share({ title: 'Monaco 2026', text, url }); return; } catch (_) {} }
    try { await navigator.clipboard.writeText(url); toast('Link copiato!'); } catch (_) { prompt('Copia il link:', url); }
  }
  function toggleFav(id) {
    if (state.saved.has(id)) { state.saved.delete(id); toast('Tolto dagli scelti'); } else { state.saved.add(id); toast('Aggiunto agli scelti'); }
    persist();
    document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => b.classList.toggle('on', state.saved.has(id)));
    if (state.tab === 'Info') renderInfo();
  }

  // ---------- card poster ----------
  function renderCard(p, ctx, i) {
    const key = ctx + '_' + p.id;
    const photos = photosOf(p);
    const idx = Math.min(state.photoIdx[key] || 0, photos.length - 1);
    const cur = photos[idx];
    const c = CATS[p.cat] || CATS.must;
    const gs = genresOf(p);
    const isEvent = p.cat === 'event';

    const slides = photos.map((ph) => `<div class="bg-slide">
        <img class="photo-top" src="${esc(ph.url)}" alt="${esc(p.nome)}" loading="lazy"/>
        <img class="photo-mirror" src="${esc(ph.url)}" alt="" loading="lazy" aria-hidden="true"/>
      </div>`).join('');

    let badge = '';
    if (isEvent) {
      if (gs[0]) badge += genreChip(gs[0], 'g-chip-primary');
      badge += `<span class="ev-badge">${ICO.calendar}${esc(p.quando || 'Evento')}</span>`;
    } else {
      badge += `<span class="cat-badge2">${esc(c.label)}</span>`;
      if (gs[0]) badge += genreChip(gs[0], 'g-chip-primary');
    }
    if (p.fascia === 'free') badge += '<span class="gold-badge">Gratis</span>';
    if (photos.some((x) => x.gif)) badge += '<span class="gif-pill"><i></i>GIF</span>';

    const dots = photos.length > 1 ? `<div class="gal-dots" data-dots="${esc(key)}">${photos.map((_, j) => `<i class="${j === idx ? 'on' : ''}" data-slide="${esc(key)}" data-id="${esc(p.id)}" data-i="${j}"></i>`).join('')}</div>` : '';

    const extraGs = isEvent ? gs.slice(1) : gs;
    const genreRow = extraGs.length
      ? `<div class="genre-chips">${extraGs.map((g) => genreChip(g)).join('')}</div>` : '';

    const pills = [];
    if (p.tempo) pills.push(`<span class="mw-pill">${ICO.clock}${esc(p.tempo)}</span>`);
    if (p.prezzo) pills.push(`<span class="mw-pill ${p.fascia === 'free' ? 'free' : 'price'}">${ICO.ticket}${esc(p.prezzo)}</span>`);

    const tags = Array.isArray(p.tags) && p.tags.length ? `<div class="drawer-tags">${p.tags.map((t) => '#' + esc(t)).join(' ')}</div>` : '';
    const drawer = p.dritta || tags ? `<div class="drawer-wrap">
        <button class="drawer-btn" data-toggle-box><span class="dl">Orari &amp; info pratiche</span><span class="chev">${ICO.chev}</span></button>
        <div class="drawer-body">${p.quando ? `<div><b>Quando:</b> ${esc(p.quando)}${p.tempo ? ' · ' + esc(p.tempo) : ''}</div>` : ''}${gs.length ? `<div><b>Genere:</b> ${gs.map((g) => esc(GENRES[g].label)).join(' · ')}</div>` : ''}${p.dritta ? `<div><b>Dritta:</b> ${esc(p.dritta)}</div>` : ''}<div><b>Zona:</b> ${esc(p.quartiere)}</div>${tags}</div>
      </div>` : '';

    const saved = state.saved.has(p.id);
    const dock = [
      `<a class="ic-btn primary" href="${esc(mapsUrl(p))}" target="_blank" rel="noopener">${ICO.nav}Indicazioni</a>`,
      `<button class="ic-btn fav ${saved ? 'on' : ''}" data-fav="${esc(p.id)}" title="Salva negli scelti">${ICO.heart}</button>`,
      p.website ? `<a class="ic-btn" href="${esc(p.website)}" target="_blank" rel="noopener" title="Sito">${ICO.globe}</a>` : '',
      p.tickets_url ? `<a class="ic-btn tk" href="${esc(p.tickets_url)}" target="_blank" rel="noopener" title="Biglietti">${ICO.ticket}</a>` : '',
      p.instagram ? `<a class="ic-btn ig" href="${esc(p.instagram)}" target="_blank" rel="noopener" title="Instagram">${ICO.ig}</a>` : '',
      p.ra_url ? `<a class="ic-btn" href="${esc(p.ra_url)}" target="_blank" rel="noopener" title="Resident Advisor">RA</a>` : '',
      p.tiktok_url ? `<a class="ic-btn yt" href="${esc(p.tiktok_url)}" target="_blank" rel="noopener" title="Video TikTok ${esc(p.tiktok_creator || '')}">${ICO.play}</a>` : '',
    ].join('');

    let tintStyle = '';
    if (isEvent && gs[0]) {
      const hx = String(GENRES[gs[0]].color || '#A855F7').replace('#', '');
      const tr = parseInt(hx.slice(0, 2), 16) || 168, tg = parseInt(hx.slice(2, 4), 16) || 85, tb = parseInt(hx.slice(4, 6), 16) || 247;
      tintStyle = ` style="--tint-r:${Math.round(tr * 0.45)};--tint-g:${Math.round(tg * 0.45)};--tint-b:${Math.round(tb * 0.45)}"`;
    }
    return `<article class="p-card tpl-${esc(p.cat)}"${tintStyle}>
      <div class="bg-viewport"><div class="bg-track" data-track="${esc(key)}" style="transform:translateX(-${idx * 100}%)">${slides}</div></div>
      <div class="prog-blur"></div><div class="prog-tint"></div>
      <div class="media-top"><div class="media-top-left">${badge}</div>${dots}</div>
      ${photos.length > 1 ? `<div class="gal-ctrl">
        <button class="gal-btn" data-step="${esc(key)}" data-id="${esc(p.id)}" data-d="-1" aria-label="Foto precedente">${ICO.left}</button>
        <button class="gal-btn" data-step="${esc(key)}" data-id="${esc(p.id)}" data-d="1" aria-label="Foto successiva">${ICO.right}</button></div>` : ''}
      <div class="card-float">
        <div class="cf-head"><div class="cf-brand"><div style="min-width:0">
          <div class="cf-title">${esc(p.nome)}</div>
          <div class="cf-sub" data-sub="${esc(key)}">${esc(isEvent && gs[0] ? GENRES[gs[0]].label + ' · ' + p.quartiere : (cur.cap || p.quartiere))}</div>
        </div></div></div>
        ${genreRow}
        <div class="value-line">${esc(p.verdetto)}</div>
        ${pills.length ? `<div class="meta-widgets">${pills.join('')}</div>` : ''}
        ${drawer}
        <div class="icon-dock">${dock}</div>
      </div>
    </article>`;
  }

  function slideTo(key, id, i) {
    const p = BY_ID[id]; if (!p) return;
    const track = document.querySelector(`[data-track="${CSS.escape(key)}"]`); if (!track) return;
    const n = track.children.length; i = ((i % n) + n) % n; state.photoIdx[key] = i;
    track.style.transform = `translateX(-${i * 100}%)`;
    const card = track.closest('.p-card');
    card.querySelectorAll('.gal-dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    const sub = card.querySelector('[data-sub]');
    const photos = photosOf(p);
    if (sub && photos[i]) sub.textContent = photos[i].cap || p.quartiere;
  }

  // ---------- ESPLORA ----------
  function filtered(cat) {
    const q = state.search.trim().toLowerCase();
    return LUOGHI.filter((p) => p.cat === cat).filter((p) => {
      if (cat === 'event' && state.genre !== 'all' && !genresOf(p).includes(state.genre)) return false;
      if (!q) return true;
      const hay = [p.nome, p.quartiere, p.verdetto, p.dritta, p.prezzo, p.quando, (p.tags || []).join(' '), genresOf(p).map((g) => GENRES[g].label).join(' ')].join(' ').toLowerCase();
      return hay.includes(q);
    }).sort((a, b) => cat === 'event' ? String(a.id).slice(-10).localeCompare(String(b.id).slice(-10)) : 0);
  }

  function genreCount(g) {
    return LUOGHI.filter((p) => p.cat === 'event' && genresOf(p).includes(g)).length;
  }

  function renderGenreBar() {
    const total = LUOGHI.filter((p) => p.cat === 'event').length;
    return `<div class="genre-wrap"><div class="genre-strip">
      <button class="g-pill ${state.genre === 'all' ? 'active' : ''}" data-genre="all" style="--gc:#64748B">${ICO.music}<span>Tutti</span><b>${total}</b></button>
      ${GENRE_ORDER.map((g) => {
        const G = GENRES[g]; const n = genreCount(g);
        return `<button class="g-pill ${state.genre === g ? 'active' : ''}" data-genre="${g}" style="--gc:${G.color}">${gIcon(g)}<span>${esc(G.label)}</span>${n ? `<b>${n}</b>` : ''}</button>`;
      }).join('')}
    </div></div>`;
  }

  function renderSection(cat) {
    const items = filtered(cat); if (!items.length) return '';
    const c = CATS[cat]; const exp = !!state.expanded[cat];
    return `<div class="sec-head">
        <div class="sec-left">${c.ico}<h2>${esc(c.title)}</h2></div>
        <div class="sec-right"><span class="sec-cnt">${items.length}</span>
        ${items.length > 1 ? `<button class="sec-toggle ${exp ? 'open' : ''}" data-sec="${cat}">${exp ? 'Riga' : 'Tutti'}${ICO.chev}</button>` : ''}</div>
      </div>
      <div class="rail ${c.rail} ${exp ? 'expanded' : ''}">${items.map((p, i) => renderCard(p, 'e', i)).join('')}</div>`;
  }

  function renderEsplora() {
    const f = state.filter;
    const pills = [['all', 'Tutto']].concat(CAT_ORDER.map((k) => [k, CATS[k].pill]));
    let html = `<div class="explore-hero">
        <div><h1 class="eh-title">Monaco</h1><div class="eh-sub">Capolavori, storia, idee d'inverno &amp; notte · 22–26 Dic</div></div>
        <span class="eh-count">${LUOGHI.length} posti</span>
      </div>
      <div class="eh-pills">${pills.map(([k, l]) => `<button class="eh-pill ${f === k ? 'active' : ''}" data-filter="${k}">${esc(l)}</button>`).join('')}</div>
      ${f === 'event' ? renderGenreBar() : ''}
      <div class="search-box">${ICO.search}<input type="search" id="searchInput" placeholder="Cerca posto, zona, genere musicale…" value="${esc(state.search)}"/></div>`;
    const sections = CAT_ORDER.filter((k) => f === 'all' || f === k).map(renderSection).join('');
    html += sections || '<div class="empty">Nessun risultato. Prova un\'altra parola o un altro genere.</div>';
    $('viewEsplora').innerHTML = html;
  }

  // ---------- QUANDO ----------
  const DAYS = [{ n: 22, w: 'Mar' }, { n: 23, w: 'Mer' }, { n: 24, w: 'Gio' }, { n: 25, w: 'Ven' }, { n: 26, w: 'Sab' }];
  function renderDays() {
    $('daysBar').innerHTML = DAYS.map((d) => {
      const n = LUOGHI.filter((p) => dayOf(p) === d.n).length;
      return `<button class="day-btn ${state.day === d.n ? 'active' : ''}" data-day="${d.n}">
        <span class="dw">${d.w}</span><span class="dn">${d.n}</span>
        <span class="dots">${Array.from({ length: Math.min(n, 4) }, () => '<i style="background:#D64363"></i>').join('')}</span></button>`;
    }).join('');
  }

  function qStep(p, slot, note) {
    const ph = photosOf(p)[0];
    const g = genresOf(p)[0];
    const genreTag = g ? `<span class="q-genre" style="--gc:${GENRES[g].color}">${gIcon(g)}${esc(GENRES[g].label)}</span>` : '';
    return `<div class="q-step"><div class="q-photo-wrap">
        <img class="q-photo" src="${esc(ph.url)}" alt="${esc(p.nome)}" loading="lazy"/>
        <div class="q-photo-grad"></div>
        <div class="q-top">${slot ? `<span class="q-time">${esc(slot)}</span>` : '<span></span>'}${genreTag}</div>
        <div class="q-body"><div style="min-width:0">
          <div class="q-name">${esc(p.nome)}</div><div class="q-sub">${esc(note || p.verdetto)}</div>
        </div><a class="q-go" href="${esc(mapsUrl(p))}" target="_blank" rel="noopener">${ICO.nav}Vai</a></div>
      </div></div>`;
  }

  function renderQuando() {
    const evs = LUOGHI.filter((p) => p.cat === 'event' && dayOf(p) === state.day);
    const evHtml = evs.length
      ? evs.map((p, i) => qStep(p, p.tempo, p.verdetto, i)).join('')
      : '<div class="cluster-card"><b>Nessuna serata in calendario</b><span style="color:var(--muted);font-size:12px">Guarda gli altri giorni o i posti in Esplora.</span></div>';

    const plan = ITINERARI[state.itin];
    let itHtml = '';
    if (plan) {
      itHtml = `<div class="rc-title"><span>${esc(plan.titolo)}</span></div>
        <div style="font-size:12px;color:var(--muted);margin:-4px 2px 4px">${esc(plan.sottotitolo || '')}</div>`;
      plan.giorni.forEach((g) => {
        itHtml += `<div class="day-title">${esc(g.giorno)}</div>`;
        g.tappe.forEach((t) => { const p = BY_ID[t.id]; if (p) itHtml += qStep(p, t.ora, t.nota || p.verdetto); });
      });
    }
    const itPills = Object.keys(ITINERARI).map((k) => `<button class="m-pill ${state.itin === k ? 'active' : ''}" data-itin="${esc(k)}">${esc(k.replace('g', ' giorni'))}</button>`).join('');

    $('viewQuando').innerHTML = `<div class="move-wrap">
      <div class="transit-hero">
        <div class="th-top"><h3>Serate del ${state.day} dicembre</h3><span class="th-price">${evs.length} eventi</span></div>
        <p class="th-sub">Serate club con genere musicale, orari e link ufficiali. Controlla sempre orari e biglietti sul sito del locale.</p>
      </div>
      <div class="route-card">${evHtml}</div>
      <div class="route-card">
        <div class="rc-title"><span>Itinerari pronti</span></div>
        <div class="itin-pills">${itPills}</div>
        ${itHtml}
      </div>
    </div>`;
  }

  // ---------- MAPPA ----------
  let mapInst = null;
  function mapLegend(list) {
    const mf = state.mapFilter;
    if (mf === 'event') {
      const items = GENRE_ORDER.map((g) => {
        const n = list.filter((p) => genresOf(p)[0] === g).length;
        return n ? `<span class="lg-item"><i style="background:${GENRES[g].color}"></i>${esc(GENRES[g].label)}<b>${n}</b></span>` : '';
      }).filter(Boolean).join('');
      return `<div class="map-legend"><span class="lg-title">Genere principale</span>${items}</div>`;
    }
    const cats = mf === 'all' ? CAT_ORDER : [mf];
    return `<div class="map-legend"><span class="lg-title">Categorie</span>${cats.map((cat) => {
      const n = list.filter((p) => p.cat === cat).length;
      return n ? `<span class="lg-item"><i style="background:${CATS[cat].color}"></i>${esc(CATS[cat].label)}<b>${n}</b></span>` : '';
    }).filter(Boolean).join('')}</div>`;
  }

  function renderMappa() {
    const mf = state.mapFilter;
    const pills = [['all', 'Tutti']].concat(CAT_ORDER.map((k) => [k, CATS[k].pill]));
    $('viewMappa').innerHTML = `<div class="map-shell">
      <div class="map-pills">${pills.map(([k, l]) => `<button class="m-pill ${mf === k ? 'active' : ''}" data-mapf="${k}">${esc(l)}</button>`).join('')}</div>
      <div id="mapLegend"></div>
      <div class="map-frame"><div id="leafletMap"></div></div>
      <div id="mapDetail"></div></div>`;
    if (typeof L === 'undefined') { $('mapDetail').innerHTML = '<div class="empty">Mappa non disponibile offline.</div>'; return; }
    if (mapInst) { mapInst.remove(); mapInst = null; }
    mapInst = L.map('leafletMap', { zoomControl: true, scrollWheelZoom: false }).setView([48.137, 11.575], 12);
    // Tile OpenStreetMap standard: nessuna API key, nessun watermark.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }).addTo(mapInst);

    const list = LUOGHI.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && (mf === 'all' || p.cat === mf));
    $('mapLegend').innerHTML = mapLegend(list);
    const markers = {};
    list.forEach((p) => {
      const g = p.cat === 'event' ? genresOf(p)[0] : null;
      const color = g ? GENRES[g].color : (CATS[p.cat] || CATS.must).color;
      const ico = g ? gIcon(g) : (CATS[p.cat] || CATS.must).ico;
      const html = `<div class="mk-pin" data-mk="${esc(p.id)}" style="--mc:${color}">${ico}</div>`;
      const mk = L.marker([p.lat, p.lng], {
        icon: L.divIcon({ className: 'mk-host', html, iconSize: [34, 34], iconAnchor: [17, 17] }),
        riseOnHover: true,
      }).addTo(mapInst);
      mk.bindTooltip(esc(p.nome), { direction: 'top', offset: [0, -16], className: 'mk-tip', opacity: 1 });
      mk.on('click', () => selectMap(p.id, markers));
      markers[p.id] = mk;
    });
    if (!list.length) { $('mapDetail').innerHTML = '<div class="empty">Nessun posto in questa categoria.</div>'; return; }
    const sel = BY_ID[state.selectedMapId] && list.includes(BY_ID[state.selectedMapId]) ? BY_ID[state.selectedMapId] : list[0];
    if (sel) selectMap(sel.id, markers, true);
    const fitList = mf === 'trip' ? list : list.filter((p) => p.cat !== 'trip');
    const toFit = fitList.length ? fitList : list;
    if (toFit.length > 1) mapInst.fitBounds(toFit.map((p) => [p.lat, p.lng]), { padding: [36, 36], maxZoom: 14 });
    else if (toFit.length === 1) mapInst.setView([toFit[0].lat, toFit[0].lng], 14);
  }
  function selectMap(id, markers, silent) {
    state.selectedMapId = id;
    const p = BY_ID[id];
    const host = $('mapDetail');
    if (host) host.innerHTML = renderCard(p, 'm', 0);
    document.querySelectorAll('.mk-pin').forEach((el) => el.classList.toggle('sel', el.dataset.mk === id));
    if (!silent && mapInst) mapInst.panTo([p.lat, p.lng], { animate: true });
  }

  // ---------- INFO ----------
  function renderInfo() {
    const t = state.theme;
    const favs = [...state.saved].map((id) => BY_ID[id]).filter(Boolean);
    const favHtml = favs.length ? favs.map((p) => `<div class="fav-row">
        <img src="${esc(photosOf(p)[0].url)}" alt=""/>
        <div><b>${esc(p.nome)}</b><small>${esc(p.quando || CATS[p.cat].label)} · ${esc(p.quartiere)}</small></div>
        <button data-fav="${esc(p.id)}" title="Togli">×</button></div>`).join('')
      : '<p>Premi ♥ sulle card per salvare i posti, poi manda il link al gruppo: chi lo apre vede le tue scelte.</p>';
    const tips = (DRITTE || []).map((d) => `<div class="info-card"><h3><span class="tip-ico">${esc(d.icona || '💡')}</span>${esc(d.titolo)}</h3><p>${esc(d.testo)}</p></div>`).join('');
    const genreLegend = GENRE_ORDER.map((g) => `<span class="lg-item"><i style="background:${GENRES[g].color}"></i>${esc(GENRES[g].label)}</span>`).join('');

    $('viewInfo').innerHTML = `<div class="info-wrap">
      <div class="info-card">
        <h3>♥ I miei scelti (${favs.length})</h3>
        ${favHtml}
        <div class="btn-row">
          <button class="cl-btn" data-share>Invia link al gruppo</button>
          ${favs.length ? '<button class="cl-btn" data-clear style="background:var(--surface-2);color:var(--ink)">Svuota</button>' : ''}
        </div>
      </div>
      <div class="info-card">
        <h3>Generi musicali</h3>
        <p>Ogni serata ha colore, icona e copertina del suo genere. Filtra per genere in Esplora → Notte &amp; Club.</p>
        <div class="genre-legend-info">${genreLegend}</div>
      </div>
      <div class="info-card">
        <h3>Stile grafico</h3>
        <div class="theme-grid">
          <button class="theme-btn ${t === 'night' ? 'active' : ''}" data-theme-set="night"><span class="swatches"><i style="background:#090C12"></i><i style="background:#38BDF8"></i></span>Notte</button>
          <button class="theme-btn ${t === 'editorial' ? 'active' : ''}" data-theme-set="editorial"><span class="swatches"><i style="background:#EEF1F6"></i><i style="background:#0F172A"></i></span>Chiaro</button>
          <button class="theme-btn ${t === 'xmas' ? 'active' : ''}" data-theme-set="xmas"><span class="swatches"><i style="background:#191210"></i><i style="background:#F59E0B"></i></span>Natale</button>
        </div>
      </div>
      ${tips}
      <div class="info-card"><h3>Aggiungi contenuti</h3><p>Nuovo evento, luogo, foto o GIF da inserire nel sito.</p><a class="cl-btn" href="aggiungi.html">＋ Aggiungi</a></div>
    </div>`;
  }

  function setTheme(t) {
    state.theme = t; document.body.dataset.theme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#090C12';
    renderInfo();
  }

  // ---------- navigazione ----------
  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    $('dayHeader').classList.toggle('hidden', tab !== 'Quando');
    ['Esplora', 'Quando', 'Mappa', 'Info'].forEach((t) => $('view' + t).classList.toggle('hidden', t !== tab));
    if (tab === 'Esplora') renderEsplora();
    if (tab === 'Quando') { renderDays(); renderQuando(); }
    if (tab === 'Mappa') setTimeout(renderMappa, 30);
    if (tab === 'Info') renderInfo();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function bind() {
    document.querySelectorAll('.dock-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.body.addEventListener('click', (e) => {
      const el = e.target.closest('[data-fav],[data-slide],[data-step],[data-toggle-box],[data-sec],[data-filter],[data-genre],[data-day],[data-itin],[data-mapf],[data-theme-set],[data-share],[data-clear]');
      if (!el) return;
      const d = el.dataset;
      if (d.fav !== undefined) return toggleFav(d.fav);
      if (d.slide !== undefined) return slideTo(d.slide, d.id, +d.i);
      if (d.step !== undefined) return slideTo(d.step, d.id, (state.photoIdx[d.step] || 0) + +d.d);
      if (d.toggleBox !== undefined) return el.parentElement.classList.toggle('open');
      if (d.sec) { state.expanded[d.sec] = !state.expanded[d.sec]; return renderEsplora(); }
      if (d.filter) { state.filter = d.filter; return renderEsplora(); }
      if (d.genre) { state.genre = d.genre; return renderEsplora(); }
      if (d.day) { state.day = +d.day; renderDays(); return renderQuando(); }
      if (d.itin) { state.itin = d.itin; return renderQuando(); }
      if (d.mapf) { state.mapFilter = d.mapf; state.selectedMapId = null; return renderMappa(); }
      if (d.themeSet) return setTheme(d.themeSet);
      if (d.share !== undefined) return share();
      if (d.clear !== undefined) { if (confirm('Svuotare la lista degli scelti?')) { state.saved.clear(); persist(); renderInfo(); } }
    });
    document.body.addEventListener('input', (e) => {
      if (e.target.id !== 'searchInput') return;
      state.search = e.target.value;
      const pos = e.target.selectionStart;
      renderEsplora();
      const inp = $('searchInput'); if (!inp) return; inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {}
    });
  }

  function applyData(data) {
    if (Array.isArray(data)) LUOGHI = data;
    else if (data && typeof data === 'object') {
      if (Array.isArray(data.luoghi)) LUOGHI = data.luoghi;
      if (data.itinerari && typeof data.itinerari === 'object') ITINERARI = data.itinerari;
      if (Array.isArray(data.dritte)) DRITTE = data.dritte;
    }
  }

  async function bootstrap() {
    try { const r = await fetch('places.json', { cache: 'no-store' }); if (r.ok) applyData(await r.json()); } catch (_) {}
    BY_ID = Object.fromEntries(LUOGHI.map((p) => [p.id, p]));
    try { const t = localStorage.getItem(THEME_KEY); if (t) { state.theme = t; document.body.dataset.theme = t; } } catch (_) {}
    // giorno di default: oggi se nel range 22–26, altrimenti il primo giorno con eventi
    const today = new Date(); const td = today.getMonth() === 11 ? today.getDate() : 0;
    const evDays = LUOGHI.filter((p) => p.cat === 'event').map(dayOf).filter(Boolean).sort((a, b) => a - b);
    state.day = td >= 22 && td <= 26 ? td : (evDays[0] || 23);
    loadSaved(); persist(); bind(); renderEsplora();
    if (location.hash.includes('scelti=') && state.saved.size) switchTab('Info');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap); else bootstrap();
})();
