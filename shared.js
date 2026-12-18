// Shared code for the home screen links, waiter app (waiter.html), kitchen screen (kitchen.html), reports and menu editor (admin.html).
(function () {
  const cfg = window.APP_CONFIG;
  let db = null;
  let auth = null;
  try {
    if (cfg.firebase && cfg.firebase.apiKey && cfg.firebase.apiKey !== 'PASTE_HERE' && window.firebase) {
      // The admin pages (menu editor and reports) use their own sign-in (the admin login), so signing in there
      // does not sign the staff login out of the waiter app on the same phone.
      const fbApp = window.IS_ADMIN ? firebase.initializeApp(cfg.firebase, 'admin') : firebase.initializeApp(cfg.firebase);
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
  if (auth) auth.onAuthStateChanged((u) => u && watchMenu());

  // Staff logins made by the admin on staff.html: restaurants/{id}/settings/staff = { users: { email: nickname } }.
  function staffDoc() {
    return db ? db.collection('restaurants').doc(cfg.restaurantId).collection('settings').doc('staff') : null;
  }
  // The nickname the admin gave this login, or '' (e.g. the shared staff login or the kitchen).
  let loginName = '';
  function lookUpNickname(user) {
    if (!user || !staffDoc()) return Promise.resolve('');
    return staffDoc().get()
      .then((snap) => ((snap.exists && snap.data().users) || {})[String(user.email || '').toLowerCase()] || '')
      .catch(() => '');
  }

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

  // Staff sign-in. Shows a sign-in box until the device is signed in (it stays signed in after that),
  // then calls onReady() once. Orders can only be read or sent by the staff account (see firestore.rules).
  // opts.askName: also ask for the person's name (waiter app). Asked once per device.
  function whenSignedIn(onReady, opts) {
    opts = opts || {};
    if (!auth) { onReady(); return; }
    let started = false;
    const box = document.createElement('div');
    box.className = 'login hidden';
    box.innerHTML = `<form class="login-card">
        <h2>${esc(cfg.restaurantName)}</h2><p class="small">${window.IS_ADMIN ? 'Admin sign-in' : 'Staff sign-in'} (only needed once on this device)</p>
        <input name="email" type="email" autocomplete="username" placeholder="${window.IS_ADMIN ? 'Admin' : 'Staff'} email" required />
        <input name="pw" type="password" autocomplete="current-password" placeholder="Password" required />
        <p class="err small"></p>
        <button class="primary wide">Sign in</button></form>`;
    document.body.appendChild(box);
    const form = box.querySelector('form');
    form.onsubmit = (e) => {
      e.preventDefault();
      form.querySelector('.err').textContent = '';
      auth.signInWithEmailAndPassword(form.email.value.trim(), form.pw.value).catch(() => {
        form.querySelector('.err').textContent = 'Wrong email or password.';
      });
    };
    // Signed in already but no name saved on this device: ask for the name only.
    const nameBox = document.createElement('div');
    nameBox.className = 'login hidden';
    nameBox.innerHTML = `<form class="login-card"><h2>${esc(cfg.restaurantName)}</h2>
        <p class="small">Your name, shown on orders (asked once on this device)</p>
        <input name="name" placeholder="Your name" required /><button class="primary wide" style="margin-top:12px">Continue</button></form>`;
    document.body.appendChild(nameBox);
    let signedIn = false;
    const go = () => { if (signedIn && !started && (!opts.askName || staffName())) { started = true; onReady(); } };
    nameBox.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      setStaffName(e.target.name.value.trim());
      nameBox.classList.add('hidden');
      go();
    };
    const show = (user) => {
      signedIn = !!user;
      box.classList.toggle('hidden', signedIn);
      nameBox.classList.toggle('hidden', !(signedIn && opts.askName && !staffName()));
      go();
    };
    auth.onAuthStateChanged((user) => {
      if (!user) { loginName = ''; return show(user); }
      if (!window.IS_ADMIN) {
        // Waiter app: the name on orders comes from the nickname the admin set for this login.
        // Only the shared staff login (no nickname) is asked for a name, once per phone.
        if (!opts.askName) return show(user);
        return lookUpNickname(user).then((nick) => {
          loginName = nick;
          if (nick) setStaffName(nick);
          show(user);
        });
      }
      // Admin pages: make sure this is the admin login, not the staff one. Only the admin email
      // may read settings/adminCheck (see firestore.rules); anyone else is signed out again.
      db.collection('restaurants').doc(cfg.restaurantId).collection('settings').doc('adminCheck').get({ source: 'server' })
        .then(() => show(user))
        .catch((err) => {
          if (err && err.code === 'unavailable') return show(user); // no internet right now: let them in, Firebase still guards the data
          auth.signOut();
          form.querySelector('.err').textContent = 'That is not the admin login.';
        });
    });
  }

  function signOut() {
    if (!window.IS_ADMIN && !window.IS_KITCHEN) localStorage.removeItem('waiterName'); // next person on this phone gets their own name
    return auth ? auth.signOut().then(() => location.reload()) : Promise.resolve();
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(() => {}));
  }

  window.App = { cfg, menu, fileMenu, menuDoc, staffDoc, loginName: () => loginName, onMenu, db, auth, ready: !!db, sendOrder, watchOrders, setStatus, markPaid, staffName, setStaffName, whenSignedIn, signOut, money, esc, tableLabel, timeOf, localDate, vatRates: VAT_RATES, vatByCode, vatTypes: VAT_TYPES, vatTypeByCode, itemVatType, vatTypeFor, vatCodeFor, lineVat, vatSummary };
})();
