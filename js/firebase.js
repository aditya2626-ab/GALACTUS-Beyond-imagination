import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const config = {
  apiKey: 'AIzaSyCPr9OE3VQmXdQl8Nl4sId9jBbzQ9MbwEw',
  authDomain: 'clg-skill.firebaseapp.com',
  projectId: 'clg-skill',
  storageBucket: 'clg-skill.firebasestorage.app',
  messagingSenderId: '452387658503',
  appId: '1:452387658503:web:617ef02c15cc49dbfd03a2',
};

export const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const userReady = new Promise((resolve) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    unsubscribe();
    resolve(user);
  });
});
