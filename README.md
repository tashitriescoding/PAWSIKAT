# Pawsikat Firestore setup

## 1. Firebase console
1. Create a project, then add a **Web app** and paste its config into `assets/js/firebase-config.js`.
2. Build > **Firestore Database** > Create (production mode, region asia-southeast1).
3. Build > **Authentication** > enable **Email/Password**, add your admin user(s).
4. Create doc `admins/<that user's UID>` with any field (e.g. `role: "owner"`).
5. Firestore > Rules: paste `firestore.rules` and Publish.

## 2. Seed data
`npm i firebase-admin && node seed.mjs`  (needs serviceAccountKey.json; never commit it)

## 3. Copy into your project
- `assets/js/firebase-config.js`, `assets/js/booking-api.js` -> `assets/js/`

## 4. Wire step-3.html
Add to the form (they are not collected today):
```html
<label>Your name <input type="text" name="ownerName" required></label>
<label>Mobile number <input type="tel" name="phone" placeholder="+63 917 123 4567" required></label>
```
Replace the existing `<script>` submit handler's navigation with:
```html
<script type="module">
import { createBooking } from '../assets/js/booking-api.js';
const form = document.querySelector('form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const p = new URLSearchParams(location.search);
  const f = Object.fromEntries(new FormData(form));
  const isPkg = (p.get('bookingType') || p.get('type')) === 'package';
  const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    const r = await createBooking({
      bookingType: isPkg ? 'package' : 'service',
      serviceName: p.get('serviceType'), packageName: p.get('packageName') || p.get('plan'),
      addOn: p.get('addons'), size: p.get('size'),
      petName: p.get('petName'), petType: p.get('petType') || p.get('petTypeService'),
      breed: p.get('breed'), age: p.get('age'), haircutRequest: p.get('haircutRequest'),
      groomerName: p.get('groomer'),
      date: p.get(isPkg ? 'datePackage' : 'date'), time: p.get(isPkg ? 'timePackage' : 'time'),
      notes: f.notes || p.get('packageNote'), ownerName: f.ownerName, phone: f.phone, email: f.email
    });
    location.href = `book-confirmation.html?code=${r.code}&stylist=${encodeURIComponent(r.staffName)}&total=${r.total}&${p}`;
  } catch (err) {
    btn.disabled = false;
    alert(err.message === 'SLOT_UNAVAILABLE' ? 'That time is already booked. Please pick another slot.' : 'Something went wrong. Please try again.');
  }
});
</script>
```
Then make `book-confirmation.html` read `code`, `stylist`, `total`, `petName`, etc. from the URL instead of the hardcoded Milo / Full Groom / ₱699.

## 5. Admin
Replace the `localStorage` login with `signInWithEmailAndPassword(auth, email, password)` and guard each admin page with `onAuthStateChanged`. Then swap the hardcoded rows for `getDocs(collection(db,'bookings'))` etc.