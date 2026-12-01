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
  if (data.arcade) await setDoc(doc(db, 'leaderboard', user.uid), {
    name: `Sky explorer ${user.uid.slice(0, 4).toUpperCase()}`,
    xp: data.arcade.xp || 0,
    level: Math.min(Math.floor((-1 + Math.sqrt(1 + (8 * (data.arcade.xp || 0)) / 150)) / 2) + 1, 7),
    updatedAt: new Date().toISOString(),
  });
}
