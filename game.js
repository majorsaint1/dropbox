// Game canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size to full width with fixed height
function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = 600;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Player image
const playerImage = new Image();
playerImage.src = 'initiate.webp';

// Game state
let gameRunning = false;
let score = 0;
let frameCount = 0;
let gameSpeed = 3; // Base falling speed
let imageLoaded = false;

// Player object
const player = {
    x: 0,
    y: 0,
    width: 80,
    height: 60,
    speed: 5
};

// Initialize player position (centered at bottom)
function initPlayer() {
    player.x = (canvas.width - player.width) / 2;
    player.y = canvas.height - player.height - 20;
}

// Blocks array
let blocks = [];

// Input handling
const keys = {
    left: false,
    right: false
};

// Keyboard event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
});

// Block class
class Block {
    constructor() {
        this.width = Math.random() * 20 + 30; // Random size between 30-50px
        this.height = this.width; // Square blocks
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -this.height; // Start above canvas
        this.speed = gameSpeed;
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        // Gradient from red to green-red mix for variety
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y + this.height);
        gradient.addColorStop(0, '#FF6B6B');
        gradient.addColorStop(0.5, '#FF8C69');
        gradient.addColorStop(1, '#FF6B6B');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        // Add a green-tinted border for theme consistency
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}

// Spawn blocks at intervals
function spawnBlock() {
    const spawnInterval = Math.max(40, 60 - Math.floor(score / 100)); // Spawn rate increases with score
    if (frameCount % spawnInterval === 0) {
        blocks.push(new Block());
    }
}

// Update player position
function updatePlayer() {
    if (keys.left && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.right && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
}

// Collision detection (rectangular overlap)
function checkCollision(player, block) {
    return (
        player.x < block.x + block.width &&
        player.x + player.width > block.x &&
        player.y < block.y + block.height &&
        player.y + player.height > block.y
    );
}

// Check collisions with all blocks
function checkCollisions() {
    for (let block of blocks) {
        if (checkCollision(player, block)) {
            return true; // Collision detected
        }
    }
    return false;
}

// Update game difficulty based on score
function updateDifficulty() {
    gameSpeed = 3 + Math.floor(score / 50) * 0.5; // Speed increases every 50 points
    // Update speed of existing blocks
    blocks.forEach(block => {
        block.speed = gameSpeed;
    });
}

// Draw player
function drawPlayer() {
    if (imageLoaded) {
        ctx.drawImage(playerImage, player.x, player.y, player.width, player.height);
    } else {
        // Fallback rectangle while image loads
        ctx.fillStyle = '#4ECDC4';
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }
}

// Draw all blocks
function drawBlocks() {
    blocks.forEach(block => block.draw());
}

// Update blocks (move them down and remove off-screen ones)
function updateBlocks() {
    for (let i = blocks.length - 1; i >= 0; i--) {
        blocks[i].update();
        // Remove blocks that are off-screen
        if (blocks[i].y > canvas.height) {
            blocks.splice(i, 1);
        }
    }
}

// Update score
function updateScore() {
    score = Math.floor(frameCount / 10); // Score increases every 10 frames
    document.getElementById('score').textContent = score;
}

// Game over function
function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverOverlay').classList.remove('hidden');
}

// Restart game
function restartGame() {
    gameRunning = true;
    score = 0;
    frameCount = 0;
    gameSpeed = 3;
    blocks = [];
    initPlayer();
    document.getElementById('gameOverOverlay').classList.add('hidden');
    document.getElementById('score').textContent = '0';
    gameLoop();
}

// Main game loop
function gameLoop() {
    if (!gameRunning) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update game state
    updatePlayer();
    spawnBlock();
    updateBlocks();
    updateScore();
    updateDifficulty();

    // Check for collisions
    if (checkCollisions()) {
        gameOver();
        return;
    }

    // Draw everything
    drawPlayer();
    drawBlocks();

    // Increment frame count
    frameCount++;

    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Load player image and start game
playerImage.onload = function() {
    imageLoaded = true;
    initPlayer();
    if (!gameRunning) {
        gameRunning = true;
        gameLoop();
    }
};

playerImage.onerror = function() {
    console.error('Failed to load player image');
    // Still start the game with fallback rectangle
    imageLoaded = false;
    initPlayer();
    if (!gameRunning) {
        gameRunning = true;
        gameLoop();
    }
};

// Restart button event listener
document.getElementById('restartButton').addEventListener('click', restartGame);

