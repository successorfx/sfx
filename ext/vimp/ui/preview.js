'use strict';

// Offline data only. There is deliberately no connection to a game session.
const panel = document.querySelector('#preview');
const closeButton = document.querySelector('#close');
const showButton = document.querySelector('#show');
const fixtures = {
  server: 'Sunset • Demo',
  joinCode: 'demo00',
  nickname: location.hash === '#long' ? 'Mar'.repeat(38) : 'Mar',
};

function showPanel(open) {
  panel.hidden = !open;
  showButton.hidden = open;
  (open ? closeButton : showButton).focus();
}

for (const [field, value] of Object.entries(fixtures)) {
  document.getElementById(field).textContent = value;
}
document.querySelector('#details').hidden = false;
showButton.addEventListener('click', () => showPanel(true));
closeButton.addEventListener('click', () => showPanel(false));
window.addEventListener('keydown', (event) => {
  if (event.repeat || panel.hidden) return;
  if (event.key === 'Escape') showPanel(false);
  if (event.key === 'Tab') {
    event.preventDefault();
    closeButton.focus();
  }
});
showPanel(true);
