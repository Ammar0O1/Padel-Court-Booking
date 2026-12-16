/* Padel Court Booking — plain JS prototype of Figma "03 Final".
   No backend: all data lives in memory, so a page reload starts a fresh test session.
   Add ?demo=task2 to the URL to start with one booking (Court 1, Sat 5 Dec, 5:00 PM) for testing Task 2 on its own. */

(() => {
  // ---------- Data ----------
  const DAYS = [
    { d: 4, dow: 'Fri', long: 'Friday' },
    { d: 5, dow: 'Sat', long: 'Saturday' },
    { d: 6, dow: 'Sun', long: 'Sunday' },
    { d: 7, dow: 'Mon', long: 'Monday' },
    { d: 8, dow: 'Tue', long: 'Tuesday' },
  ];
  const FILTERS = {
    morning: { label: 'Morning', hours: [6, 7, 8, 9, 10, 11] },
    afternoon: { label: 'Afternoon', hours: [12, 13, 14, 15] },
    evening: { label: 'Evening', hours: [16, 17, 18, 19, 20, 21] },
  };
  const COURTS = [
    { id: 1, name: 'Court 1', type: 'Indoor', price: 20 },
    { id: 2, name: 'Court 2', type: 'Outdoor', price: 18 },
    { id: 3, name: 'Court 3', type: 'Indoor', price: 20 },
    { id: 4, name: 'Court 4', type: 'Outdoor', price: 18 },
  ];
  // Taken slots on Sat 5 evening, as drawn in Figma (5, 3, 6 and 2 slots free).
  const FIGMA_TAKEN = { 1: [18], 2: [16, 19, 21], 3: [], 4: [16, 17, 19, 20] };

  const state = {
    screen: 'intro',
    day: 5,
    filter: 'evening',
    courtId: null,
    hour: null,
    players: 4,
    phone: '',
    remind: true,
    phoneError: false,
    bookings: [],
    cancelId: null,
    lastCancelled: null,
    lastBooking: null,
    nextId: 1,
  };

  if (new URLSearchParams(location.search).get('demo') === 'task2') {
    state.bookings.push({ id: state.nextId++, courtId: 1, day: 5, hour: 17, players: 4, phone: '07501234567' });
  }

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const court = (id) => COURTS.find((c) => c.id === id);
  const dayOf = (d) => DAYS.find((x) => x.d === d);
  const fmtHour = (h) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'AM' : 'PM'}`;
  const fmtRange = (h) => `${fmtHour(h)} – ${fmtHour(h + 1)}`;
  const courtTitle = (c) => `${c.name} · ${c.type}`;
  const digits = (s) => s.replace(/\D/g, '');
  const fmtPhone = (s) => { const n = digits(s); return n.length === 11 ? `${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7)}` : s; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function isTaken(courtId, day, hour) {
    if (state.bookings.some((b) => b.courtId === courtId && b.day === day && b.hour === hour)) return true;
    if (day === 5 && hour >= 16) return FIGMA_TAKEN[courtId].includes(hour);
    return (courtId * 7 + day * 13 + hour * 5) % 5 === 0;
  }
  const freeSlots = (courtId) => FILTERS[state.filter].hours.filter((h) => !isTaken(courtId, state.day, h)).length;

  // ---------- Icons ----------
  const icon = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    calendar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h1M11.5 14h1M15.5 14h1M7.5 17.5h1M11.5 17.5h1"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    tag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h3.5l2 5-2.5 1.5a11 11 0 0 0 6.5 6.5L16 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
    alert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3ZM12 10v4M12 17.5v.01"/></svg>',
    x: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#D92D20" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    tick: '<svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#067647"/><path d="M17 29l7.5 7.5L39.5 21" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    courts: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M12 5v14M3 12h18M8 5v14M16 5v14"/></svg>',
    bookings: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>',
    spinner: '<svg class="spinner" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="#EAF1FF" stroke-width="3"/><path d="M16 3a13 13 0 0 1 13 13" fill="none" stroke="#1D5BD6" stroke-width="3" stroke-linecap="round"/></svg>',
  };

  // Court illustration: blue tile, white court lines, yellow ball.
  function courtArt(size, { muted = false, tile = true } = {}) {
    const bg = muted ? '#667085' : '#1D5BD6';
    return `<svg class="court-art" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      ${tile ? `<rect width="100" height="100" rx="${size > 100 ? 14 : 18}" fill="${bg}"/>` : ''}
      <g fill="none" stroke="#fff" stroke-width="${size > 100 ? 1.3 : 3}">
        <rect x="18" y="8" width="64" height="84" rx="3"/>
        <path d="M18 27h64M18 50h64M18 73h64M50 8v19M50 73v19"/>
      </g>
      <circle cx="67" cy="${size > 100 ? 35 : 37}" r="${size > 100 ? 3.5 : 5}" fill="#F5C518"/>
    </svg>`;
  }
  const logo = `<span style="display:flex;align-items:center;gap:12px">
      <span style="width:36px;height:36px;border-radius:8px;background:#1D5BD6;display:grid;place-items:center">${courtArt(30, { tile: false })}</span>
      <span style="font-size:20px;line-height:28px;font-weight:700">Padel Court Booking</span></span>`;

  // ---------- Shared pieces ----------
  const header = (title, backAction) => backAction
    ? `<header class="top-bar"><button class="back-btn" data-action="${backAction}" aria-label="Back">${icon.back}</button><h1 class="t-heading" tabindex="-1">${esc(title)}</h1></header>`
    : `<header class="top-bar"><h1 class="t-title" tabindex="-1">${esc(title)}</h1></header>`;

  const navBar = (active) => `<nav class="nav-bar" aria-label="Main">
      <button class="nav-item" data-action="tab-courts" ${active === 'courts' ? 'aria-current="page"' : ''}>${icon.courts}Courts</button>
      <button class="nav-item" data-action="tab-bookings" ${active === 'bookings' ? 'aria-current="page"' : ''}>${icon.bookings}My Bookings</button>
    </nav>`;

  const dateStrip = (label) => `<div class="date-strip" role="group" aria-label="${label}">
      ${DAYS.map((x) => `<button class="date-chip" data-action="day" data-day="${x.d}" aria-pressed="${state.day === x.d}" aria-label="${x.long} ${x.d} December">
        <span class="dow">${x.dow}</span><span class="dom">${x.d}</span></button>`).join('')}
    </div>`;

  // ---------- Screens ----------
  const screens = {
    intro: () => `
      <header class="top-bar brand">${logo}</header>
      <div class="content" style="padding-top:0">
        <div class="intro-art">${courtArt(272)}</div>
        <h1 class="t-title" tabindex="-1" style="margin-top:16px">Find a court. Book it. Play.</h1>
        <p class="t-body muted" style="margin-top:16px">See which padel courts are free and book your time in a few taps.</p>
      </div>
      <div class="bottom-bar tall">
        <button class="btn btn-primary" data-action="go-courts">Get started</button>
        <button class="btn btn-text" data-action="tab-bookings">View my bookings</button>
      </div>`,

    courts: () => `
      ${header('Courts')}
      <div class="content" style="padding-top:8px">
        ${dateStrip('Choose a day')}
        <div class="filter-row" role="group" aria-label="Time of day">
          ${Object.entries(FILTERS).map(([k, f]) => `<button class="chip" data-action="filter" data-filter="${k}" aria-pressed="${state.filter === k}">${f.label}</button>`).join('')}
        </div>
        <div class="court-list" role="radiogroup" aria-label="Courts">
          ${COURTS.map((c) => {
            const free = freeSlots(c.id);
            const sel = state.courtId === c.id;
            return `<button class="court-card ${free ? '' : 'full'}" role="radio" aria-checked="${sel}" data-action="court" data-court="${c.id}" ${free ? '' : 'disabled'}>
              ${courtArt(60)}
              <span class="info">
                <span class="t-sub">${courtTitle(c)}</span>
                <span class="t-small muted">$${c.price} / hour</span>
                <span class="tag ${free ? 'success' : 'neutral'}" style="margin-top:4px">${free ? `${free} slot${free === 1 ? '' : 's'} free` : 'Fully booked'}</span>
              </span>
              <span class="radio">${sel ? icon.check : ''}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
      <div class="bottom-bar">
        <button class="btn btn-primary" data-action="continue" ${state.courtId ? '' : 'disabled'}>Continue</button>
      </div>
      ${navBar('courts')}`,

    details: () => {
      const c = court(state.courtId);
      const hours = FILTERS[state.filter].hours;
      return `
      ${header(courtTitle(c), 'back-courts')}
      <div class="content">
        <div class="hero">${courtArt(200, { tile: false })}</div>
        <div class="tags">
          <span class="tag info">${c.type}</span><span class="tag info">4 players</span><span class="tag info">Lighting</span>
        </div>
        <h2 class="t-heading section-title">Select a date</h2>
        ${dateStrip('Select a date')}
        <h2 class="t-heading section-title">Select a time</h2>
        <p class="t-small muted time-legend"><span class="chip-note" aria-hidden="true">Booked</span>Grey times are already taken by other players.</p>
        <div class="time-grid" role="group" aria-label="Select a time">
          ${hours.map((h) => {
            const taken = isTaken(c.id, state.day, h);
            return `<button class="chip" data-action="hour" data-hour="${h}" aria-pressed="${state.hour === h}" ${taken ? 'disabled aria-label="' + fmtHour(h) + ', already booked"' : ''}>${fmtHour(h)}${taken ? '<span class="chip-note">Booked</span>' : ''}</button>`;
          }).join('')}
        </div>
      </div>
      <div class="bottom-bar row tall">
        <div class="total"><span class="t-small muted">Total</span><span class="amount">$${c.price}</span></div>
        <button class="btn btn-primary" data-action="book-now" ${state.hour != null ? '' : 'disabled'}>Book now</button>
      </div>`;
    },

    confirm: () => {
      const c = court(state.courtId);
      const day = dayOf(state.day);
      return `
      ${header('Check and book', 'back-details')}
      <div class="content" style="padding-top:16px">
        <section class="card" aria-label="Booking summary">
          <div class="summary-head">${courtArt(60)}<div><div class="t-sub">${courtTitle(c)}</div><div class="t-small muted">${c.type} · 4 players</div></div></div>
          <div class="fact-list">
            <div class="fact">${icon.calendar}<div><div class="t-small">Date</div><div class="t-body">${day.long}, ${day.d} December</div></div></div>
            <div class="fact">${icon.clock}<div><div class="t-small">Time</div><div class="t-body">${fmtRange(state.hour)}</div></div></div>
            <div class="fact">${icon.tag}<div><div class="t-small">Price</div><div class="t-body">$${c.price}</div></div></div>
          </div>
        </section>
        <h2 class="t-heading" style="margin-top:16px;margin-bottom:8px">How many players?</h2>
        <div class="filter-row" role="group" aria-label="How many players?" style="margin-top:0">
          ${[2, 4].map((n) => `<button class="chip small" data-action="players" data-players="${n}" aria-pressed="${state.players === n}">${n}</button>`).join('')}
        </div>
        <label class="field-label" for="phone">Phone number</label>
        <div class="input-wrap ${state.phoneError ? 'invalid' : ''}">
          ${icon.phone}
          <input id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0750 123 4567" value="${esc(state.phone)}"
            aria-invalid="${state.phoneError}" aria-describedby="${state.phoneError ? 'phone-error' : 'phone-hint'}">
        </div>
        ${state.phoneError ? `<p class="field-error" id="phone-error" role="alert">${icon.alert}Use 11 digits, like 0750 123 4567</p>` : '<p class="t-small muted field-hint" id="phone-hint">11 digits, like 0750 123 4567</p>'}
        <div class="switch-row">
          <span class="t-body" id="remind-label">Remind me 1 hour before</span>
          <button class="switch" role="switch" aria-checked="${state.remind}" aria-labelledby="remind-label" data-action="remind"></button>
        </div>
      </div>
      <div class="bottom-bar tall">
        <button class="btn btn-primary" data-action="confirm">Confirm booking</button>
      </div>`;
    },

    loading: () => `
      <div class="status-center" role="status">
        <div class="blob">${courtArt(154)}</div>
        <h1 class="t-heading" tabindex="-1" style="margin-top:24px">Booking your court…</h1>
        <p class="t-body muted" style="margin-top:12px">We're saving your time on ${court(state.courtId).name}. This takes a few seconds.</p>
        ${icon.spinner}
      </div>`,

    booked: () => {
      const b = state.lastBooking;
      const c = court(b.courtId);
      const day = dayOf(b.day);
      const conf = [
        ['#F5C518', 82, 28, 12, 15, 25], ['#1D5BD6', 266, 30, 10, 10, 45], ['#067647', 69, 100, 8, 8, 0],
        ['#F5C518', 281, 102, 11, 14, -25], ['#067647', 247, 126, 6, 6, 0], ['#1D5BD6', 111, 8, 6, 6, 0],
      ];
      return `
      <div class="content">
        <div class="celebrate" aria-hidden="true">
          <div class="success-circle">${icon.tick}</div>
          ${conf.map(([col, x, y, w, h, r]) => `<span class="confetti" style="background:${col};left:${x}px;top:${y}px;width:${w}px;height:${h}px;--rot:${r}deg"></span>`).join('')}
        </div>
        <h1 class="t-title center" tabindex="-1" style="margin-top:16px">You're booked!</h1>
        <p class="t-body muted center" style="margin-top:16px">We sent the details to ${esc(fmtPhone(b.phone))}.</p>
        <section class="card" style="margin-top:16px" aria-label="Booking details">
          <span class="tag success">Confirmed</span>
          <dl class="fact-list" style="gap:12px">
            <div class="kv t-body"><dt>Court</dt><dd>${courtTitle(c)}</dd></div>
            <div class="kv t-body"><dt>Date</dt><dd>${day.dow} ${day.d} Dec</dd></div>
            <div class="kv t-body"><dt>Time</dt><dd>${fmtRange(b.hour)}</dd></div>
            <div class="kv t-body"><dt>Price</dt><dd>$${c.price}</dd></div>
          </dl>
        </section>
      </div>
      <div class="bottom-bar tall">
        <button class="btn btn-primary" data-action="tab-bookings">View my bookings</button>
        <button class="btn btn-text" data-action="go-courts">Back to courts</button>
      </div>`;
    },

    bookings: () => {
      if (!state.bookings.length) {
        return `
        ${header('My bookings')}
        <div class="content status-center" style="padding-bottom:40px">
          <div class="blob" style="width:200px;height:200px">${courtArt(140, { muted: true })}</div>
          <h2 class="t-title" style="margin-top:16px">No bookings yet</h2>
          <p class="t-body muted" style="margin-top:16px">When you book a court, it shows up here.</p>
          <button class="btn btn-primary" data-action="go-courts" style="margin-top:16px">Book a court</button>
        </div>
        ${navBar('bookings')}`;
      }
      const list = [...state.bookings].sort((a, b) => a.day - b.day || a.hour - b.hour);
      return `
      ${header('My bookings')}
      <div class="content">
        <h2 class="t-label muted" style="margin-top:16px">Upcoming</h2>
        ${list.map((b) => {
          const c = court(b.courtId);
          const day = dayOf(b.day);
          return `<article class="card booking-card" aria-label="${courtTitle(c)}, ${day.long} ${day.d} December, ${fmtHour(b.hour)}">
            <div class="booking-top">
              <div class="date-badge" aria-hidden="true"><span class="m">${day.dow.toUpperCase()}</span><span class="d">${day.d}</span></div>
              <div class="info">
                <span class="t-sub">${courtTitle(c)}</span>
                <span class="t-small muted">${day.dow} ${day.d} Dec · ${fmtHour(b.hour)} · 1 hour · $${c.price}</span>
                <span class="tag success">Confirmed</span>
              </div>
            </div>
            <button class="btn btn-outline-danger" data-action="ask-cancel" data-id="${b.id}">Cancel booking</button>
          </article>`;
        }).join('')}
      </div>
      ${navBar('bookings')}`;
    },

    cancel: () => {
      const b = state.bookings.find((x) => x.id === state.cancelId);
      const c = court(b.courtId);
      const day = dayOf(b.day);
      return `
      ${header('Cancel booking', 'tab-bookings')}
      <div class="content" role="alertdialog" aria-labelledby="cancel-q" aria-describedby="cancel-d">
        <h2 class="t-title" id="cancel-q" style="margin-top:32px">Cancel this booking?</h2>
        <p class="t-body muted" id="cancel-d" style="margin-top:12px">${courtTitle(c)}, ${day.dow} ${day.d} Dec, ${fmtHour(b.hour)}</p>
      </div>
      <div class="bottom-bar tall">
        <button class="btn btn-danger" data-action="do-cancel">Yes, cancel</button>
        <button class="btn btn-text" data-action="tab-bookings">Keep booking</button>
      </div>`;
    },

    cancelled: () => `
      <div class="status-center">
        <div class="cancel-circle">${icon.x}</div>
        <h1 class="t-title" tabindex="-1" style="margin-top:20px">Booking cancelled</h1>
        <p class="t-body muted" style="margin-top:20px">That slot is free again for other players.</p>
      </div>
      <div class="bottom-bar tall">
        <button class="btn btn-primary" data-action="tab-bookings">Back to My bookings</button>
        <button class="btn btn-text" data-action="undo">Undo</button>
      </div>`,
  };

  // ---------- Rendering + transitions ----------
  const host = $('#screens');
  let current = null;

  function go(name, dir = 'right') {
    state.screen = name;
    const el = document.createElement('section');
    el.className = 'screen';
    el.dataset.screen = name;
    el.innerHTML = screens[name]();
    const prev = current;
    current = el;
    if (!prev) { host.appendChild(el); focusHeading(el); return; }
    const enter = { right: 'enter-right', left: 'enter-left', fade: 'enter-fade' }[dir];
    const leave = { right: 'leave-left', left: 'leave-right', fade: 'leave-fade' }[dir];
    el.classList.add(enter);
    if (dir === 'left') host.insertBefore(el, prev); else host.appendChild(el);
    el.getBoundingClientRect(); // commit start state
    requestAnimationFrame(() => {
      el.classList.remove(enter);
      prev.classList.add(leave);
      prev.setAttribute('aria-hidden', 'true');
      prev.inert = true;
    });
    setTimeout(() => prev.remove(), 380);
    focusHeading(el);
  }

  // Re-render the current screen in place (selection changes), keeping scroll.
  function refresh(focusSel) {
    const scroll = $('.content', current)?.scrollTop || 0;
    current.innerHTML = screens[state.screen]();
    const content = $('.content', current);
    if (content) content.scrollTop = scroll;
    if (focusSel) $(focusSel, current)?.focus();
  }

  function focusHeading(el) {
    setTimeout(() => { const h = $('h1', el); if (h) h.focus({ preventScroll: true }); }, 360);
  }

  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    $('#app').appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  // ---------- Actions ----------
  const resetSelection = () => { state.courtId = null; state.hour = null; state.phoneError = false; };

  const actions = {
    'go-courts': () => { resetSelection(); go('courts', state.screen === 'intro' ? 'right' : 'fade'); },
    'tab-courts': () => { if (state.screen !== 'courts') go('courts', 'fade'); },
    'tab-bookings': () => {
      const dir = state.screen === 'cancel' || state.screen === 'cancelled' ? 'left' : (state.screen === 'courts' ? 'fade' : 'right');
      if (state.screen !== 'bookings') go('bookings', dir);
    },
    day: (btn) => {
      state.day = +btn.dataset.day;
      if (state.hour != null && state.courtId && isTaken(state.courtId, state.day, state.hour)) state.hour = null;
      if (state.screen === 'courts' && state.courtId && !freeSlots(state.courtId)) state.courtId = null;
      refresh(`[data-day="${state.day}"]`);
    },
    filter: (btn) => {
      state.filter = btn.dataset.filter;
      if (!FILTERS[state.filter].hours.includes(state.hour)) state.hour = null;
      if (state.screen === 'courts' && state.courtId && !freeSlots(state.courtId)) state.courtId = null;
      refresh(`[data-filter="${state.filter}"]`);
    },
    court: (btn) => { state.courtId = +btn.dataset.court; refresh(`[data-court="${state.courtId}"]`); },
    continue: () => { if (state.courtId) { state.hour = null; go('details'); } },
    'back-courts': () => go('courts', 'left'),
    hour: (btn) => { state.hour = +btn.dataset.hour; refresh(`[data-hour="${state.hour}"]`); },
    'book-now': () => { if (state.hour != null) { state.phoneError = false; go('confirm'); } },
    'back-details': () => { readPhone(); go('details', 'left'); },
    players: (btn) => { readPhone(); state.players = +btn.dataset.players; refresh(`[data-players="${state.players}"]`); },
    remind: () => { readPhone(); state.remind = !state.remind; refresh('[data-action="remind"]'); },
    confirm: () => {
      readPhone();
      if (digits(state.phone).length !== 11) {
        state.phoneError = true;
        refresh('#phone');
        const input = $('#phone', current);
        input.setSelectionRange(input.value.length, input.value.length);
        return;
      }
      state.phoneError = false;
      const booking = { id: state.nextId++, courtId: state.courtId, day: state.day, hour: state.hour, players: state.players, phone: state.phone };
      go('loading', 'fade');
      setTimeout(() => {
        state.bookings.push(booking);
        state.lastBooking = booking;
        go('booked', 'fade');
      }, 2000);
    },
    'ask-cancel': (btn) => { state.cancelId = +btn.dataset.id; go('cancel'); },
    'do-cancel': () => {
      const i = state.bookings.findIndex((b) => b.id === state.cancelId);
      state.lastCancelled = state.bookings.splice(i, 1)[0];
      go('cancelled', 'fade');
    },
    undo: () => {
      if (state.lastCancelled) state.bookings.push(state.lastCancelled);
      state.lastCancelled = null;
      go('bookings', 'left');
      toast('Booking restored');
    },
  };

  function readPhone() { const input = $('#phone', current); if (input) state.phone = input.value; }

  host.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled || !current.contains(btn)) return;
    actions[btn.dataset.action]?.(btn);
  });

  // Clear the phone error as soon as the user fixes it; Enter submits.
  host.addEventListener('input', (e) => {
    if (e.target.id !== 'phone') return;
    state.phone = e.target.value;
    if (state.phoneError && digits(state.phone).length === 11) {
      state.phoneError = false;
      const pos = e.target.selectionStart;
      refresh('#phone');
      $('#phone', current).setSelectionRange(pos, pos);
    }
  });
  host.addEventListener('keydown', (e) => {
    if (e.target.id === 'phone' && e.key === 'Enter') actions.confirm();
  });

  // Fit the 390x844 frame into short desktop windows.
  function fit() {
    const framed = window.innerWidth > 500;
    const s = framed ? Math.min(1, (window.innerHeight - 48) / 864, (window.innerWidth - 48) / 410) : 1;
    document.documentElement.style.setProperty('--fit', s);
  }
  window.addEventListener('resize', fit);
  fit();

  go('intro');
})();
