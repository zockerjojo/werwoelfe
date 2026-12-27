// Quelle von js/firebase.js: nur die Teile von Firebase, die das Spiel braucht. Neu bauen (vorher einmal: npm i firebase esbuild):
// npx esbuild werkzeug/firebase.js --bundle --minify --format=esm --legal-comments=none --outfile=js/firebase.js
// Danach die Zahl bei firebase.js?v=… in js/daten.js und index.html hochzählen, damit niemand die alte Datei aus dem Zwischenspeicher bekommt.
export { initializeApp } from 'firebase/app';
export { signInWithCustomToken, signOut, deleteUser, initializeAuth, browserLocalPersistence, browserSessionPersistence, inMemoryPersistence, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
export { getDatabase, connectDatabaseEmulator, ref, onValue, get, set, update, remove, onDisconnect, serverTimestamp, runTransaction } from 'firebase/database';
