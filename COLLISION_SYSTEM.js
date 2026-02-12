// ========================================
// COLLISION SYSTEM FOR BATTLE ZONE
// ========================================
// Add this code to your main.js file

// 1. ADD THIS CONSTANT AFTER LINE 4 (after socket initialization):

const BATTLE_OBSTACLES = [
    { x: 200, y: 150, width: 80, height: 80 },  // Top-left
    { x: 520, y: 150, width: 80, height: 80 },  // Top-right
    { x: 200, y: 370, width: 80, height: 80 },  // Bottom-left
    { x: 520, y: 370, width: 80, height: 80 },  // Bottom-right
    { x: 360, y: 260, width: 80, height: 80 }   // Center
];

// 2. ADD THIS FUNCTION BEFORE THE update() FUNCTION (around line 705):

// Collision Detection Helper
function checkCollision(x, y, radius = 15) {
    // Check battle zone obstacles
    if (currentDistrict === 'arena_battle') {
        for (const obstacle of BATTLE_OBSTACLES) {
            // Check if circle (player) intersects with rectangle (obstacle)
            const closestX = Math.max(obstacle.x, Math.min(x, obstacle.x + obstacle.width));
            const closestY = Math.max(obstacle.y, Math.min(y, obstacle.y + obstacle.height));

            const distanceX = x - closestX;
            const distanceY = y - closestY;
            const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

            if (distanceSquared < (radius * radius)) {
                return true; // Collision detected
            }
        }
    }
    return false; // No collision
}

// 3. REPLACE THE MOVEMENT LOGIC IN update() FUNCTION (around lines 719-732):
// Find this section and replace it:

/*
OLD CODE TO REPLACE:
    let moved = false;
    const player = players[myId];

    // Prevent movement if quiz is open
    if (quizModal && quizModal.style.display === 'flex') return;

    if (keys.w || keys.ArrowUp) { player.y -= SPEED; moved = true; }
    if (keys.s || keys.ArrowDown) { player.y += SPEED; moved = true; }
    if (keys.a || keys.ArrowLeft) { player.x -= SPEED; moved = true; }
    if (keys.d || keys.ArrowRight) { player.x += SPEED; moved = true; }

    if (moved) {
        socket.emit('move', { x: player.x, y: player.y });
    }
*/

// NEW CODE:
let moved = false;
const player = players[myId];

// Prevent movement if quiz is open
if (quizModal && quizModal.style.display === 'flex') return;

// Calculate new position
let newX = player.x;
let newY = player.y;

if (keys.w || keys.ArrowUp) newY -= SPEED;
if (keys.s || keys.ArrowDown) newY += SPEED;
if (keys.a || keys.ArrowLeft) newX -= SPEED;
if (keys.d || keys.ArrowRight) newX += SPEED;

// Check if new position would collide with obstacles
const wouldCollide = checkCollision(newX, newY);

if (!wouldCollide) {
    // Only update position if no collision
    if (newX !== player.x || newY !== player.y) {
        player.x = newX;
        player.y = newY;
        moved = true;
    }
} else {
    // Try moving only on one axis if diagonal movement is blocked (sliding)
    if (!checkCollision(newX, player.y)) {
        player.x = newX;
        moved = true;
    } else if (!checkCollision(player.x, newY)) {
        player.y = newY;
        moved = true;
    }
}

if (moved) {
    socket.emit('move', { x: player.x, y: player.y });
}
