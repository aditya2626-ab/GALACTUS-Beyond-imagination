import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { db, userReady } from './firebase.js';

export async function readUserData() {
  const user = await userReady;
  if (!user) return null;
  const snapshot = await getDoc(doc(db, 'users', user.uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function writeUserData(data) {
  const user = await userReady;
  if (!user) return;
  await setDoc(doc(db, 'users', user.uid), {
    ...data, updatedAt: new Date().toISOString(),
  }, { merge: true });
}
