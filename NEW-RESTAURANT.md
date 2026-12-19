# Setting up a new restaurant

Each restaurant gets its **own Firebase project** and its **own copy of this repo**. That gives it its own web address (`https://<project-id>.web.app`, or a custom domain), its own orders, staff and menu, and its own free Firebase limits. Nothing is shared with Ashers' Africana. You stay the owner of both the Firebase project and the repo, so you keep the off switch.

Easiest way: ask Claude to "set up a new restaurant called X" and it will do steps 2 and 3 for you. You do steps 1 and 4 (they need your Google and GitHub logins).

## 1. Firebase project (Firebase console, about 10 minutes)
1. https://console.firebase.google.com > **Add project**. Pick a project id you're happy to see in the web address, e.g. `mumbai-grill-orders` (the address becomes `mumbai-grill-orders.web.app`). Google Analytics is not needed.
2. Build > **Firestore Database** > Create database > a nearby region (e.g. `europe-west2` London) > production mode.
3. Build > **Authentication** > Get started > Sign-in method: turn on **Email/Password** and **Anonymous**.
4. ⚙ Project settings > General > Your apps > **Web app** (`</>`) > register it. Keep the `firebaseConfig` values it shows.

## 2. Copy the repo
Make a new **private** repo, e.g. `mumbai-grill-orders`, with a copy of this code (GitHub: this repo > Settings > tick **Template repository**, then **Use this template** > Create a new repository > Private).

## 3. Change the restaurant's settings (in the new repo)
- `config.js`: `restaurantId` (short, no spaces, e.g. `mumbai-grill`), `restaurantName`, `tables`, `allowTakeaway`, bill address/phone/VAT number, and the `firebase` block (paste the values from step 1.4). Set `appCheckSiteKey: ''` until App Check is set up for the new site.
- `firestore.rules`: in `ours()` at the top, change `'ashers-africana'` to the new `restaurantId`.
- `.firebaserc`: change `asher-s-africana-orders` to the new Firebase project id.
- `menu.js`: the starting menu (or leave it and build the menu in the menu editor afterwards).

## 4. Put it live
1. Firestore > Rules: paste the new `firestore.rules` > Publish.
2. Add the `FIREBASE_SERVICE_ACCOUNT` secret to the new repo from the **new** Firebase project (README > One-time setup > Firebase Hosting). Then Actions > Deploy to Firebase Hosting > Run workflow.
3. Open `https://<project-id>.web.app` and create the admin account (the restaurant owner's, or yours).
4. Security: work through the README's Security checklist for the new project (API key website list, budget alert, password policy).
5. Optional: Hosting > Add custom domain, e.g. `orders.theirrestaurant.co.uk`. Add it to the API key list and Authentication > Settings > Authorised domains.

## Later code changes
Fixes made in one restaurant's repo don't reach the others automatically. Ask Claude to copy a change across, or keep a list of which repos need updating.
