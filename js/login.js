import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { auth, db } from './firebase.js';
import { modules } from './course-data.js';
import { writeUserData } from './user-store.js';

const form = document.querySelector('#login-form');
const error = document.querySelector('#login-error');
const submit = document.querySelector('#submit-login');
const toggle = document.querySelector('#signup-toggle');
const reset = document.querySelector('#reset-password');
const returnPage = new URLSearchParams(location.search).get('return');
const nextPage = ['course.html', 'games.html'].includes(returnPage) ? returnPage : 'course.html';
let creating = false;

toggle.addEventListener('click', () => {
  creating = !creating;
  submit.innerHTML = creating ? 'Create account <span>↗</span>' : 'Sign in <span>↗</span>';
  toggle.textContent = creating ? 'Already have an account? Sign in' : 'New here? Create an account';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (auth.currentUser) return continueToApp(auth.currentUser);
  error.hidden = true;
  submit.disabled = true;
  try {
    const email = form.email.value.trim();
    const password = form.password.value;
    const credential = creating
      ? await createUserWithEmailAndPassword(auth, email, password)
      : await signInWithEmailAndPassword(auth, email, password);
    await continueToApp(credential.user);
  } catch (reason) {
    error.textContent = authErrorMessage(reason);
    error.hidden = false;
  } finally { submit.disabled = false; }
});

async function continueToApp(user) {
  error.hidden = true;
  submit.disabled = true;
  try {
    await initializeAccount(user);
    window.location.assign(nextPage);
  } catch (reason) {
    error.textContent = authErrorMessage(reason);
    error.hidden = false;
  } finally { submit.disabled = false; }
}

reset.addEventListener('click', async () => {
  const email = form.email.value.trim();
  error.hidden = false;
  if (!email) {
    error.textContent = 'Enter your email address above, then choose Forgot password again.';
    form.email.focus();
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    error.textContent = 'If an account uses this email, Firebase will send a password reset link.';
  } catch (reason) { error.textContent = authErrorMessage(reason); }
});

async function initializeAccount(user) {
  const ref = doc(db, 'users', user.uid);
  const snapshot = await getDoc(ref);
  const existing = snapshot.exists() ? snapshot.data() : {};
  const guestCourse = readLocal('galactus-course-v1');
  const guestArcade = readLocal('galactus-arcade-v1');
  const course = mergeCourse(existing.course, guestCourse);
  const arcade = mergeArcade(existing.arcade, guestArcade);
  await setDoc(ref, { email: user.email, course, arcade }, { merge: true });
  localStorage.setItem('galactus-course-v1', JSON.stringify(course));
  localStorage.setItem('galactus-arcade-v1', JSON.stringify(arcade));
  await writeUserData({ arcade });
  const contentRef = doc(db, 'courseContent', 'main');
  if (!(await getDoc(contentRef)).exists()) {
    await setDoc(contentRef, { contentJson: JSON.stringify(modules), updatedAt: new Date().toISOString() });
  }
}

function authErrorMessage(error) {
  if (error.code === 'permission-denied' || error.code === 'firestore/permission-denied') {
    return 'Your Firebase account may already be created, but Firestore blocked its setup. Deploy firestore.rules to project clg-skill with: firebase deploy --only firestore:rules --project clg-skill. Then choose Continue to retry; you do not need to create another account.';
  }
  if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
    return 'Email or password was not accepted. Check both fields; if this is your first visit, choose “Create an account”. If you already registered, use “Forgot password?”.';
  }
  if (error.code === 'auth/configuration-not-found') {
    return 'Firebase Authentication is not set up for this project yet. In Firebase Console, open Authentication, click Get started, enable Email/Password under Sign-in method, and save.';
  }
  if (error.code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is disabled. Enable it in Firebase Console → Authentication → Sign-in method.';
  }
  if (error.code === 'auth/unauthorized-domain') {
    return 'This website domain is not authorized for Firebase sign-in. Add its hostname in Firebase Console → Authentication → Settings → Authorized domains.';
  }
  return error.message || 'Could not sign in. Please try again.';
}

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
}

function mergeCourse(remote = {}, local = {}) {
  return {
    lessons: { ...local.lessons, ...remote.lessons },
    quizXp: { ...local.quizXp, ...remote.quizXp },
    quickXp: { ...local.quickXp, ...remote.quickXp },
    fieldCheckBest: Math.max(local.fieldCheckBest || 0, remote.fieldCheckBest || 0),
  };
}

function mergeArcade(remote = {}, local = {}) {
  const best = { ...local.best };
  Object.entries(remote.best || {}).forEach(([id, score]) => { best[id] = Math.max(best[id] || 0, score); });
  return { xp: Math.max(remote.xp || 0, local.xp || 0), best };
}

onAuthStateChanged(auth, (user) => {
  const logout = document.querySelector('#logout-button');
  logout.hidden = !user;
  if (user) {
    submit.textContent = 'Continue and save online ↗';
    submit.onclick = (event) => { event.preventDefault(); continueToApp(user); };
  }
});
document.querySelector('#logout-button').addEventListener('click', () => signOut(auth));
