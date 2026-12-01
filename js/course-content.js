import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { db, userReady } from './firebase.js';
import { modules as bundledModules } from './course-data.js';

const user = await userReady;
if (!user) window.location.replace('login.html');

const contentRef = doc(db, 'courseContent', 'main');
let modules = bundledModules;
try {
  const snapshot = await getDoc(contentRef);
  if (snapshot.exists() && Array.isArray(snapshot.data().modules)) {
    modules = snapshot.data().modules;
  } else if (user) {
    await setDoc(contentRef, { modules: bundledModules, updatedAt: new Date().toISOString() });
  }
} catch (error) {
  console.error('Could not load Firestore course content:', error);
}
export { modules };
