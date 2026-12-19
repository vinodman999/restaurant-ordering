// ===== RESTAURANT SETTINGS =====
// To use this app for another restaurant, change this file and menu.js only.
window.APP_CONFIG = {
  restaurantId: 'ashers-africana', // short code, no spaces; keeps each restaurant's orders separate
  restaurantName: "Ashers' Africana",
  tables: 12, // tables are numbered 1 to this number
  allowTakeaway: true, // shows a "Takeaway" button next to the tables
  currencySymbol: '£',

  // ===== PRINTED BILL =====
  // Shown at the top and bottom of the customer's printed bill (leave any line blank to skip it).
  billAddress: '', // e.g. '12 High Street, Townsville AB1 2CD'
  billPhone: '', // e.g. '01234 567890'
  vatNumber: '', // VAT registration number, e.g. 'GB 123 4567 89' (UK VAT receipts must show it)
  billFooter: 'Thank you for dining with us!',
  billPaperWidth: '80mm', // receipt printer paper: '80mm' or '58mm'. Use 'A4' for an ordinary printer.

  // ===== VAT =====
  // Menu prices include VAT. In the menu editor (admin.html) each section gets one of the VAT types below,
  // and any item that differs from its section can have its own. Set vatRegistered to false to hide VAT.
  vatRegistered: true,
  // VAT types: the rate code (from vatRates) when eaten in and when taken away. The first is the default.
  vatTypes: [
    { code: 'std', label: '20% always', hint: 'Hot food, hot drinks, soft drinks, juices, water, ice cream, sweets', eatIn: 'S', takeaway: 'S' },
    { code: 'cold', label: '20% eaten in, 0% takeaway', hint: 'Cold food: cold snacks, cold desserts, milk drinks', eatIn: 'S', takeaway: 'Z' },
    { code: 'zero', label: '0% always', hint: 'Food to take home and cook or keep: frozen items, chutney, pickle', eatIn: 'Z', takeaway: 'Z' },
  ],
  vatRates: [
    { code: 'S', label: 'Standard 20%', rate: 20 },
    { code: 'R', label: 'Reduced 5%', rate: 5 },
    { code: 'Z', label: 'Zero-rated 0%', rate: 0 },
    { code: 'E', label: 'Exempt', rate: 0 },
  ],

  // ===== FIREBASE =====
  // 1. Create a free project at https://console.firebase.google.com
  // 2. Build > Firestore Database > Create database (pick a nearby region)
  // 3. Project settings (gear icon) > General > Your apps > Web app (</>) > register it
  // 4. Paste the firebaseConfig values it shows you below.
  firebase: {
    apiKey: 'AIzaSyDJiML7_fFpJ0fW7_exeghZeIfUZ9LUIDU',
    authDomain: 'asher-s-africana-orders.firebaseapp.com',
    projectId: 'asher-s-africana-orders',
    storageBucket: 'asher-s-africana-orders.firebasestorage.app',
    messagingSenderId: '1032516161432',
    appId: '1:1032516161432:web:5c11ff52de77867a2de5ed',
  },
  // Firebase App Check (optional, recommended): blocks requests that don't come from this app.
  // Paste the reCAPTCHA Enterprise site key from Firebase > App Check here. Leave blank to switch it off.
  appCheckSiteKey: '',
};
