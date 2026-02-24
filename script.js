const puzzleContainer = document.getElementById('puzzle-container');
const startBtn = document.getElementById('start-btn');
const startScreen = document.getElementById('start-screen');
const gameBoard = document.getElementById('game-board');
const congratsScreen = document.getElementById('congrats');
const successAudio = document.getElementById('success-audio');
const successVideo = document.getElementById('success-video');
const canvas = document.getElementById('fireworks-canvas');
const ctx = canvas.getContext('2d');
const referenceImg = document.getElementById('reference-img');
const imageSelection = document.getElementById('image-selection');

const IMAGES = [
    'Screenshot 2026-02-24 at 12.54.22.png',
    'Screenshot 2026-02-24 at 13.10.39.png',
    'Screenshot 2026-02-24 at 13.10.46.png',
    'Screenshot 2026-02-24 at 13.10.54.png'
];

let currentLevel = 0;
const COLS = 4;
const ROWS = 5;
const TOTAL_PIECES = COLS * ROWS;

let pieces = [];
let selectedPiece = null;

// Initialize
function initPuzzle() {
    pieces = [];
    puzzleContainer.innerHTML = '';
    const currentImg = IMAGES[currentLevel % IMAGES.length];
    referenceImg.src = currentImg;
    selectedPiece = null;

    for (let i = 0; i < TOTAL_PIECES; i++) {
        const piece = createPiece(i, currentImg);
        pieces.push(piece);
    }

    // Shuffle
    const shuffledIndices = [...Array(TOTAL_PIECES).keys()].sort(() => Math.random() - 0.5);

    shuffledIndices.forEach((index, i) => {
        const piece = pieces[index];
        puzzleContainer.appendChild(piece);
    });
}

function createPiece(index, imageUrl) {
    const piece = document.createElement('div');
    piece.className = 'puzzle-piece';
    piece.dataset.originalPos = index;

    const xPercent = (index % COLS) * (100 / (COLS - 1));
    const yPercent = Math.floor(index / COLS) * (100 / (ROWS - 1));

    piece.style.backgroundImage = `url('${imageUrl}')`;
    piece.style.backgroundPosition = `${xPercent}% ${yPercent}%`;

    // Click/Touch to Swap (More Mobile Friendly)
    piece.addEventListener('click', handlePieceClick);

    return piece;
}

function handlePieceClick() {
    if (this.classList.contains('fixed')) return;

    if (!selectedPiece) {
        selectedPiece = this;
        this.classList.add('selected');
    } else {
        if (selectedPiece === this) {
            this.classList.remove('selected');
            selectedPiece = null;
        } else {
            swapPieces(selectedPiece, this);
            selectedPiece.classList.remove('selected');
            selectedPiece = null;
            checkWin();
        }
    }
}

function swapPieces(piece1, piece2) {
    const parent = piece1.parentNode;
    const sibling1 = piece1.nextSibling === piece2 ? piece1 : piece1.nextSibling;

    parent.insertBefore(piece1, piece2);
    parent.insertBefore(piece2, sibling1);
}

function checkWin() {
    const currentPieces = Array.from(puzzleContainer.querySelectorAll('.puzzle-piece'));
    const isWin = currentPieces.every((piece, index) => {
        return parseInt(piece.dataset.originalPos) === index;
    });

    if (isWin) {
        handleWin();
    }
}

function handleWin() {
    successAudio.currentTime = 0;
    successAudio.play().catch(err => console.log("Audio play failed:", err));

    successVideo.currentTime = 0;
    successVideo.play().catch(err => console.log("Video play failed:", err));

    startFireworks();

    // Generate image selection thumbnails
    imageSelection.innerHTML = '';
    IMAGES.forEach((img, index) => {
        const opt = document.createElement('div');
        opt.className = 'image-option';
        opt.style.backgroundImage = `url('${img}')`;
        opt.onclick = () => {
            currentLevel = index;
            congratsScreen.classList.add('hidden');
            successVideo.pause();
            initPuzzle();
        };
        imageSelection.appendChild(opt);
    });

    setTimeout(() => {
        congratsScreen.classList.remove('hidden');
        congratsScreen.style.opacity = '0';
        congratsScreen.style.transition = 'opacity 1s ease';
        setTimeout(() => congratsScreen.style.opacity = '1', 100);
    }, 1000);
}

// Start Game
startBtn.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    gameBoard.classList.remove('hidden');
    initPuzzle();
});

// Fireworks Logic
let particles = [];
function startFireworks() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    animate();
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            createFirework(Math.random() * canvas.width, canvas.height);
        }, i * 300 + Math.random() * 500);
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x; this.y = y; this.color = color;
        this.velocity = { x: (Math.random() - 0.5) * 8, y: (Math.random() - 0.5) * 8 };
        this.alpha = 1; this.friction = 0.95;
    }
    draw() {
        ctx.save(); ctx.globalAlpha = this.alpha;
        ctx.beginPath(); ctx.arc(this.x, this.y, 2, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color; ctx.fill(); ctx.restore();
    }
    update() {
        this.velocity.x *= this.friction; this.velocity.y *= this.friction;
        this.x += this.velocity.x; this.y += this.velocity.y; this.alpha -= 0.01;
    }
}

function createFirework(x, y) {
    const colors = ['#d8a7b1', '#8e6c73', '#ffffff', '#ffb6c1', '#db7093'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    let rocketY = y; let targetY = Math.random() * (canvas.height * 0.5);
    function launch() {
        if (rocketY > targetY) {
            rocketY -= 15; ctx.fillStyle = color;
            ctx.beginPath(); ctx.arc(x, rocketY, 3, 0, Math.PI * 2); ctx.fill();
            requestAnimationFrame(launch);
        } else {
            for (let i = 0; i < 100; i++) particles.push(new Particle(x, targetY, color));
        }
    }
    launch();
}

function animate() {
    requestAnimationFrame(animate);
    ctx.fillStyle = 'rgba(26, 21, 23, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, i) => {
        if (p.alpha > 0) { p.update(); p.draw(); }
        else { particles.splice(i, 1); }
    });
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
