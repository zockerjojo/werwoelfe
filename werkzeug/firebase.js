// Quelle von js/firebase.js: nur die Teile von Firebase, die das Spiel braucht. Neu bauen (vorher einmal: npm i firebase esbuild):
// npx esbuild werkzeug/firebase.js --bundle --minify --format=esm --legal-comments=none --outfile=js/firebase.js
// Danach in js/app.js die Zahl in './firebase.js?v=…' hochzählen, damit niemand die alte Datei aus dem Zwischenspeicher bekommt.
export { initializeApp } from 'firebase/app';
export { signInWithCustomToken, signOut, deleteUser, initializeAuth, browserLocalPersistence, browserSessionPersistence, inMemoryPersistence, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
export { getDatabase, connectDatabaseEmulator, ref, onValue, onChildAdded, get, set, update, remove, push, onDisconnect, serverTimestamp, runTransaction } from 'firebase/database';
