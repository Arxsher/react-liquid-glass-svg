const grid = document.getElementById('grid');
const glow = document.querySelector('.cursor-glow');

const tiles = Array.from({ length: 12 }, (_, index) => index + 1);

function createTiles() {
  grid.innerHTML = '';

  tiles.forEach((num) => {
    const tile = document.createElement('div');
    tile.className = `glass-tile tile-${num}`;
    grid.appendChild(tile);
  });
}

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

function animateGlow() {
  glow.style.transform = `translate3d(${mouseX - 180}px, ${mouseY - 180}px, 0)`;
  requestAnimationFrame(animateGlow);
}

window.addEventListener('mousemove', (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
});

window.addEventListener('resize', () => {
  mouseX = window.innerWidth / 2;
  mouseY = window.innerHeight / 2;
});

createTiles();
animateGlow();
