import { userReady } from './firebase.js';

const user = await userReady;
document.querySelectorAll('[data-save-cta]').forEach((card) => {
  if (!user) return;
  card.querySelector('[data-save-title]').textContent = 'Your results are saving online';
  card.querySelector('[data-save-copy]').textContent = 'Progress and scores sync to this account.';
  const link = card.querySelector('[data-save-link]');
  link.textContent = 'Account';
  link.href = 'login.html';
});
