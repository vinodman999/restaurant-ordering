// Shared code for the waiter app (index.html) and kitchen screen (kitchen.html).
(function () {
  const cfg = window.APP_CONFIG;
  let db = null;
  let auth = null;
  try {
    if (cfg.firebase && cfg.firebase.apiKey && cfg.firebase.apiKey !== 'PASTE_HERE' && window.firebase) {
      firebase.initializeApp(cfg.firebase);
      db = firebase.firestore();
      auth = firebase.auth();
      // Keeps working through short internet drops: orders queue on the phone and send when it's back.
      db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    }
  } catch (e) {
    console.error('Firebase init failed', e);
    db = null;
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

  function tableLabel(t) {
    return t === 'takeaway' ? 'Takeaway' : 'Table ' + t;
  }

  function timeOf(o) {
    const d = o.createdAt && o.createdAt.toDate ? o.createdAt.toDate() : new Date(o.clientTime || Date.now());
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // order: { table, waiter, items:[{id,name,qty,price,note}], note }
  function sendOrder(order) {
    const ref = ordersRef();
    if (!ref) return Promise.reject(new Error('Firebase is not set up yet (see config.js).'));
    const total = order.items.reduce((s, i) => s + i.qty * i.price, 0);
    const doc = Object.assign({}, order, {
      total: Math.round(total * 100) / 100,
      status: 'new',
      paid: false,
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
    return ref.doc(id).update({ status, statusTime: Date.now() });
  }

  // Marks every ticket on a bill as paid, which clears the table.
  function markPaid(ids) {
    if (!db) return Promise.reject(new Error('Firebase not set up'));
    const batch = db.batch();
    ids.forEach((id) => batch.update(ordersRef().doc(id), { paid: true, paidTime: Date.now() }));
    return batch.commit();
  }

  // Staff sign-in. Shows a sign-in box until the device is signed in (it stays signed in after that),
  // then calls onReady() once. Orders can only be read or sent by the staff account (see firestore.rules).
  function whenSignedIn(onReady) {
    if (!auth) { onReady(); return; }
    let started = false;
    const box = document.createElement('div');
    box.className = 'login hidden';
    box.innerHTML = `<form class="login-card">
        <h2>${esc(cfg.restaurantName)}</h2><p class="small">Staff sign-in (only needed once on this device)</p>
        <input name="email" type="email" autocomplete="username" placeholder="Staff email" required />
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
    auth.onAuthStateChanged((user) => {
      box.classList.toggle('hidden', !!user);
      if (user && !started) { started = true; onReady(); }
    });
  }

  function signOut() {
    return auth ? auth.signOut().then(() => location.reload()) : Promise.resolve();
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(() => {}));
  }

  window.App = { cfg, menu: window.MENU, ready: !!db, sendOrder, watchOrders, setStatus, markPaid, whenSignedIn, signOut, money, esc, tableLabel, timeOf };
})();
