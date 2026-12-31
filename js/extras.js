// Loads Study Lab (needs the page's vocabulary) and runs the home clock.
window.JP_DATA = window.JP_DATA || { vocabData: typeof vocabData !== 'undefined' ? vocabData : [] };
import('./study-lab.js');
const tick = () => {
  const now = new Date(), t = document.getElementById('home-local-time'), d = document.getElementById('home-local-date');
  if (t) t.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  if (d) d.textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};
tick(); setInterval(tick, 1000);
