/* ==========================================================================
   GRIND SEASON — Firebase web configuration
   --------------------------------------------------------------------------
   1. Create a Firebase project at https://console.firebase.google.com/
   2. Add a Web app (Project settings -> Your apps -> Web).
   3. Copy the `firebaseConfig` object Firebase shows you and paste its values
      over the PASTE_… placeholders below.
   4. Enable Authentication -> Sign-in method -> Email/Password, then the
      "Email link (passwordless sign-in)" option underneath it.
   5. Create a Cloud Firestore database and publish the rules in
      `firestore.rules` (Firestore Database -> Rules).

   Firebase web config values are public client identifiers, not secrets.
   Never put service-account keys, Admin SDK credentials or private API keys
   in this repository. Access is enforced by Firebase Authentication and the
   Firestore security rules, not by hiding this config.
   ========================================================================== */

'use strict';

/* Pin the Firebase JS SDK. Bump this version deliberately (and update the
   matching note in README.md) rather than loading "latest" at runtime. */
const FIREBASE_SDK_VERSION = '13.5.1';
const FIREBASE_SDK_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;

/* PASTE YOUR FIREBASE WEB CONFIG HERE (Project settings -> General -> Your apps). */
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyA-28isA2abXxeMEvgK3d0tnXmyYBQanQQ',
  authDomain: 'grinder-88858.firebaseapp.com',
  projectId: 'grinder-88858',
  storageBucket: 'grinder-88858.firebasestorage.app',
  messagingSenderId: '1058491557069',
  appId: '1:1058491557069:web:9b0166c05691f3476cb584',
};

/* Where Firebase should send people after they click the email link.
   On GitHub Pages this must be the exact project URL, and its domain must be
   listed under Authentication -> Settings -> Authorized domains. When the app
   is served from localhost/127.0.0.1 we use that local origin so local
   testing can work (add it to Authorized domains as well if you test live). */
const FIREBASE_PRODUCTION_URL = 'https://sam8500-h.github.io/grind-season/';
const FIREBASE_APP_URL = (function resolveAppUrl() {
  try {
    const { protocol, hostname, origin, pathname } = window.location;
    if (protocol === 'http:' || protocol === 'https:') {
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return `${origin}${pathname.replace(/index\.html$/, '')}`;
      }
      return FIREBASE_PRODUCTION_URL;
    }
  } catch (err) {
    // Fall through to the production URL.
  }
  return FIREBASE_PRODUCTION_URL;
})();

/* localStorage only remembers which address asked for the link on THIS
   browser so same-device clicks finish without asking again. It is cleared
   after a successful sign-in. Cross-device links always ask for the email. */
const EMAIL_FOR_SIGNIN_KEY = 'grind-season:emailForSignIn';
