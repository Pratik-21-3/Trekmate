/* TrekMate – front-end prototype. Data is saved in the browser (localStorage). */
const KEY = 'trekmate_db';
const $ = (s) => document.querySelector(s);
const esc = (t = '') => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = (t) => String(t || '').split(',').map((x) => x.trim()).filter(Boolean);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + Number(n)); return x.toISOString().slice(0, 10); };
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- data ---------- */
const seedGuide = (id, name, location, exp, price, langs, routes, specs, bio) => ({
  id, role: 'guide', name, email: id + '@demo.com', password: 'demo1234', location, phone: '+977 98XXXXXXXX',
  licence: 'NTB-' + exp + '00' + id.length, licenceStatus: 'Verified', experience: exp, price, languages: langs,
  routes, specialities: specs, bio, photo: '', availFrom: today(), availTo: addDays(today(), 365),
});
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) return d; } catch (e) { /* ignore */ }
  return {
    users: [
      seedGuide('pasang', 'Pasang Sherpa', 'Namche Bazaar', 12, 45, ['English', 'Nepali', 'Sherpa'], ['Everest Base Camp', 'Gokyo Lakes'], ['High altitude', 'Photography'], 'Born in the Khumbu, I have guided Everest region treks for over a decade.'),
      seedGuide('maya', 'Maya Gurung', 'Pokhara', 8, 35, ['English', 'Nepali', 'Hindi'], ['Annapurna Circuit', 'Poon Hill'], ['Family treks', 'Women trekkers'], 'I lead small, relaxed groups through the Annapurna region.'),
      seedGuide('bikash', 'Bikash Tamang', 'Syabrubesi', 5, 30, ['English', 'Nepali', 'Tamang'], ['Langtang Valley', 'Gosainkunda'], ['Culture', 'Budget treks'], 'Langtang local, happy to share village life and mountain views.'),
    ],
    bookings: [], notifs: [], favs: {}, session: null,
  };
}
let db = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const me = () => db.users.find((u) => u.id === db.session);
const userById = (id) => db.users.find((u) => u.id === id);
const guides = () => db.users.filter((u) => u.role === 'guide');
function notify(userId, text) { db.notifs.unshift({ id: uid(), userId, text, read: false, time: new Date().toLocaleString() }); }

/* Confirmed bookings whose trek has finished become Completed */
function sweep() {
  db.bookings.forEach((b) => {
    if (b.status === 'Confirmed' && addDays(b.start, b.days) < today()) {
      b.status = 'Completed';
      notify(b.tId, `Your trek with ${userById(b.gId).name} is now completed.`);
      notify(b.gId, `Your trek with ${userById(b.tId).name} is now completed.`);
    }
  });
  save();
}

/* ---------- UI helpers ---------- */
let state = { tab: 'guides', filters: { route: '', lang: '', spec: '', price: '', exp: '' } };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600); }
const initial = (n) => esc(n.trim()[0] || '?').toUpperCase();
const avatar = (g, big) => g.photo ? `<img class="avatar ${big ? 'big' : ''}" src="${esc(g.photo)}" alt="${esc(g.name)}">` : `<div class="avatar ${big ? 'big' : ''}">${initial(g.name)}</div>`;
const tags = (arr, c = '') => `<div class="tags">${arr.map((x) => `<span class="tag ${c}">${esc(x)}</span>`).join('')}</div>`;
const empty = (msg) => `<div class="empty">${msg}</div>`;
const unread = (u) => db.notifs.filter((n) => n.userId === u.id && !n.read).length;

function setBadge(id, n) { const b = $(id); b.textContent = n; b.hidden = !n; }
function fillForm(form, data) {
  [...form.elements].forEach((el) => {
    if (!el.name || el.name === 'password') return;
    const v = data[el.name];
    el.value = Array.isArray(v) ? v.join(', ') : (v ?? '');
  });
}

/* ---------- render: shows/hides the sections that already exist in index.html ---------- */
function render() {
  const u = me();
  if (u) sweep();
  $('#navGuest').hidden = !!u;
  $('#navUser').hidden = !u;
  $('#homeView').hidden = !!u;
  $('#trekkerView').hidden = !(u && u.role === 'trekker');
  $('#guideView').hidden = !(u && u.role === 'guide');
  if (!u) return;

  $('#navWho').textContent = `${u.name} (${u.role})`;
  const isT = u.role === 'trekker', p = isT ? 't' : 'g', view = isT ? '#trekkerView' : '#guideView';
  if (isT && state.tab === 'requests') state.tab = 'guides';
  if (!isT && (state.tab === 'guides' || state.tab === 'favs')) state.tab = 'requests';
  $(isT ? '#tName' : '#gName').textContent = u.name.split(' ')[0];

  document.querySelectorAll(view + ' .tab').forEach((b) => b.classList.toggle('active', b.dataset.id === state.tab));
  document.querySelectorAll(view + ' .tab-panel').forEach((s) => { s.hidden = s.id !== `${p}-${state.tab}`; });

  if (isT) {
    if (state.tab === 'guides') renderGuides(u);
    if (state.tab === 'favs') renderFavs(u);
    if (state.tab === 'activity') $('#tActivityList').innerHTML = activityHtml(u);
    if (state.tab === 'notifs') $('#tNotifList').innerHTML = notifsHtml(u);
    if (state.tab === 'profile') fillForm($('#trekkerForm'), u);
  } else {
    if (state.tab === 'requests') renderRequests(u);
    if (state.tab === 'activity') $('#gActivityList').innerHTML = activityHtml(u);
    if (state.tab === 'notifs') $('#gNotifList').innerHTML = notifsHtml(u);
    if (state.tab === 'profile') {
      fillForm($('#guideForm'), u);
      $('#licNote').textContent = u.licenceStatus === 'Verified' ? 'Your licence is verified.' : 'Add your licence number. It shows as “pending review” until the TrekMate team verifies it.';
    }
  }
  // badges are set after notifications are marked as read
  setBadge('#bT-activity', db.bookings.filter((b) => b.tId === u.id && b.status === 'Accepted').length);
  setBadge('#bG-requests', db.bookings.filter((b) => b.gId === u.id && b.status === 'Pending').length);
  setBadge('#bT-notifs', isT ? unread(u) : 0);
  setBadge('#bG-notifs', isT ? 0 : unread(u));
}

/* ----- trekker: guides ----- */
function fillSelect(sel, values, current) {
  const first = sel.options[0].outerHTML;
  sel.innerHTML = first + values.map((v) => `<option ${v === current ? 'selected' : ''}>${esc(v)}</option>`).join('');
}
function renderGuides(u) {
  const all = guides();
  fillSelect($('#f-route'), [...new Set(all.flatMap((g) => g.routes || []))].sort(), state.filters.route);
  fillSelect($('#f-lang'), [...new Set(all.flatMap((g) => g.languages))].sort(), state.filters.lang);
  fillSelect($('#f-spec'), [...new Set(all.flatMap((g) => g.specialities))].sort(), state.filters.spec);
  $('#results').innerHTML = resultsHtml(u);
}
function resultsHtml(u) {
  const f = state.filters;
  const res = guides().filter((g) =>
    (!f.route || (g.routes || []).includes(f.route)) &&
    (!f.lang || g.languages.includes(f.lang)) && (!f.spec || g.specialities.includes(f.spec)) &&
    (!f.price || g.price <= Number(f.price)) && (!f.exp || g.experience >= Number(f.exp)));
  return res.length ? `<div class="grid">${res.map((g) => guideCard(g, u)).join('')}</div>` : empty('No guides match your filters. Try removing a filter.');
}
function guideCard(g, u) {
  const fav = (db.favs[u.id] || []).includes(g.id);
  return `<article class="card">
    <div class="guide-top">${avatar(g)}<div><h3>${esc(g.name)}</h3><div class="meta">${esc(g.location)}</div></div>
      <button class="fav ${fav ? 'on' : ''}" data-act="fav" data-id="${g.id}" aria-label="${fav ? 'Remove from' : 'Add to'} favourites">♥</button></div>
    <div class="meta">${g.experience} years · <span class="price">$${g.price}/day</span> · ${g.licenceStatus === 'Verified' ? 'Licence verified' : 'Licence pending review'}</div>
    ${tags(g.languages)}${tags(g.routes, 'green')}
    <div class="row"><button class="btn small ghost" data-act="view" data-id="${g.id}">View profile</button><button class="btn small green" data-act="book" data-id="${g.id}">Request booking</button></div>
  </article>`;
}
function renderFavs(u) {
  const ids = db.favs[u.id] || [];
  const gs = guides().filter((g) => ids.includes(g.id));
  $('#favList').innerHTML = gs.length ? `<div class="grid">${gs.map((g) => guideCard(g, u)).join('')}</div>` : empty('No favourites yet. Tap the heart on a guide to save them here.');
}
function viewGuide(id) {
  const g = userById(id);
  $('#viewBody').innerHTML = `<div class="guide-top">${avatar(g, true)}<div><h2 style="margin:0">${esc(g.name)}</h2><div class="meta">${esc(g.location)} · ${esc(g.phone)}</div></div></div>
    <p style="margin:.8rem 0">${esc(g.bio || 'No introduction added yet.')}</p>
    <p><b>Experience:</b> ${g.experience} years · <b>Price:</b> $${g.price}/day</p>
    <p><b>Licence:</b> ${esc(g.licence || '—')} (${g.licenceStatus})</p>
    <p><b>Available:</b> ${g.availFrom ? `${g.availFrom} to ${g.availTo}` : 'Not set'}</p>
    <p><b>Languages</b></p>${tags(g.languages)}<p style="margin-top:.5rem"><b>Routes guided</b></p>${tags(g.routes, 'green')}<p style="margin-top:.5rem"><b>Specialities</b></p>${tags(g.specialities)}
    <div class="modal-actions"><button class="btn ghost" data-act="close">Close</button><button class="btn green" data-act="book" data-id="${g.id}">Request booking</button></div>`;
  $('#viewModal').showModal();
}
function openBooking(id) {
  const g = userById(id), form = $('#bookForm');
  form.reset(); form.dataset.id = id; $('#bookErr').textContent = '';
  $('#bookTitle').textContent = `Request ${g.name}`;
  $('#routeOptions').innerHTML = g.routes.map((r) => `<option value="${esc(r)}">`).join('');
  form.elements.start.min = today();
  $('#bookModal').showModal();
}

/* ----- bookings / activity ----- */
function bookingCard(b, u) {
  const other = userById(u.role === 'trekker' ? b.gId : b.tId);
  let acts = '';
  if (u.role === 'trekker') {
    if (b.status === 'Accepted') acts += `<button class="btn small green" data-act="confirm" data-id="${b.id}">Confirm booking</button>`;
    if (['Pending', 'Accepted', 'Confirmed'].includes(b.status)) acts += `<button class="btn small danger" data-act="cancel" data-id="${b.id}">Cancel</button>`;
  } else if (b.status === 'Pending') {
    acts = `<button class="btn small green" data-act="accept" data-id="${b.id}">Accept</button><button class="btn small danger" data-act="reject" data-id="${b.id}">Reject</button>`;
  }
  return `<article class="card"><div class="row" style="justify-content:space-between"><h3>${esc(b.route)}</h3><span class="status ${b.status}">${b.status}</span></div>
    <div class="meta">${u.role === 'trekker' ? 'Guide' : 'Trekker'}: ${esc(other.name)}${u.role === 'guide' ? ' · ' + esc(other.email) : ''}</div>
    <div class="meta">${b.start} to ${addDays(b.start, b.days)} (${b.days} days) · ${b.people} trekker${b.people > 1 ? 's' : ''}</div>
    ${b.notes ? `<div class="meta">Notes: ${esc(b.notes)}</div>` : ''}${acts ? `<div class="row">${acts}</div>` : ''}</article>`;
}
function bookingGroup(title, arr, u, emptyMsg) {
  return `<h3 class="section-title">${title}</h3>` + (arr.length ? `<div class="grid">${arr.map((b) => bookingCard(b, u)).join('')}</div>` : empty(emptyMsg));
}
function activityHtml(u) {
  const mine = db.bookings.filter((b) => (u.role === 'trekker' ? b.tId : b.gId) === u.id);
  const upcoming = mine.filter((b) => (u.role === 'trekker' ? ['Pending', 'Accepted', 'Confirmed'].includes(b.status) : b.status === 'Confirmed'));
  const done = mine.filter((b) => b.status === 'Completed');
  const other = mine.filter((b) => ['Rejected', 'Cancelled'].includes(b.status));
  return bookingGroup('Upcoming journeys', upcoming, u, 'No upcoming journeys.') + bookingGroup('Completed journeys', done, u, 'No completed journeys yet.') +
    (u.role === 'trekker' && other.length ? bookingGroup('Rejected or cancelled', other, u, '') : '');
}
function renderRequests(u) {
  const reqs = db.bookings.filter((b) => b.gId === u.id);
  $('#requestList').innerHTML = reqs.length ? `<div class="grid">${reqs.map((b) => bookingCard(b, u)).join('')}</div>` : empty('No booking requests yet. Complete your profile so trekkers can find you.');
}
function setStatus(id, status, msgTrekker, msgGuide) {
  const b = db.bookings.find((x) => x.id === id), t = userById(b.tId), g = userById(b.gId);
  b.status = status;
  if (msgTrekker) notify(b.tId, msgTrekker.replace('{n}', g.name));
  if (msgGuide) notify(b.gId, msgGuide.replace('{n}', t.name));
  save(); render(); toast('Booking ' + status.toLowerCase());
}
function notifsHtml(u) {
  const ns = db.notifs.filter((n) => n.userId === u.id);
  const html = ns.length ? `<div class="list">${ns.map((n) => `<div class="card ${n.read ? '' : 'unread'}"><div>${esc(n.text)}</div><div class="meta">${n.time}</div></div>`).join('')}</div>` : empty('No notifications yet.');
  ns.forEach((n) => { n.read = true; }); save();
  return html;
}

/* ---------- auth ---------- */
function openAuth(mode) {
  const reg = mode === 'register', form = $('#authForm');
  form.reset(); form.dataset.mode = mode; $('#authErr').textContent = '';
  $('#authTitle').textContent = reg ? 'Create your account' : 'Welcome back';
  $('#authSubmit').textContent = reg ? 'Register' : 'Log in';
  $('#regOnly').hidden = !reg; $('#authName').required = reg;
  $('#toRegister').hidden = reg; $('#toLogin').hidden = !reg;
  if (!$('#authModal').open) $('#authModal').showModal();
}
function submitAuth(form) {
  const d = Object.fromEntries(new FormData(form)), err = $('#authErr'), email = d.email.trim().toLowerCase();
  if (form.dataset.mode === 'register') {
    if (db.users.some((x) => x.email === email)) { err.textContent = 'That email is already registered. Try logging in.'; return; }
    const base = { id: uid(), role: d.role, name: d.name.trim(), email, password: d.password };
    db.users.push(d.role === 'guide' ? { ...base, location: '', phone: '', licence: '', licenceStatus: 'Pending review', experience: 0, price: 0, languages: [], routes: [], specialities: [], bio: '', photo: '', availFrom: '', availTo: '' } : base);
    db.session = base.id; state.tab = d.role === 'guide' ? 'profile' : 'guides';
  } else {
    const u = db.users.find((x) => x.email === email && x.password === d.password);
    if (!u) { err.textContent = 'Email or password is incorrect.'; return; }
    db.session = u.id; state.tab = u.role === 'guide' ? 'requests' : 'guides';
  }
  save(); $('#authModal').close(); render(); toast('Welcome to TrekMate!');
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const { act, id } = el.dataset, u = me();
  if (el.tagName === 'A') e.preventDefault();
  const actions = {
    home: () => render(), login: () => openAuth('login'), register: () => openAuth('register'),
    close: () => el.closest('dialog').close(),
    logout: () => { db.session = null; save(); render(); },
    tab: () => { state.tab = id; render(); },
    view: () => viewGuide(id), book: () => { $('#viewModal').close(); openBooking(id); },
    fav: () => { const l = db.favs[u.id] || (db.favs[u.id] = []); const i = l.indexOf(id); i < 0 ? l.push(id) : l.splice(i, 1); save(); render(); toast(i < 0 ? 'Saved to favourites' : 'Removed from favourites'); },
    accept: () => setStatus(id, 'Accepted', '{n} accepted your booking request. Please confirm it.', null),
    reject: () => setStatus(id, 'Rejected', '{n} declined your booking request.', null),
    confirm: () => setStatus(id, 'Confirmed', 'You confirmed your booking with {n}.', '{n} confirmed the booking.'),
    cancel: () => { if (window.confirm('Cancel this booking?')) setStatus(id, 'Cancelled', 'You cancelled your booking with {n}.', '{n} cancelled the booking.'); },
  };
  actions[act]?.();
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, u = me();
  if (f.id === 'authForm') return submitAuth(f);
  const d = Object.fromEntries(new FormData(f));
  if (f.id === 'bookForm') {
    const g = userById(f.dataset.id);
    if (g.availFrom && (d.start < g.availFrom || d.start > g.availTo)) { $('#bookErr').textContent = `${g.name} is available ${g.availFrom} to ${g.availTo}. Please pick a date in that range.`; return; }
    db.bookings.push({ id: uid(), tId: u.id, gId: g.id, route: d.route, start: d.start, days: Number(d.days), people: Number(d.people), notes: d.notes, status: 'Pending' });
    notify(g.id, `New booking request from ${u.name} for ${d.route}.`);
    save(); $('#bookModal').close(); state.tab = 'activity'; render(); toast('Request sent');
  } else if (f.classList.contains('profile-form')) {
    const email = d.email.trim().toLowerCase(), err = f.querySelector('.error');
    if (email !== u.email && db.users.some((x) => x.email === email)) { err.textContent = 'That email is used by another account.'; return; }
    err.textContent = '';
    const oldPassword = u.password;
    Object.assign(u, d, { email });
    if (!d.password) u.password = oldPassword;
    if (u.role === 'guide') {
      ['routes', 'languages', 'specialities'].forEach((k) => { u[k] = list(d[k]); });
      u.experience = Number(d.experience); u.price = Number(d.price);
      if (u.licenceStatus !== 'Verified') u.licenceStatus = 'Pending review';
    }
    f.elements.password && (f.elements.password.value = '');
    save(); render(); toast('Profile saved');
  }
});

document.addEventListener('input', (e) => {
  const map = { 'f-price': 'price', 'f-exp': 'exp' };
  if (map[e.target.id]) { state.filters[map[e.target.id]] = e.target.value; $('#results').innerHTML = resultsHtml(me()); }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'f-route' || e.target.id === 'f-lang' || e.target.id === 'f-spec') {
    const key = { 'f-route': 'route', 'f-lang': 'lang', 'f-spec': 'spec' }[e.target.id];
    state.filters[key] = e.target.value;
    $('#results').innerHTML = resultsHtml(me());
  }
});

render();