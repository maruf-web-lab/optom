// Тонкая обёртка над Firebase для программы «Оптом».
// Программа обращается только к window.OFB, поэтому облако можно подменить при проверке.
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentSingleTabManager, memoryLocalCache,
  doc, collection, getDoc, getDocs, setDoc, deleteDoc, writeBatch, onSnapshot, query, where,
  serverTimestamp, Timestamp,
} from 'firebase/firestore';

let app, auth, db;
const ref = p => doc(db, ...p.split('/'));
const col = p => collection(db, ...p.split('/'));
const plain = o => {
  if (!o) return o;
  const r = {};
  for (const k in o) { const v = o[k]; r[k] = v instanceof Timestamp ? v.toMillis() : v; }
  return r;
};

window.OFB = {
  init(cfg) {
    if (app) return;
    app = initializeApp(cfg);
    auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence] });
    try {
      db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentSingleTabManager() }) });
    } catch (e) {
      db = initializeFirestore(app, { localCache: memoryLocalCache() });
    }
  },
  onUser(cb) { return onAuthStateChanged(auth, u => cb(u ? { uid: u.uid } : null)); },
  async signUp(email, pw) { const r = await createUserWithEmailAndPassword(auth, email, pw); return { uid: r.user.uid }; },
  async signIn(email, pw) { const r = await signInWithEmailAndPassword(auth, email, pw); return { uid: r.user.uid }; },
  signOut() { return signOut(auth); },
  ts() { return serverTimestamp(); },
  async get(p) { const s = await getDoc(ref(p)); return s.exists() ? plain(s.data()) : null; },
  set(p, data, merge) { return setDoc(ref(p), data, merge ? { merge: true } : {}); },
  del(p) { return deleteDoc(ref(p)); },
  async getAll(p) { const s = await getDocs(col(p)); return s.docs.map(d => ({ id: d.id, data: plain(d.data()) })); },
  // Пакетная запись. Промис не ждём: без сети запись лежит в очереди Firestore и уйдёт сама.
  write(ops) {
    const out = [];
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(db);
      for (const o of ops.slice(i, i + 400)) o.del ? b.delete(ref(o.path)) : b.set(ref(o.path), o.data);
      out.push(b.commit());
    }
    return Promise.all(out);
  },
  listen(p, since, cb, err) {
    const q = since ? query(col(p), where('u', '>', Timestamp.fromMillis(since))) : col(p);
    return onSnapshot(q, { includeMetadataChanges: false }, s => {
      cb(s.docChanges().filter(c => c.type !== 'removed').map(c => ({
        id: c.doc.id, data: plain(c.doc.data({ serverTimestamps: 'none' })), pending: c.doc.metadata.hasPendingWrites,
      })));
    }, e => err && err(e));
  },
};
