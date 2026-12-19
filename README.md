# Restaurant Ordering

Waiters take orders on their phones and the kitchen sees them straight away. It's a web app hosted free on Firebase Hosting (https://asher-s-africana-orders.web.app), installed from the browser (no app store), with Firebase passing orders between phones.

- `index.html`: home screen with a button for each screen (Take orders, Kitchen, and for the admin Reports and Menu editor)
- `waiter.html`: waiter app (pick a table, add items and notes, send)
- `kitchen.html`: kitchen screen (new orders beep; tap **Done** when served)
- `reports.html`: sales reports for the admin (live today, end of day by waiter and table, best sellers, sales by hour, CSV download)
- `staff.html`: Staff & phones for the admin (staff usernames, which phones are set up, change or reset the admin password)
- `config.js`: restaurant name, number of tables and Firebase settings
- `admin.html`: menu editor for the admin (add, change, hide or delete items, prices, sections and the thali choice lists)
- `menu.js`: the starting menu, copied into Firebase the first time the admin saves in the menu editor

## Using it for another restaurant
Each restaurant gets its own Firebase project, so its own web address and its own data. See [NEW-RESTAURANT.md](NEW-RESTAURANT.md).

## One-time setup
1. **Firebase**: at https://console.firebase.google.com create a project, then Build > Firestore Database > Create database. In Project settings > General > Your apps, add a Web app and paste its `firebaseConfig` values into `config.js`.
2. **Sign-in**: in Firebase, Build > Authentication > Get started, then under Sign-in method enable **Email/Password** and **Anonymous**. Nothing else to add there: admins register in the app, and staff have no passwords (an admin sets up each phone once, see Installing on phones, then staff just tap their name).
3. **Security rules**: in Firestore > Rules, paste the contents of `firestore.rules` and click Publish (if you changed `restaurantId` in `config.js`, change it in `ours()` at the top of the rules too). Then straight away open the app: with no admin yet, it shows **Create the admin account**. Enter a username (e.g. `admin`), your email (used for password resets) and a password. This only works while there is no admin. Admins then sign in with the username or the email. More admins are added and removed on that page, so the rules never need editing for that. Paste the rules again only when `firestore.rules` itself changes.
4. **Firebase Hosting** (puts the app online at `https://<project-id>.web.app`). Every push to `main` deploys automatically through `.github/workflows/deploy.yml`. It needs one GitHub secret, added once:
   1. Firebase console > ⚙ Project settings > **Service accounts** > **Generate new private key** > Generate key. A `.json` file downloads. Treat it like a password.
   2. GitHub repo > Settings > Secrets and variables > Actions > **New repository secret**. Name: `FIREBASE_SERVICE_ACCOUNT`. Value: the whole text of that `.json` file. Add secret, then delete the downloaded file.
   3. GitHub repo > Actions > **Deploy to Firebase Hosting** > Run workflow (or push any change). The app appears at `https://<project-id>.web.app` (also `https://<project-id>.firebaseapp.com`).
   4. Add the new address to the API key's website list (Security checklist, step 1). Firebase > Authentication > Settings > **Authorised domains** should already list `<project-id>.web.app`; add it if not.
   - Optional: Firebase > Hosting > **Add custom domain** to use your own address, e.g. `orders.yourrestaurant.co.uk` (free; add that to the API key list and Authorised domains too).

## Installing on phones
Open the app link on each phone and add it to the home screen. Android (Chrome): menu ⋮ > Add to Home screen / Install app. iPhone (Safari): Share > Add to Home Screen.

The app opens on the **login screen**:
- **Admin**: sign in with username (or email) and password. Admins see every button: Take orders, Kitchen, Staff & phones, Reports, Menu editor. An admin's own phone is set up for taking orders automatically.
- **Staff**: tap **Staff sign in**, then tap your name. Staff only see **Take orders** and **Kitchen**. The first time on a phone, an admin approves it: either the admin signs in on that phone right there, or the phone taps **Ask the admin to approve** and the admin taps **Approve** on **Staff & phones** on their own phone. On iPhone, add it to the Home Screen first and set it up from there.
- **Sign out** on the home screen goes back to the login screen (the phone stays set up). Every screen has a ⌂ button to come back home. Opening any screen while nobody is signed in goes to the login screen.
- Staff names: the admin adds each waiter's username (email optional) on **Staff & phones**.
- **Kitchen**: tap **Start kitchen screen** once each time it opens so it can beep and keep the screen on.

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
Edit the files on GitHub, then bump the version in `service-worker.js` (e.g. `orders-v1` to `orders-v2`) so phones pick up the change. Each change to `main` goes live on Firebase Hosting a minute or two later (see the Actions tab).

## Is the repo private?
It can be: the app is served by Firebase Hosting, not GitHub Pages, so the repo can be private on a free GitHub plan. The code has no passwords in it either way. The Firebase settings in `config.js` only say which Firebase project to talk to and anyone using the app can see them; what protects the orders is the sign-in plus the security rules. The service account key lives only in the GitHub secret.

If a phone is lost or no longer used, remove it under **Phones and tablets** on **Staff & phones**; it stops working straight away. Remove a staff member from the Staff list when they leave.

## Security checklist (Firebase and Google Cloud consoles)
The security rules already stop anyone who is not an admin or a set-up phone from reading or changing anything. These extra steps make it harder to misuse your Firebase project:

1. **Restrict the API key.** console.cloud.google.com > pick the project > APIs & Services > Credentials > the "Browser key" > Application restrictions: **Websites**. Add `https://asher-s-africana-orders.web.app/*` and `https://asher-s-africana-orders.firebaseapp.com/*` (plus any custom domain). Save.
2. **Turn on App Check.** Firebase > App Check > Apps > your web app > **reCAPTCHA Enterprise** > follow the link to create a key for the website `asher-s-africana-orders.web.app` > paste the site key into Firebase and into `appCheckSiteKey` in `config.js`. Wait a day and check App Check > APIs > Cloud Firestore shows nearly all requests as "verified", then press **Enforce** for Cloud Firestore and Authentication.
3. **Budget alert.** Firebase > gear > Usage and billing > Details & settings > create a budget (e.g. £5) with email alerts. On the free Spark plan there is no bill, the app just stops for the day if limits are hit.
4. **Backups.** Needs the Blaze (pay as you go) plan: Firestore > Disaster recovery > turn on daily backups (a few pence a month for this size). On Spark, use Reports > Download CSV now and then.
5. **Passwords.** Use a long admin password. Authentication > Settings > Password policy: require 10+ characters. Authentication > Settings > User actions: keep **Email enumeration protection** on.
6. **Phones.** Only approve a phone request when the code on the request matches the code on a phone you can see. Remove lost phones and staff who leave straight away on Staff & phones.

## Admins and passwords
Add or remove admins on **Staff & phones** (there is always at least one). Change your password there too (needs the current one). Forgotten it? Tap **Forgot password?** on any admin sign-in and type your username or email, and a reset link goes to your email. If that inbox is not available, the Firebase console (Authentication > Users > ⋮ > Reset password) can do it too.
