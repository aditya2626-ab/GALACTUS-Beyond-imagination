import { collection, getDocs, limit, orderBy, query } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { db } from './firebase.js';

const list = document.querySelector('#leaderboard-list');
const rankings = query(collection(db, 'leaderboard'), orderBy('xp', 'desc'), limit(10));
try {
  const result = await getDocs(rankings);
  list.replaceChildren();
  if (result.empty) {
    list.innerHTML = '<li class="leaderboard-empty">No explorers on the board yet. Sign in and earn XP to claim the first place.</li>';
  }
  result.docs.forEach((entry, index) => {
    const row = document.createElement('li');
    row.className = 'leaderboard-row';
    row.innerHTML = `<span class="leaderboard-place">${String(index + 1).padStart(2, '0')}</span><span class="leaderboard-name"></span><span class="leaderboard-xp"></span>`;
    row.querySelector('.leaderboard-name').textContent = entry.data().name || 'Sky explorer';
    row.querySelector('.leaderboard-xp').textContent = `${entry.data().xp || 0} XP`;
    list.append(row);
  });
} catch (error) {
  console.error('Could not load leaderboard:', error);
  list.innerHTML = '<li class="leaderboard-empty">The field rankings are unavailable right now.</li>';
}
