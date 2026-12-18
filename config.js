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
  // Menu prices include VAT. Each menu item is given one of these rates in the menu editor (admin.html),
  // with a second rate for takeaway when it differs (e.g. cold food: 20% eaten in, 0% taken away).
  // The first rate is the default for items that haven't been set. Set vatRegistered to false to hide VAT.
  vatRegistered: true,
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
};
