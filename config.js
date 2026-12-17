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
    apiKey: 'PASTE_HERE',
    authDomain: 'PASTE_HERE',
    projectId: 'PASTE_HERE',
    storageBucket: 'PASTE_HERE',
    messagingSenderId: 'PASTE_HERE',
    appId: 'PASTE_HERE',
  },
};
