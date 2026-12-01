(() => {
  'use strict';
  const C = window.MOVIEWIND_CONFIG;
  const $ = s => document.querySelector(s);
  const TITLES = { popular: 'Popular movies', trending: 'Trending today', top_rated: 'Top rated movies', upcoming: 'Upcoming movies', watchlist: 'My watchlist' };
  const ENDPOINT = { popular: '/movie/popular', trending: '/trending/movie/day', top_rated: '/movie/top_rated', upcoming: '/movie/upcoming' };
  const DEMO = ['Midnight Harbor', 'The Last Lantern', 'Orbit Nine', 'Paper Kingdoms', 'Iron Meridian', 'Silent Rivers', 'Neon Parade', 'Glass Horizon', 'Echoes of Atlas', 'The Quiet Engine', 'Salt & Static', 'Winter Cartographer']
    .map((title, i) => ({ id: -(i + 1), title, release_date: `20${15 + i}-0${(i % 9) + 1}-12`, vote_average: 6 + (i % 4) * .9, overview: 'Demo entry shown because the movie service could not be reached. Check your connection or API key in js/config.js.', poster_path: null, backdrop_path: null }));

  const state = { view: 'popular', query: '', page: 1, total: 1, items: [], token: 0, demo: false };
  const grid = $('#grid'), panel = $('#panel'), body = $('#panelBody'), moreBtn = $('#moreBtn');
  let lastFocus, toastTimer;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (path, size) => path ? `${C.IMAGE_URL}${size}${path}` : '';
  const ph = t => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#27304a"/><stop offset="1" stop-color="#0f1115"/></linearGradient></defs><rect width="200" height="300" fill="url(#g)"/><text x="100" y="150" fill="#9ca3af" font-family="sans-serif" font-size="15" text-anchor="middle">${esc(t).slice(0, 22)}</text></svg>`);
  const year = d => (d || '').slice(0, 4) || 'N/A';

  const store = {
    get() { try { return JSON.parse(localStorage.getItem('moviewind:list')) || []; } catch { return []; } },
    set(v) { try { localStorage.setItem('moviewind:list', JSON.stringify(v)); } catch { /* storage unavailable */ } }
  };
  const inList = id => store.get().some(m => m.id === id);
  function countBadge() { const n = store.get().length, b = $('#wlCount'); b.hidden = !n; b.textContent = n; }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2500); }

  async function api(path, params = {}) {
    const url = new URL(C.BASE_URL + path);
    url.search = new URLSearchParams({ api_key: C.TMDB_API_KEY, language: C.LANGUAGE, ...params });
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 10000);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  function render(fresh) {
    grid.setAttribute('aria-busy', 'false');
    if (!state.items.length) {
      grid.innerHTML = `<p class="state">${state.view === 'watchlist' && !state.query ? 'Your watchlist is empty. Open a movie and choose Add to list.' : 'No movies found.'}</p>`;
      moreBtn.hidden = true; return;
    }
    const frag = document.createDocumentFragment();
    fresh.forEach(m => {
      const b = document.createElement('button');
      b.className = 'card'; b.type = 'button'; b.setAttribute('aria-label', `${m.title}, details`);
      b.innerHTML = `<div class="poster"><img loading="lazy" alt="" src="${esc(img(m.poster_path, 'w342') || ph(m.title))}"></div>
        <div class="info"><h2>${esc(m.title)}</h2><div class="meta"><span>${esc(year(m.release_date))}</span><span>&#9733; ${Number(m.vote_average || 0).toFixed(1)}</span></div></div>`;
      b.querySelector('img').addEventListener('error', e => { e.target.src = ph(m.title); }, { once: true });
      b.addEventListener('click', () => open(m));
      frag.appendChild(b);
    });
    if (state.page === 1) grid.innerHTML = '';
    grid.appendChild(frag);
    moreBtn.hidden = state.demo || state.view === 'watchlist' || state.page >= state.total;
  }

  async function load() {
    const token = ++state.token, banner = $('#banner'), more = state.page > 1;
    if (!more) { grid.setAttribute('aria-busy', 'true'); grid.innerHTML = '<div class="state"><div class="spin"></div>Loading movies...</div>'; moreBtn.hidden = true; state.items = []; }
    $('#heading').textContent = state.query ? `Results for "${state.query}"` : TITLES[state.view];
    if (state.view === 'watchlist') {
      const q = state.query.toLowerCase();
      state.items = store.get().filter(m => m.title.toLowerCase().includes(q)); state.demo = false; banner.hidden = true; return render(state.items);
    }
    try {
      const data = state.query ? await api('/search/movie', { query: state.query, page: state.page }) : await api(ENDPOINT[state.view], { page: state.page });
      if (token !== state.token) return;
      state.total = Math.min(data.total_pages || 1, 500); state.demo = false; banner.hidden = true;
      const fresh = data.results || [];
      state.items = state.items.concat(fresh); render(fresh);
    } catch (err) {
      if (token !== state.token) return;
      console.warn('Movie service unavailable:', err.message);
      if (more) { state.page--; return toast('Could not load more. Try again.'); }
      state.demo = true; state.items = DEMO; banner.hidden = false;
      banner.textContent = 'Could not reach the movie service, so demo data is shown. Check your connection or API key in js/config.js.';
      render(DEMO);
    }
  }
  const reload = () => { state.page = 1; load(); };

  async function open(movie) {
    lastFocus = document.activeElement;
    let d = {};
    if (movie.id > 0 && !state.demo) { try { d = await api('/movie/' + movie.id, { append_to_response: 'videos' }); } catch { toast('Some details could not be loaded.'); } }
    const m = { ...movie, ...d }, vids = d.videos?.results || [];
    const trailer = vids.find(v => v.site === 'YouTube' && v.type === 'Trailer') || vids.find(v => v.site === 'YouTube');
    const bg = img(m.backdrop_path, 'w1280');
    body.innerHTML = `<div class="backdrop" ${bg ? `style="background-image:url('${esc(bg)}')"` : ''}></div>
      <article class="detail"><div class="poster"><img alt="Poster of ${esc(m.title)}" src="${esc(img(m.poster_path, 'w500') || ph(m.title))}"></div>
      <div><h2>${esc(m.title)}</h2>
      <div class="facts"><span>&#9733; ${Number(m.vote_average || 0).toFixed(1)}/10</span>${m.runtime ? `<span>${m.runtime} min</span>` : ''}<span>${esc(m.release_date || 'Release date unknown')}</span></div>
      <div class="chips">${(m.genres || []).map(g => `<span>${esc(g.name)}</span>`).join('')}</div>
      <p class="desc">${esc(m.overview || 'No description available.')}</p>
      <div class="actions">${trailer ? `<a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}">Watch trailer</a>` : '<button class="btn ghost" disabled>No trailer available</button>'}
      <button class="btn ghost" id="wlBtn"></button></div></div></article>`;
    const poster = body.querySelector('.poster img'); poster.addEventListener('error', () => { poster.src = ph(m.title); }, { once: true });
    const wl = $('#wlBtn');
    const label = () => { wl.textContent = inList(m.id) ? 'Remove from list' : 'Add to list'; wl.classList.toggle('danger', inList(m.id)); };
    label();
    wl.addEventListener('click', () => {
      const list = store.get();
      if (inList(m.id)) { store.set(list.filter(x => x.id !== m.id)); toast('Removed from watchlist'); }
      else { store.set([...list, { id: m.id, title: m.title, release_date: m.release_date, vote_average: m.vote_average, overview: m.overview, poster_path: m.poster_path, backdrop_path: m.backdrop_path }]); toast('Added to watchlist'); }
      label(); countBadge(); if (state.view === 'watchlist') reload();
    });
    panel.hidden = false; document.body.style.overflow = 'hidden'; $('#closeBtn').focus();
  }
  function close() { if (panel.hidden) return; panel.hidden = true; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(x => x.classList.toggle('is-active', x === b));
    state.view = b.dataset.view; state.query = ''; $('#q').value = ''; reload();
  }));
  let st; $('#q').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => { state.query = e.target.value.trim(); reload(); }, 450); });
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); clearTimeout(st); state.query = $('#q').value.trim(); reload(); });
  moreBtn.addEventListener('click', () => { state.page++; load(); });
  $('#closeBtn').addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab' && !panel.hidden) {
      const f = [...panel.querySelectorAll('a[href],button:not([disabled])')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  countBadge(); load();
})();
