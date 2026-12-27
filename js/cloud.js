/* ==========================================================================
   GRIND SEASON — Firebase SDK adapter (modular v9+ API, pinned CDN)
   --------------------------------------------------------------------------
   The rest of the app is classic scripts with globals, so this file loads the
   modular SDK with dynamic import() and exposes a tiny promise-based `Cloud`
   facade. No bundler, no build step, no secrets.

      Auth       : email-link (passwordless) sign-in
      Firestore  : users/{uid}                  profile + XP / streak / settings
                   users/{uid}/todos/{todoId}  one document per quest

   See js/firebase-config.js for configuration and firestore.rules for the
   owner-only access rules.
   ========================================================================== */

'use strict';

const Cloud = (function createCloud() {
  let sdk = null;
  let sdkPromise = null;
  let app = null;
  let auth = null;
  let db = null;

  function makeError(code, message) {
    const error = new Error(message || code);
    error.code = code;
    return error;
  }

  function isConfigured() {
    const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
    return required.every((key) => {
      const value = FIREBASE_CONFIG[key];
      return typeof value === 'string' && value.trim().length > 0 && !/PASTE|YOUR_/i.test(value);
    });
  }

  function normalizeEmail(raw) {
    return String(raw || '').trim().normalize('NFC').toLowerCase();
  }

  function isValidEmail(raw) {
    const value = normalizeEmail(raw);
    if (!value || value.length > 254) return false;
    const at = value.lastIndexOf('@');
    if (at < 1 || at > 64) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function loadSdk() {
    if (sdkPromise) return sdkPromise;
    sdkPromise = Promise.all([
      import(`${FIREBASE_SDK_BASE}/firebase-app.js`),
      import(`${FIREBASE_SDK_BASE}/firebase-auth.js`),
      import(`${FIREBASE_SDK_BASE}/firebase-firestore.js`),
    ]).then(([appMod, authMod, dbMod]) => ({
      initializeApp: appMod.initializeApp,
      getApps: appMod.getApps,
      getApp: appMod.getApp,

      getAuth: authMod.getAuth,
      onAuthStateChanged: authMod.onAuthStateChanged,
      sendSignInLinkToEmail: authMod.sendSignInLinkToEmail,
      isSignInWithEmailLink: authMod.isSignInWithEmailLink,
      signInWithEmailLink: authMod.signInWithEmailLink,
      getAdditionalUserInfo: authMod.getAdditionalUserInfo,
      signOut: authMod.signOut,
      setPersistence: authMod.setPersistence,
      browserLocalPersistence: authMod.browserLocalPersistence,

      getFirestore: dbMod.getFirestore,
      doc: dbMod.doc,
      collection: dbMod.collection,
      onSnapshot: dbMod.onSnapshot,
      setDoc: dbMod.setDoc,
      deleteDoc: dbMod.deleteDoc,
      serverTimestamp: dbMod.serverTimestamp,
    })).catch((error) => {
      sdkPromise = null;
      throw makeError('sdk/load-failed', error && error.message ? error.message : 'Firebase SDK failed to load');
    });
    return sdkPromise;
  }

  /** Loads the pinned SDK and initializes Auth + Firestore. Safe to call again. */
  async function init() {
    if (sdk && auth && db) return sdk;

    let protocol = '';
    try {
      protocol = window.location.protocol;
    } catch (err) {
      protocol = '';
    }
    if (protocol !== 'http:' && protocol !== 'https:') {
      throw makeError('config/file-protocol', 'Email-link sign-in needs an http(s) origin.');
    }
    if (!isConfigured()) {
      throw makeError('config/missing', 'Firebase web config has not been filled in.');
    }

    sdk = await loadSdk();
    if (!app) {
      app = sdk.getApps().length ? sdk.getApp() : sdk.initializeApp(FIREBASE_CONFIG);
      auth = sdk.getAuth(app);
      db = sdk.getFirestore(app);
      try {
        await sdk.setPersistence(auth, sdk.browserLocalPersistence);
      } catch (err) {
        // Persistence can be blocked (private mode / third-party storage rules).
        // The session then lasts for this tab; email-link sign-in still works.
      }
      setLanguage(getLanguage());
    }
    return sdk;
  }

  function requireSdk() {
    if (!sdk || !auth || !db) throw makeError('config/missing', 'Firebase has not been initialized.');
    return sdk;
  }

  /* ---------- Auth ---------- */

  function onAuthStateChanged(callback) {
    const api = requireSdk();
    return api.onAuthStateChanged(auth, callback);
  }

  function getCurrentUser() {
    return auth ? auth.currentUser || null : null;
  }

  function setLanguage(lang) {
    if (!auth) return;
    try {
      auth.languageCode = lang === 'fa' ? 'fa' : 'en';
    } catch (err) {
      // Localization of Firebase emails is best-effort.
    }
  }

  async function sendSignInLink(email) {
    const api = requireSdk();
    const address = normalizeEmail(email);
    await api.sendSignInLinkToEmail(auth, address, {
      url: FIREBASE_APP_URL,
      handleCodeInApp: true,
    });
    storeEmail(address);
    return address;
  }

  function isEmailLink(href) {
    if (!sdk || !auth) return false;
    try {
      return sdk.isSignInWithEmailLink(auth, href || window.location.href);
    } catch (err) {
      return false;
    }
  }

  async function completeSignInLink(email, href) {
    const api = requireSdk();
    const result = await api.signInWithEmailLink(auth, normalizeEmail(email), href || window.location.href);
    let isNewUser = false;
    try {
      const info = api.getAdditionalUserInfo(result);
      isNewUser = Boolean(info && info.isNewUser);
    } catch (err) {
      isNewUser = false;
    }
    return { user: result.user || auth.currentUser || null, isNewUser };
  }

  async function signOutUser() {
    const api = requireSdk();
    await api.signOut(auth);
  }

  function toAccount(user) {
    if (!user) return null;
    let createdAt = Date.now();
    try {
      const parsed = Date.parse(user.metadata && user.metadata.creationTime);
      if (Number.isFinite(parsed)) createdAt = parsed;
    } catch (err) {
      createdAt = Date.now();
    }
    return {
      uid: user.uid,
      email: normalizeEmail(user.email || ''),
      createdAt,
    };
  }

  /* ---------- Email-for-sign-in memory (this browser only) ---------- */

  function getStoredEmail() {
    try {
      const value = window.localStorage.getItem(EMAIL_FOR_SIGNIN_KEY);
      return value ? normalizeEmail(value) : '';
    } catch (err) {
      return '';
    }
  }

  function storeEmail(email) {
    try {
      window.localStorage.setItem(EMAIL_FOR_SIGNIN_KEY, normalizeEmail(email));
    } catch (err) {
      // If storage is blocked, cross-device confirmation simply asks again.
    }
  }

  function clearStoredEmail() {
    try {
      window.localStorage.removeItem(EMAIL_FOR_SIGNIN_KEY);
    } catch (err) {
      // Nothing else to clear.
    }
  }

  /** Removes Firebase's one-time action parameters from the address bar. */
  function stripAuthParams() {
    try {
      const url = new URL(window.location.href);
      let changed = false;
      for (const key of ['mode', 'oobCode', 'apiKey', 'continueUrl', 'lang', 'tenantId']) {
        if (url.searchParams.has(key)) {
          url.searchParams.delete(key);
          changed = true;
        }
      }
      if (!changed) return;
      const next = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, '', next);
    } catch (err) {
      // History API can be unavailable in odd embedded contexts; not fatal.
    }
  }

  /* ---------- Firestore ---------- */

  function subscribeMeta(uid, onData, onError) {
    const api = requireSdk();
    return api.onSnapshot(
      api.doc(db, 'users', uid),
      (snap) => onData(snap.exists(), snap.exists() ? (snap.data() || null) : null),
      (error) => onError(error)
    );
  }

  function subscribeTodos(uid, onData, onError) {
    const api = requireSdk();
    return api.onSnapshot(
      api.collection(db, 'users', uid, 'todos'),
      (snap) => onData(snap.docs.map((item) => ({ ...(item.data() || {}), id: item.id }))),
      (error) => onError(error)
    );
  }

  async function setMeta(uid, data) {
    const api = requireSdk();
    await api.setDoc(api.doc(db, 'users', uid), {
      ...data,
      updatedAt: api.serverTimestamp(),
    });
  }

  async function setTodo(uid, todoId, data) {
    const api = requireSdk();
    await api.setDoc(api.doc(db, 'users', uid, 'todos', todoId), {
      ...data,
      updatedAt: api.serverTimestamp(),
    });
  }

  async function deleteTodo(uid, todoId) {
    const api = requireSdk();
    await api.deleteDoc(api.doc(db, 'users', uid, 'todos', todoId));
  }

  /* ---------- Error translation ---------- */

  function errorCode(error) {
    return error && typeof error.code === 'string' ? error.code : '';
  }

  function errorDetail(error) {
    if (!error) return '';
    return String(error.message || error.code || '');
  }

  function errorKey(error, context = 'auth') {
    const code = errorCode(error);
    const map = {
      'config/missing': 'auth.error.configMissing',
      'config/file-protocol': 'auth.error.fileProtocol',
      'sdk/load-failed': 'auth.error.sdkLoad',
      'auth/invalid-action-code': 'auth.error.linkInvalid',
      'auth/expired-action-code': 'auth.error.linkInvalid',
      'auth/invalid-email': 'auth.error.linkEmail',
      'auth/missing-email': 'auth.error.linkEmail',
      'auth/user-disabled': 'auth.error.disabled',
      'auth/too-many-requests': 'auth.error.rateLimited',
      'auth/quota-exceeded': 'auth.error.rateLimited',
      'auth/network-request-failed': 'auth.error.network',
      'auth/unauthorized-continue-uri': 'auth.error.continueUri',
      'auth/invalid-continue-uri': 'auth.error.continueUri',
      'auth/operation-not-allowed': 'auth.error.notEnabled',
      'auth/configuration-not-found': 'auth.error.notEnabled',
      'auth/invalid-api-key': 'auth.error.configInvalid',
      'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'auth.error.configInvalid',
      'permission-denied': 'sync.error.permission',
      'unauthenticated': 'sync.error.auth',
      'unavailable': 'sync.error.network',
      'deadline-exceeded': 'sync.error.network',
      'cancelled': 'sync.error.network',
      'failed-precondition': 'sync.error.unavailable',
      'not-found': 'sync.error.unavailable',
      'resource-exhausted': 'sync.error.quota',
    };
    if (map[code]) return map[code];
    if (error instanceof TypeError && /fetch|import|module/i.test(String(error.message || ''))) {
      return context === 'sync' ? 'sync.error.generic' : 'auth.error.sdkLoad';
    }
    return context === 'sync' ? 'sync.error.generic' : 'auth.error.generic';
  }

  return {
    init,
    isConfigured,
    normalizeEmail,
    isValidEmail,
    onAuthStateChanged,
    getCurrentUser,
    setLanguage,
    sendSignInLink,
    isEmailLink,
    completeSignInLink,
    signOutUser,
    toAccount,
    getStoredEmail,
    storeEmail,
    clearStoredEmail,
    stripAuthParams,
    subscribeMeta,
    subscribeTodos,
    setMeta,
    setTodo,
    deleteTodo,
    errorCode,
    errorDetail,
    errorKey,
    get appUrl() { return FIREBASE_APP_URL; },
    get sdkVersion() { return FIREBASE_SDK_VERSION; },
  };
})();
