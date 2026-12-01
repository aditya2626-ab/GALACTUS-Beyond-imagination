import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { db, userReady } from './firebase.js';
import { modules as bundledModules } from './course-data.js';

const user = await userReady;

const contentRef = doc(db, 'courseContent', 'main');
let modules = bundledModules;
try {
  const snapshot = await getDoc(contentRef);
  const storedContent = snapshot.exists() ? snapshot.data().contentJson : '';
  if (typeof storedContent === 'string' && storedContent) {
    const parsed = JSON.parse(storedContent);
    if (Array.isArray(parsed)) modules = parsed;
  } else if (user) {
    await setDoc(contentRef, { contentJson: JSON.stringify(bundledModules), updatedAt: new Date().toISOString() });
  }
} catch (error) {
  console.error('Could not load Firestore course content:', error);
}
export { modules };
