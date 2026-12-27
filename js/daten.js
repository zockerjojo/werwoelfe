// Zugang zu Firebase, gemeinsam für app.js und konto.js.
// Das Paket ist groß und wird erst beim Verbinden gebraucht. Darum lädt es neben der Startseite her und hält sie nicht auf.
export let fb = null, db = null; // Werkzeuge aus firebase.js und die Datenbank, sobald sie da sind
let da = null, mal = 0;
export const fbLaden = () => (da ||= import(`./firebase.js?v=4${mal ? `&n=${mal}` : ''}`).then((m) => { fb = m; }, (e) => { da = null; mal++; console.warn('Firebase', e.message); throw new Error('Firebase fehlt'); }));
export const setzDb = (d) => { db = d; };
// Eine Stelle in der Datenbank, ihr Wert (einmal gelesen) und mehrere Stellen in einem Rutsch ändern
export const stelle = (p) => fb.ref(db, p), hole = async (p) => (await fb.get(stelle(p))).val(), aendern = (u) => fb.update(fb.ref(db), u);
