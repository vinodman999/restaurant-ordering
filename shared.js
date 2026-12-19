// Shared code for the home screen links, waiter app (waiter.html), kitchen screen (kitchen.html), reports and menu editor (admin.html).
(function () {
  const cfg = window.APP_CONFIG;
  let db = null;
  let auth = null;
  // Every Firebase app (the phone's, the admin login, and the short-lived ones used to set up a phone or add an admin)
  // is made here, so App Check (config.js appCheckSiteKey) covers all of them.
  function initApp(name) {
    const a = name ? firebase.initializeApp(cfg.firebase, name) : firebase.initializeApp(cfg.firebase);
    if (cfg.appCheckSiteKey && a.appCheck && firebase.appCheck.ReCaptchaEnterpriseProvider) {
      try { a.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(cfg.appCheckSiteKey), true); }
      catch (e) { console.error('App Check failed to start', e); }
    }
    return a;
  }
  try {
    if (cfg.firebase && cfg.firebase.apiKey && cfg.firebase.apiKey !== 'PASTE_HERE' && window.firebase) {
      // The admin pages (menu editor and reports) use their own sign-in (the admin login), so signing in there
      // does not sign the staff login out of the waiter app on the same phone.
      const fbApp = initApp(window.IS_ADMIN ? 'admin' : '');
      db = fbApp.firestore();
      auth = fbApp.auth();
      // Keeps working through short internet drops: orders queue on the phone and send when it's back.
      if (!window.IS_ADMIN) db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    }
  } catch (e) {
    console.error('Firebase init failed', e);
    db = null;
  }

  // ----- Menu -----
  // The live menu is kept in Firestore (restaurants/{id}/settings/menu) and edited on admin.html.
  // menu.js is only the starting copy, used until the admin first saves the menu online.
  const fileMenu = window.MENU;
  const MENU_KEY = 'menu:' + cfg.restaurantId;
  let menu = fileMenu;
  try {
    const saved = JSON.parse(localStorage.getItem(MENU_KEY) || 'null');
    if (saved && saved.categories) menu = saved; // last menu seen online, so it opens straight away
  } catch (e) {}
  const menuListeners = [];
  function menuDoc() {
    return db ? db.collection('restaurants').doc(cfg.restaurantId).collection('settings').doc('menu') : null;
  }
  function setMenu(m) {
    menu = m;
    window.App.menu = m;
    menuListeners.forEach((f) => { try { f(m); } catch (e) { console.error(e); } });
  }
  // Calls f(menu) whenever the menu changes (an admin saved it).
  function onMenu(f) {
    menuListeners.push(f);
  }
  let menuWatch = null;
  function watchMenu() {
    if (menuWatch || !menuDoc() || (window.IS_ADMIN && !window.WATCH_MENU)) return;
    menuWatch = menuDoc().onSnapshot(
      (snap) => {
        const m = snap.exists ? snap.data() : fileMenu;
        if (snap.exists) localStorage.setItem(MENU_KEY, JSON.stringify(m));
        else localStorage.removeItem(MENU_KEY);
        if (JSON.stringify(m) !== JSON.stringify(menu)) setMenu(m);
      },
      (err) => { console.warn('Menu not loaded', err); menuWatch = null; },
    );
  }
  // Admin pages watch the menu once signed in; staff pages start it once the phone is set up (staffGate).
  if (auth && window.IS_ADMIN) auth.onAuthStateChanged((u) => u && watchMenu());

  // ----- VAT -----
  // Prices include VAT. Each section has a VAT type (cfg.vatTypes, e.g. "20% eaten in, 0% takeaway") in
  // section.vatType; an item that differs has its own item.vatType. Orders save each line's code and rate,
  // so later menu changes don't alter old bills.
  const VAT_RATES = cfg.vatRates && cfg.vatRates.length ? cfg.vatRates : [{ code: 'S', label: 'Standard 20%', rate: 20 }];
  const vatByCode = {};
  VAT_RATES.forEach((r) => (vatByCode[r.code] = r));
  const VAT_TYPES = cfg.vatTypes && cfg.vatTypes.length ? cfg.vatTypes : [{ code: 'std', label: VAT_RATES[0].label, eatIn: VAT_RATES[0].code, takeaway: VAT_RATES[0].code }];
  const vatTypeByCode = {};
  VAT_TYPES.forEach((t) => (vatTypeByCode[t.code] = t));
  function menuItem(id) {
    for (const c of menu.categories || []) for (const i of c.items || []) if (i.id === id) return { item: i, cat: c };
    return null;
  }
  // The VAT type for an item set on the item itself ('' = same as its section). Items saved with the first
  // version (separate eat-in/takeaway rates in item.vat / item.vatTakeaway) are matched to a type.
  function itemVatType(item) {
    if (!item) return '';
    if (vatTypeByCode[item.vatType]) return item.vatType;
    if (item.vat || item.vatTakeaway) {
      const a = item.vat || VAT_RATES[0].code, b = item.vatTakeaway || a;
      const t = VAT_TYPES.find((x) => x.eatIn === a && x.takeaway === b);
      if (t) return t.code;
    }
    return '';
  }
  // The VAT type that applies to an item: its own, else its section's, else the first type.
  function vatTypeFor(item, cat) {
    return itemVatType(item) || (cat && vatTypeByCode[cat.vatType] ? cat.vatType : VAT_TYPES[0].code);
  }
  // The VAT rate code for an item: eaten in, or taken away.
  function vatCodeFor(item, takeaway, cat) {
    const t = vatTypeByCode[vatTypeFor(item, cat)];
    const c = takeaway ? t.takeaway : t.eatIn;
    return vatByCode[c] ? c : VAT_RATES[0].code;
  }
  // Rate and code for one order line (older orders without VAT saved use today's menu).
  function lineVat(line, takeaway) {
    if (line.vat && vatByCode[line.vat]) return { code: line.vat, rate: line.vatRate != null ? Number(line.vatRate) : vatByCode[line.vat].rate };
    const found = menuItem(line.id);
    const code = vatCodeFor(found && found.item, takeaway, found && found.cat);
    return { code, rate: vatByCode[code].rate };
  }
  const round2 = (n) => Math.round(n * 100) / 100;
  // VAT summary for a list of orders (tickets): { rows: [{code,label,rate,gross,net,vat}], gross, net, vat }.
  // VAT is worked out on the total at each rate: gross x rate / (100 + rate).
  function vatSummary(orders) {
    const by = {};
    (orders || []).forEach((o) => (o.items || []).forEach((i) => {
      const v = lineVat(i, o.table === 'takeaway');
      const k = v.code + ':' + v.rate;
      const r = by[k] || (by[k] = { code: v.code, label: (vatByCode[v.code] || {}).label || v.code, rate: v.rate, gross: 0 });
      r.gross += (Number(i.qty) || 0) * (Number(i.price) || 0);
    }));
    const rows = Object.values(by).map((r) => {
      const gross = round2(r.gross), vat = round2((gross * r.rate) / (100 + r.rate));
      return Object.assign(r, { gross, vat, net: round2(gross - vat) });
    }).sort((a, b) => b.rate - a.rate || a.code.localeCompare(b.code));
    const tot = (f) => round2(rows.reduce((s, r) => s + r[f], 0));
    return { rows, gross: tot('gross'), net: tot('net'), vat: tot('vat') };
  }

  function ordersRef() {
    return db ? db.collection('restaurants').doc(cfg.restaurantId).collection('orders') : null;
  }

  function money(n) {
    return cfg.currencySymbol + (Number(n) || 0).toFixed(2);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  // Each takeaway is its own bill, named by the customer's name or a number (e.g. "Takeaway - Raj", "Takeaway - #3").
  function tableLabel(t, customer) {
    return t === 'takeaway' ? 'Takeaway' + (customer ? ' - ' + customer : '') : 'Table ' + t;
  }

  function localDate(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // The name of the person using this device: saved once, remembered after that.
  // On kitchen.html it is always "Kitchen" (set by window.IS_KITCHEN), so nobody has to type it.
  function staffName() {
    if (window.IS_KITCHEN) return 'Kitchen';
    return localStorage.getItem('waiterName') || '';
  }
  function setStaffName(n) {
    localStorage.setItem('waiterName', n);
  }

  function timeOf(o) {
    const d = o.createdAt && o.createdAt.toDate ? o.createdAt.toDate() : new Date(o.clientTime || Date.now());
    return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // order: { table, waiter, items:[{id,name,qty,price,note}], note }
  function sendOrder(order) {
    const ref = ordersRef();
    if (!ref) return Promise.reject(new Error('Firebase is not set up yet (see config.js).'));
    const total = order.items.reduce((s, i) => s + i.qty * i.price, 0);
    // Each line keeps the VAT rate it was sold at (depends on the item and on eat-in or takeaway).
    const items = order.items.map((i) => {
      const v = lineVat(i, order.table === 'takeaway');
      return Object.assign({}, i, { vat: v.code, vatRate: v.rate });
    });
    const doc = Object.assign({}, order, {
      items,
      vatTotal: vatSummary([{ table: order.table, items }]).vat,
      total: Math.round(total * 100) / 100,
      status: 'new',
      paid: false,
      createdDate: localDate(new Date()), // e.g. 2026-12-18, used for daily reports
      clientTime: Date.now(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    // The write is queued on the phone straight away. synced=true once the server has it;
    // if the internet is slow or down we stop waiting after 5 seconds and Firebase sends it later.
    const docRef = ref.doc();
    if (!doc.billId) doc.billId = docRef.id; // first order for a table starts a new bill
    const saved = docRef.set(doc).then(() => true);
    return Promise.race([saved, new Promise((r) => setTimeout(() => r(false), 5000))]).then((synced) => ({ id: docRef.id, synced }));
  }

  // Calls onChange(listOfOrders) whenever orders from the last 12 hours change.
  function watchOrders(onChange, onError) {
    const ref = ordersRef();
    if (!ref) { onError && onError(new Error('Firebase is not set up yet (see config.js).')); return () => {}; }
    const since = Date.now() - 12 * 3600 * 1000;
    return ref.where('clientTime', '>=', since).orderBy('clientTime', 'asc').onSnapshot(
      (snap) => onChange(snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))),
      (err) => { console.error(err); onError && onError(err); },
    );
  }

  function setStatus(id, status) {
    const ref = ordersRef();
    if (!ref) return Promise.reject(new Error('Firebase not set up'));
    const now = Date.now();
    const u = { status, statusTime: now, statusBy: staffName() };
    if (status === 'ready') u.readyTime = now;
    if (status === 'served') u.servedTime = now;
    return ref.doc(id).update(u);
  }

  // Marks every ticket on a bill as paid, which clears the table.
  function markPaid(ids) {
    if (!db) return Promise.reject(new Error('Firebase not set up'));
    const batch = db.batch();
    ids.forEach((id) => batch.update(ordersRef().doc(id), { paid: true, paidTime: Date.now(), paidBy: staffName() }));
    return batch.commit();
  }

  // ----- Staff and phones -----
  // Staff list, kept by the admin on staff.html: settings/staff = { users: { username: { name, email } } }.
  // Staff don't have passwords. Instead each phone or tablet is set up once by the admin (settings/devices),
  // and after that staff just tap their name. Only the admin login has a password.
  const settingsRef = () => db.collection('restaurants').doc(cfg.restaurantId).collection('settings');
  function staffDoc() {
    return db ? settingsRef().doc('staff') : null;
  }
  function adminsDoc() {
    return db ? settingsRef().doc('admins') : null;
  }
  function devicesDoc() {
    return db ? settingsRef().doc('devices') : null;
  }
  function deviceRequestsRef() {
    return db ? db.collection('restaurants').doc(cfg.restaurantId).collection('deviceRequests') : null;
  }
  // The saved staff list as [{ key, name, email }] sorted by name. (Lists saved before were { email: nickname }.)
  function staffList(data) {
    const users = (data && data.users) || {};
    const out = {};
    Object.keys(users).forEach((k) => {
      const v = users[k];
      const name = String((typeof v === 'string' ? v : v && v.name) || '').trim();
      if (!name) return;
      const email = typeof v === 'string' ? (k.includes('@') ? k : '') : String((v && v.email) || '');
      out[name.toLowerCase()] = { key: name.toLowerCase(), name, email };
    });
    return Object.values(out).sort((a, b) => a.name.localeCompare(b.name));
  }
  const DEVICE_OK = 'deviceOk:' + cfg.restaurantId;
  const STAFF_CACHE = 'staff:' + cfg.restaurantId;
  function cachedStaff() {
    try { return JSON.parse(localStorage.getItem(STAFF_CACHE) || '[]'); } catch (e) { return []; }
  }
  function firstUser(a) {
    return new Promise((res) => { const off = a.onAuthStateChanged((u) => { off(); res(u); }); });
  }
  // Gives this phone its own hidden Firebase identity (the first time), then checks that the admin has set it up.
  // Resolves 'ok' or 'setup' (not set up yet, or removed by the admin).
  async function checkDevice() {
    let user = await firstUser(auth);
    if (!user) {
      try { user = (await auth.signInAnonymously()).user; } catch (err) {
        if (err.code === 'auth/operation-not-allowed') throw new Error('In Firebase, turn on Authentication > Sign-in method > Anonymous.');
        throw err;
      }
    }
    try {
      const snap = await staffDoc().get({ source: 'server' });
      localStorage.setItem(DEVICE_OK, '1');
      localStorage.setItem(STAFF_CACHE, JSON.stringify(staffList(snap.exists ? snap.data() : null)));
      return 'ok';
    } catch (err) {
      if (err.code === 'permission-denied') { localStorage.removeItem(DEVICE_OK); return 'setup'; }
      if (localStorage.getItem(DEVICE_OK)) return 'ok'; // no internet right now, but this phone was set up before
      throw new Error('Could not reach the internet. Check the Wi-Fi and try again.');
    }
  }
  // The admin login, if the admin is signed in on this phone (it is kept separate from the staff side).
  function adminApp() {
    return firebase.apps.find((a) => a.name === 'admin') || initApp('admin');
  }
  // Admins sign in with a username or their email. restaurants/{id}/adminNames/{username} = { email } turns a
  // username into the email Firebase needs (anyone can look up one name, nobody can list them).
  const USERNAME_RE = /^[a-z0-9._-]{2,20}$/;
  function adminNamesRef() {
    return db.collection('restaurants').doc(cfg.restaurantId).collection('adminNames');
  }
  async function resolveAdminLogin(id) {
    id = String(id || '').trim();
    if (!id || id.includes('@')) return id.toLowerCase();
    try {
      const snap = await adminNamesRef().doc(id.toLowerCase()).get({ source: 'server' });
      return snap.exists ? String(snap.data().email || '') : '';
    } catch (e) { return ''; }
  }
  // Sets up this phone, using the admin login already on it or the admin username/email and password typed in.
  async function approveThisDevice(name, login, pw) {
    const email = await resolveAdminLogin(login);
    if (login && !email) throw new Error('Wrong admin username or password.');
    const uid = auth.currentUser.uid;
    let app = adminApp(), tmp = null;
    if (!(await firstUser(app.auth())) || email) {
      tmp = app = initApp('setup-' + Date.now());
      try { await app.auth().signInWithEmailAndPassword(email, pw); } catch (e) { tmp.delete(); throw new Error('Wrong admin username or password.'); }
    }
    const by = app.auth().currentUser.email || '';
    try {
      const s = app.firestore().collection('restaurants').doc(cfg.restaurantId);
      await s.collection('settings').doc('devices').set({ devices: { [uid]: { name: name || 'Phone', approvedAt: Date.now(), approvedBy: by } } }, { merge: true });
      await s.collection('deviceRequests').doc(uid).delete().catch(() => {});
      if (login) localStorage.setItem('adminLogin', login);
    } catch (e) {
      throw new Error(e.code === 'permission-denied' ? 'That is not an admin login.' : 'Could not set up: ' + e.message);
    } finally {
      if (tmp) { await tmp.auth().signOut().catch(() => {}); tmp.delete(); }
    }
  }
  // A short code made from the phone's hidden identity. The phone shows it when asking to be set up, and the admin's
  // Staff page shows it next to the request, so the admin can check the request really came from the phone in front of them.
  function phoneCode(uid) {
    return String(uid || '').replace(/[^A-Za-z0-9]/g, '').slice(-4).toUpperCase();
  }
  function guessDeviceName() {
    const ua = navigator.userAgent;
    if (window.IS_KITCHEN) return 'Kitchen';
    if (/iPad/.test(ua)) return 'iPad';
    if (/iPhone/.test(ua)) return 'iPhone';
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
    return 'Computer';
  }
  // Emails the admin a link to choose a new password (typed: their username or email).
  async function sendAdminReset(login) {
    login = String(login || '').trim() || (prompt('Admin username or email') || '').trim();
    if (!login) return '';
    const email = await resolveAdminLogin(login);
    if (!email) return 'No admin is called ' + login + '.';
    const a = adminApp().auth();
    return a.sendPasswordResetEmail(email).then(
      () => 'If that is an admin, a link to set a new password has been sent to ' + (login.includes('@') ? login : 'their email') + '. Check the junk folder too.',
      (err) => (err.code === 'auth/invalid-email' ? 'That email address is not valid.' : 'Could not send: ' + err.message),
    );
  }

  // The screens shown over the page: set up this phone, and "Who's using this phone?".
  let overlay = null;
  function showOverlay(html) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'login';
      document.body.appendChild(overlay);
    }
    overlay.classList.remove('hidden');
    overlay.innerHTML = '<div class="login-card">' + html + '</div>';
    return overlay.firstChild;
  }
  function hideOverlay() { if (overlay) overlay.classList.add('hidden'); }
  const head = () => `<h2>${esc(cfg.restaurantName)}</h2>`;

  function errorScreen(msg) {
    return new Promise((res) => {
      const c = showOverlay(head() + `<p class="err">${esc(msg)}</p><button class="primary wide">Try again</button>`);
      c.querySelector('button').onclick = res;
    });
  }

  // Resolves once the admin has set up this phone (here, or from the Staff page).
  function setupScreen() {
    return new Promise(async (resolve) => {
      const signedInAdmin = await firstUser(adminApp().auth());
      const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
      const c = showOverlay(head() + `<p><b>Set up this ${window.IS_KITCHEN ? 'screen' : 'phone'}</b> (only once). After that, staff just tap their name. No passwords.</p>
        <input name="dev" placeholder="Name for this phone, e.g. Sam's phone" maxlength="40" value="${esc(guessDeviceName())}" />
        ${ios ? '<p class="small">iPhone/iPad: add the app to the Home Screen first and set it up from there, or it will ask again.</p>' : ''}
        <form class="adminForm" style="margin-top:14px">
          ${signedInAdmin
            ? `<p class="small">Signed in as admin (${esc(signedInAdmin.email)}).</p>`
            : `<p class="small">Admin, sign in to set it up now:</p>
               <input name="email" autocomplete="username" autocapitalize="none" placeholder="Admin username or email" value="${esc(localStorage.getItem('adminLogin') || '')}" required />
               <input name="pw" type="password" autocomplete="current-password" placeholder="Admin password" required />`}
          <p class="err small"></p>
          <button class="primary wide">Set up this phone</button>
          ${signedInAdmin ? '' : '<button type="button" class="linkbtn forgot">Forgot admin password?</button>'}
        </form>
        <div style="border-top:1px solid #d8cfc2; margin-top:12px; padding-top:8px">
          <p class="small">Admin not here? Send a request, and the admin approves it on the Staff page.</p>
          <button type="button" class="wide reqBtn">Ask the admin to approve</button>
          <p class="small reqNote"></p>
        </div>`);
      const f = c.querySelector('form');
      const err = (m) => (f.querySelector('.err').textContent = m || '');
      let polling = null;
      const done = () => { clearInterval(polling); resolve(); };
      f.onsubmit = async (e) => {
        e.preventDefault();
        err('');
        f.querySelector('.primary').disabled = true;
        try {
          await approveThisDevice(c.querySelector('[name=dev]').value.trim(), f.email ? f.email.value.trim() : '', f.pw ? f.pw.value : '');
          done();
        } catch (x) { err(x.message); }
        f.querySelector('.primary').disabled = false;
      };
      const fb = f.querySelector('.forgot');
      if (fb) fb.onclick = () => sendAdminReset(f.email.value).then(err);
      c.querySelector('.reqBtn').onclick = async () => {
        const note = c.querySelector('.reqNote');
        try {
          await deviceRequestsRef().doc(auth.currentUser.uid).set({ name: c.querySelector('[name=dev]').value.trim() || guessDeviceName(), time: Date.now() });
          note.innerHTML = 'Request sent. Tell the admin this phone\'s code: <b style="font-size:1.3em;letter-spacing:2px">' + esc(phoneCode(auth.currentUser.uid)) + '</b>. This screen moves on by itself once the admin approves it.';
          clearInterval(polling);
          polling = setInterval(() => checkDevice().then((s) => s === 'ok' && done()).catch(() => {}), 8000);
        } catch (x) { note.textContent = 'Could not send: ' + x.message; }
      };
    });
  }

  // "Who's using this phone?": staff tap their name (the username the admin added on the Staff page).
  async function pickName() {
    let list = cachedStaff();
    try { const snap = await staffDoc().get(); list = staffList(snap.exists ? snap.data() : null); localStorage.setItem(STAFF_CACHE, JSON.stringify(list)); } catch (e) {}
    return new Promise((resolve) => {
      const c = showOverlay(head() + `<p><b>Who's using this phone?</b> Tap your name.</p>
        <div class="names">${list.map((u) => `<button class="primary" data-n="${esc(u.name)}">${esc(u.name)}</button>`).join('')}</div>
        ${list.length ? '<p class="small">Not on the list? Ask the admin to add you on the Staff page.</p>'
          : '<form><input name="n" placeholder="Your name" maxlength="20" required /><button class="primary wide" style="margin-top:10px">Continue</button></form><p class="small">The admin can add staff names on the Staff page, so you can just tap yours.</p>'}`);
      const pick = (n) => { setStaffName(n); resolve(); };
      c.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => pick(b.dataset.n)));
      const f = c.querySelector('form');
      if (f) f.onsubmit = (e) => { e.preventDefault(); pick(f.n.value.trim()); };
    });
  }

  // Staff side: makes sure this phone is set up and someone is signed in (a staff member who tapped their name,
  // or an admin). On the login screen (opts.fromLogin) it shows the set-up and "tap your name" screens; on the other
  // screens it goes back to the login screen instead. An admin's own phone is set up automatically.
  async function staffGate(opts) {
    opts = opts || {};
    const toLogin = () => { location.replace('./'); return new Promise(() => {}); };
    const admin = await currentAdmin();
    if (!opts.fromLogin && !admin && !localStorage.getItem('waiterName')) return toLogin();
    const wait = setTimeout(() => showOverlay(head() + '<p>Checking this phone...</p>'), 600);
    // A phone set up before starts straight away; the check runs in the background in case the admin removed it.
    const quick = localStorage.getItem(DEVICE_OK) && (await firstUser(auth));
    if (quick) {
      checkDevice().then((s) => { if (s === 'setup') location.reload(); }).catch(() => {});
    } else {
      for (;;) {
        let s;
        try { s = await checkDevice(); } catch (e) { clearTimeout(wait); await errorScreen(e.message); continue; }
        clearTimeout(wait);
        if (s === 'ok') break;
        if (admin) {
          try { await approveThisDevice((admin.name || 'Admin') + "'s phone", '', ''); continue; } catch (e) { await errorScreen(e.message); continue; }
        }
        if (!opts.fromLogin) return toLogin();
        await setupScreen();
      }
    }
    clearTimeout(wait);
    if (opts.askName && !localStorage.getItem('waiterName')) await pickName();
    hideOverlay();
    watchMenu();
  }

  // ----- Admin login -----
  // Admins sign in on the login screen (index.html) with their username or email and password. The admin login is
  // kept in its own Firebase app ('admin'), separate from the phone's staff identity.
  const adminAuth = () => adminApp().auth();
  const adminDb = () => adminApp().firestore();
  const adminRest = () => adminDb().collection('restaurants').doc(cfg.restaurantId);
  // settings/setup = { hasAdmin: true } once the first admin has registered (anyone can read it).
  function hasAdmin() {
    return adminRest().collection('settings').doc('setup').get({ source: 'server' })
      .then((s) => !!(s.exists && s.data().hasAdmin), () => null);
  }
  function isAdminNow() {
    return adminRest().collection('settings').doc('adminCheck').get({ source: 'server' }).then(() => true, (e) => (e && e.code === 'unavailable' ? null : false));
  }
  // After an admin signs in: remember their username (shown on orders they take) and mark that an admin exists.
  async function afterAdminLogin(email) {
    let name = '';
    try {
      const snap = await adminRest().collection('settings').doc('admins').get();
      name = ((snap.exists && snap.data().emails) || {})[email] ? snap.data().emails[email].username || '' : '';
    } catch (e) {}
    name = name || email.split('@')[0];
    localStorage.setItem('adminName', name);
    localStorage.setItem('waiterName', name.charAt(0).toUpperCase() + name.slice(1));
    adminRest().collection('settings').doc('setup').set({ hasAdmin: true }).catch(() => {});
  }
  // Signed-in admin on this phone: { email, name } or null. verify: also check they are still an admin (signs out if not).
  async function currentAdmin(verify) {
    const u = await firstUser(adminAuth());
    if (!u) return null;
    if (verify && (await isAdminNow()) === false) { await adminSignOut(); return null; }
    return { email: String(u.email || '').toLowerCase(), name: localStorage.getItem('adminName') || String(u.email || '').split('@')[0] };
  }
  async function adminLogin(login, pw) {
    const email = await resolveAdminLogin(login);
    if (!email) throw new Error('Wrong username or password.');
    try { await adminAuth().signInWithEmailAndPassword(email, pw); } catch (e) {
      throw new Error(e.code === 'auth/network-request-failed' ? 'No internet. Check the Wi-Fi and try again.' : 'Wrong username or password. Tap "Forgot password?" to set a new one.');
    }
    if ((await isAdminNow()) === false) {
      await adminAuth().signOut();
      throw new Error('That login is not an admin.');
    }
    localStorage.setItem('adminLogin', login);
    await afterAdminLogin(email);
  }
  // Registers the first admin (username, email, password). Only works while there is no admin.
  async function registerAdmin(user, email, pw) {
    user = String(user || '').trim().toLowerCase();
    email = String(email || '').trim().toLowerCase();
    if (!USERNAME_RE.test(user)) throw new Error('Username: 2 to 20 letters or numbers (no spaces).');
    const a = adminAuth();
    let created = false, adminNow = false;
    try {
      // 1. The login. If it already exists (e.g. an earlier try stopped half way), sign in to it with the same password.
      try {
        await a.createUserWithEmailAndPassword(email, pw);
        created = true;
      } catch (x) {
        if (x.code === 'auth/operation-not-allowed') throw new Error('Email/Password sign-in is turned off. In Firebase: Authentication > Sign-in method > Email/Password > Enable.');
        if (x.code === 'auth/weak-password') throw new Error('Password must be at least 6 characters.');
        if (x.code === 'auth/invalid-email') throw new Error('That email address is not valid.');
        if (x.code !== 'auth/email-already-in-use') throw new Error('Could not create the login: ' + (x.code || x.message));
        try { await a.signInWithEmailAndPassword(email, pw); } catch (y) {
          throw new Error('That email already has a login with a different password. Use "Forgot password?", or delete that user in Firebase > Authentication > Users.');
        }
      }
      // 2. Become the admin (only allowed while there is no admin yet). If an earlier try already did this, carry on.
      try {
        await adminRest().collection('settings').doc('admins').set({ emails: { [email]: { username: user, addedAt: Date.now(), addedBy: email } } });
      } catch (x) {
        if (!(await isAdminNow())) {
          if (created) await a.currentUser.delete().catch(() => {});
          throw new Error(x.code === 'permission-denied'
            ? 'Could not make you the admin. Either there is already an admin (sign in instead), or the latest rules are not published yet (Firestore > Rules: paste firestore.rules and Publish).'
            : 'Could not make you the admin: ' + (x.code || x.message));
        }
      }
      adminNow = true;
      // 3. The username, so you can sign in with it.
      const nameRef = adminRest().collection('adminNames').doc(user);
      const old = await nameRef.get({ source: 'server' }).catch(() => null);
      if (!(old && old.exists)) await nameRef.set({ email }).catch(() => {});
      localStorage.setItem('adminLogin', user);
      await afterAdminLogin(email);
    } catch (x) {
      if (!adminNow && a.currentUser) await a.signOut();
      throw x;
    }
  }
  function adminSignOut() {
    localStorage.removeItem('adminName');
    localStorage.removeItem('waiterName');
    return adminAuth().signOut();
  }

  // Admin pages (Reports, Menu editor, Staff & phones): only for a signed-in admin, otherwise back to the login screen.
  function adminSignIn(onReady) {
    auth.onAuthStateChanged((user) => {
      if (!user) return location.replace('./');
      isAdminNow().then((ok) => {
        if (ok === false) return adminSignOut().then(() => location.replace('./'));
        onReady();
      });
    });
  }

  // Shows the right sign-in for the page, then calls onReady() once.
  // Staff pages: opts.askName also asks who is using the phone (waiter app). Admin pages: admin email and password.
  function whenSignedIn(onReady, opts) {
    if (!auth) { onReady(); return; }
    if (window.IS_ADMIN) return adminSignIn(onReady);
    staffGate(opts).then(onReady);
  }

  // Admin: change the password (needs the current one). Staff: lets the next person pick their name.
  function changeAdminPassword(current, next) {
    const u = auth.currentUser;
    return u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, current))
      .catch(() => { throw new Error('The current password is wrong.'); })
      .then(() => u.updatePassword(next));
  }

  // Sign out (admin or staff) and go back to the login screen. The phone stays set up.
  function signOut() {
    localStorage.removeItem('waiterName');
    const go = () => location.replace('./');
    return firstUser(adminAuth()).then((u) => (u ? adminSignOut() : null)).then(go, go);
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(() => {}));
  }

  window.App = { cfg, initApp, phoneCode, menu, fileMenu, menuDoc, staffDoc, adminsDoc, adminNamesRef, USERNAME_RE, devicesDoc, deviceRequestsRef, staffList, checkDevice, staffGate, adminApp, sendAdminReset, changeAdminPassword, hasAdmin, currentAdmin, adminLogin, registerAdmin, adminSignOut, deviceOk: () => !!localStorage.getItem(DEVICE_OK), onMenu, db, auth, ready: !!db, sendOrder, watchOrders, setStatus, markPaid, staffName, setStaffName, whenSignedIn, signOut, money, esc, tableLabel, timeOf, localDate, vatRates: VAT_RATES, vatByCode, vatTypes: VAT_TYPES, vatTypeByCode, itemVatType, vatTypeFor, vatCodeFor, lineVat, vatSummary };
})();
