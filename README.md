# Restaurant Ordering

Waiters take orders on their phones and the kitchen sees them straight away. It's a web app hosted free on GitHub Pages, installed from the browser (no app store), with Firebase passing orders between phones.

- `index.html`: home screen with a button for each screen (Take orders, Kitchen, and for the admin Reports and Menu editor)
- `waiter.html`: waiter app (pick a table, add items and notes, send)
- `kitchen.html`: kitchen screen (new orders beep; tap **Done** when served)
- `reports.html`: sales reports for the admin (live today, end of day by waiter and table, best sellers, sales by hour, CSV download)
- `staff.html`: Staff & phones for the admin (staff usernames, which phones are set up, change or reset the admin password)
- `config.js`: restaurant name, number of tables and Firebase settings
- `admin.html`: menu editor for the admin (add, change, hide or delete items, prices, sections and the thali choice lists)
- `menu.js`: the starting menu, copied into Firebase the first time the admin saves in the menu editor

## Using it for another restaurant
Copy this repo, then change only `config.js` (new `restaurantId`, name, tables, Firebase settings) and `menu.js` (or leave `menu.js` and build the menu in the menu editor).

## One-time setup
1. **Firebase**: at https://console.firebase.google.com create a project, then Build > Firestore Database > Create database. In Project settings > General > Your apps, add a Web app and paste its `firebaseConfig` values into `config.js`.
2. **Sign-in**: in Firebase, Build > Authentication > Get started, then under Sign-in method enable **Email/Password** and **Anonymous**. Nothing else to add there: admins register in the app, and staff have no passwords (an admin sets up each phone once, see Installing on phones, then staff just tap their name).
3. **Security rules**: in Firestore > Rules, paste the contents of `firestore.rules` as it is (there is nothing to fill in) and click Publish. Then straight away open **Staff & phones** from the home screen (tap **Admin**), tap **First time? Create the admin account** and enter a username (e.g. `admin`), your email (used for password resets) and a password. This only works while there is no admin. Admins then sign in with the username or the email. More admins are added and removed on that page, so the rules never need editing for that. Paste the rules again only when `firestore.rules` itself changes.
4. **GitHub Pages**: in the repo, Settings > Pages > Deploy from a branch > `main` / root > Save. The app appears at `https://<your-username>.github.io/<repo-name>/` after a minute or two.

## Installing on phones
Open the app link on each phone and add it to the home screen. Android (Chrome): menu ⋮ > Add to Home screen / Install app. iPhone (Safari): Share > Add to Home Screen. It opens on the home screen: tap **Take orders** (waiters) or **Kitchen**. Every screen has a ⌂ button to come back.
- **Set up each phone once**: the first time the app opens on a phone or the kitchen tablet it shows **Set up this phone**. Either the admin types the admin email and password there, or someone taps **Ask the admin to approve** and the admin taps **Approve** on **Staff & phones**. On iPhone, add it to the Home Screen first and set it up from there.
- **Staff names**: the admin adds each waiter's username (email optional) on **Staff & phones**. On a set-up phone, waiters tap their name; it goes on their orders. **Sign out** on the home screen (or tap your name in the waiter app) lets the next person tap theirs. The kitchen screen asks for no name.
- **Kitchen**: tap **Start kitchen screen** once each time it opens so it can beep and keep the screen on.
- **Admin**: the Reports, Menu editor and Staff & phones buttons show on a phone where the admin has signed in. On any other phone, tap **Admin** at the bottom of the home screen to show them; they ask for the admin login.

## Reports
Tap **Reports** on the home screen and sign in with the **admin** email. It opens on today and updates live as orders come in. Pick Yesterday, Last 7 days, This month or any dates for past days. **Download CSV** gives every item sold (opens in Excel); **Print / save PDF** gives the end-of-day sheet.

## Printing the customer's bill
In **Open bills**, tap **Print bill** to print an itemised bill (items, total, VAT breakdown) for the customer. Payment is taken on the restaurant's own card machine, so the app doesn't handle payments; tap **Mark bill paid** once the customer has paid. It uses the phone's or tablet's normal print option, so any printer the device can print to works (e.g. a Bluetooth or Wi-Fi receipt printer, or an ordinary printer). Set the address, phone, VAT number, footer and paper width (`80mm`, `58mm` or `A4`) under PRINTED BILL in `config.js`.

## VAT
Menu prices include VAT. In the menu editor each section has one **VAT** setting, picked from three types: *20% always* (hot food, hot drinks, soft drinks, ice cream), *20% eaten in, 0% takeaway* (cold food, cold desserts, milk drinks) and *0% always* (frozen food, chutney, pickle to take home). Tap an item to give just that item a different type. "Fill in suggested VAT for this menu" copies the suggested types from menu.js. Each order saves the rate it was sold at. Open bills show the VAT included, and Reports has a VAT summary (by rate, dine-in and takeaway) plus VAT columns in the CSV. The types and rates are in `config.js`. Check the final list with your accountant.

## Changing the menu
Tap **Menu editor** on the home screen and sign in with the **admin** email (this does not sign the phone out of the waiter app). The first time, it shows the starting menu from `menu.js`: press **Save** to put it online.
- **Menu items**: tap an item to change its name, price, description, menu number or section, to tick **Hidden** (sold out or off the menu for now), to move it up or down, or to delete it. Each section has **+ Add item**, a name you can type over, arrows to reorder it, and ticks for **Takeaway only** and **Hide whole section**.
- **Choice lists**: the options waiters pick from for thalis (roti, curry, rice/khichdi, dal/kadhi). Add, rename or remove options, or add a new list. On an item, **+ Add a choice** links it to a list and says how many to pick.
- Press **Save** (top right, yellow when there are unsaved changes). Every phone switches to the new menu straight away. Orders already sent keep their old prices.

## Changing the code later
Edit the files on GitHub, then bump the version in `service-worker.js` (e.g. `orders-v1` to `orders-v2`) so phones pick up the change.

## Is it safe for the repo to be public?
Yes. The code has no passwords in it. The Firebase settings in `config.js` only say which Firebase project to talk to; they are meant to be public. What protects the orders is the staff sign-in plus the security rules.

If a phone is lost or no longer used, remove it under **Phones and tablets** on **Staff & phones**; it stops working straight away. Remove a staff member from the Staff list when they leave.

## Admins and passwords
Add or remove admins on **Staff & phones** (there is always at least one). Change your password there too (needs the current one). Forgotten it? Tap **Forgot password?** on any admin sign-in and type your username or email, and a reset link goes to your email. If that inbox is not available, the Firebase console (Authentication > Users > ⋮ > Reset password) can do it too.
