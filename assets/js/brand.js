const drawing = document.getElementById('regalado').content;

for (const horse of document.querySelectorAll('[data-regalado]')) {
  horse.append(drawing.cloneNode(true));
}

const opening = document.querySelector('button[data-regalado]');
let closing = 0;

// He shuts his mouth for a moment so the laugh can be seen again.
function laughAgain() {
  const pause = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion-swap'));
  clearTimeout(closing);
  opening.dataset.mood = 'calm';
  closing = setTimeout(() => { opening.dataset.mood = 'laugh'; }, pause);
}

opening.addEventListener('click', laughAgain);
opening.addEventListener('pointerenter', laughAgain);

// On the reminder he laughs once the appointment is confirmed.
const reply = document.querySelector('.sent');
const messenger = document.querySelector('.chat [data-regalado]');
const laughMessenger = () => { messenger.dataset.mood = 'laugh'; };

reply.addEventListener('click', laughMessenger);
reply.addEventListener('pointerenter', laughMessenger);
