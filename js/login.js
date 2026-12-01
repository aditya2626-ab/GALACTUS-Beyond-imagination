import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { auth, db } from './firebase.js';
import { modules } from './course-data.js';

const form = document.querySelector('#login-form');
const error = document.querySelector('#login-error');
const submit = document.querySelector('#submit-login');
const toggle = document.querySelector('#signup-toggle');
let creating = false;

toggle.addEventListener('click', () => {
  creating = !creating;
  submit.innerHTML = creating ? 'Create account <span>↗</span>' : 'Sign in <span>↗</span>';
  toggle.textContent = creating ? 'Already have an account? Sign in' : 'New here? Create an account';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (auth.currentUser) return window.location.assign('course.html');
  error.hidden = true;
  submit.disabled = true;
  try {
    const email = form.email.value.trim();
    const password = form.password.value;
    const credential = creating
      ? await createUserWithEmailAndPassword(auth, email, password)
      : await signInWithEmailAndPassword(auth, email, password);
    await initializeAccount(credential.user);
    window.location.assign('course.html');
  } catch (reason) {
    error.textContent = reason.message || 'Could not sign in. Please try again.';
    error.hidden = false;
  } finally { submit.disabled = false; }
});

async function initializeAccount(user) {
  const ref = doc(db, 'users', user.uid);
  if (!(await getDoc(ref)).exists()) {
    await setDoc(ref, { email: user.email, course: { lessons: {}, quizXp: {}, quickXp: {} }, arcade: { xp: 0, best: {} } });
  }
  const contentRef = doc(db, 'courseContent', 'main');
  if (!(await getDoc(contentRef)).exists()) {
    await setDoc(contentRef, { modules, updatedAt: new Date().toISOString() });
  }
}

onAuthStateChanged(auth, (user) => {
  const logout = document.querySelector('#logout-button');
  logout.hidden = !user;
  if (user) {
    submit.textContent = 'Continue to your course ↗';
    submit.onclick = (event) => { event.preventDefault(); window.location.assign('course.html'); };
  }
});
document.querySelector('#logout-button').addEventListener('click', () => signOut(auth));
