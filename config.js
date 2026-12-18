// ===== RESTAURANT SETTINGS =====
// To use this app for another restaurant, change this file and menu.js only.
window.APP_CONFIG = {
  restaurantId: 'ashers-africana', // short code, no spaces; keeps each restaurant's orders separate
  restaurantName: "Ashers' Africana",
  tables: 12, // tables are numbered 1 to this number
  allowTakeaway: true, // shows a "Takeaway" button next to the tables
  currencySymbol: '£',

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
