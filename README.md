# Restaurant Ordering

Waiters take orders on their phones and the kitchen sees them straight away. It's a web app hosted free on GitHub Pages, installed from the browser (no app store), with Firebase passing orders between phones.

- `index.html`: waiter app (pick a table, add items and notes, send)
- `kitchen.html`: kitchen screen (new orders beep; tap **Done** when served)
- `reports.html`: sales reports for the manager (live today, end of day by waiter and table, best sellers, sales by hour, CSV download)
- `config.js`: restaurant name, number of tables and Firebase settings
- `menu.js`: the menu (names, prices, sections)

## Using it for another restaurant
Copy this repo, then change only `config.js` (new `restaurantId`, name, tables, Firebase settings) and `menu.js`.

## One-time setup
1. **Firebase**: at https://console.firebase.google.com create a project, then Build > Firestore Database > Create database. In Project settings > General > Your apps, add a Web app and paste its `firebaseConfig` values into `config.js`.
2. **Staff sign-in**: in Firebase, Build > Authentication > Get started > Email/Password > Enable. Then Users > Add user, e.g. `staff@yourrestaurant.com` with a strong password. All staff phones and the kitchen use this one login (each phone signs in once and stays signed in).
3. **Security rules**: in Firestore > Rules, paste the contents of `firestore.rules`, replace `STAFF_EMAIL_HERE` with the staff email from step 2, and click Publish. Now only that login can see or send orders.
4. **GitHub Pages**: in the repo, Settings > Pages > Deploy from a branch > `main` / root > Save. The app appears at `https://<your-username>.github.io/<repo-name>/` after a minute or two.

## Installing on phones
- **Waiters**: open the app link. Android (Chrome): menu ⋮ > Add to Home screen / Install app. iPhone (Safari): Share > Add to Home Screen.
- **Kitchen**: open `<app link>/kitchen.html` and add it to the home screen the same way. Tap **Start kitchen screen** once each time it opens so it can beep and keep the screen on.

## Reports
Open `<app link>/reports.html` (add it to the home screen like the others). It opens on today and updates live as orders come in. Pick Yesterday, Last 7 days, This month or any dates for past days. **Download CSV** gives every item sold (opens in Excel); **Print / save PDF** gives the end-of-day sheet. It uses the same staff sign-in, so anyone with that login can open it.

## Changing the menu or files later
Edit `menu.js` on GitHub, then bump the version in `service-worker.js` (e.g. `orders-v1` to `orders-v2`) so phones pick up the change.

## Is it safe for the repo to be public?
Yes. The code has no passwords in it. The Firebase settings in `config.js` only say which Firebase project to talk to; they are meant to be public. What protects the orders is the staff sign-in plus the security rules.

If a phone is lost or a staff member leaves, change the staff password in Firebase > Authentication > Users. That signs every device out, and staff sign in again with the new password. To sign a phone out yourself, tap the name button at the top of the waiter app and type `SIGN OUT`.
