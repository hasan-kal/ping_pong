const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game objects
const paddleWidth = 12, paddleHeight = 80;
const ballRadius = 10;
const player = { x: 0, y: canvas.height/2 - paddleHeight/2, w: paddleWidth, h: paddleHeight, color: '#61dafb' };
const ai = { x: canvas.width - paddleWidth, y: canvas.height/2 - paddleHeight/2, w: paddleWidth, h: paddleHeight, color: '#fa5252' };
const ball = {
    x: canvas.width/2,
    y: canvas.height/2,
    r: ballRadius,
    speed: 5,
    dx: 5 * (Math.random() > 0.5 ? 1 : -1),
    dy: 3 * (Math.random() > 0.5 ? 1 : -1),
    color: '#fff'
};
let animationFrame;

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2, false);
    ctx.closePath();
    ctx.fill();
}

function drawNet() {
    ctx.fillStyle = '#bbb3';
    const netWidth = 4, netHeight = 24;
    for (let y = 10; y < canvas.height; y += 30) {
        ctx.fillRect(canvas.width/2 - netWidth/2, y, netWidth, netHeight);
    }
}

function resetBall() {
    ball.x = canvas.width/2;
    ball.y = canvas.height/2;
    ball.dx = ball.speed * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = (Math.random() * 4 - 2);
}

function draw() {
    // Clear
    drawRect(0, 0, canvas.width, canvas.height, '#222');
    drawNet();
    // Draw paddles & ball
    drawRect(player.x, player.y, player.w, player.h, player.color);
    drawRect(ai.x, ai.y, ai.w, ai.h, ai.color);
    drawCircle(ball.x, ball.y, ball.r, ball.color);
}

function update() {
    // Ball movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall collision (top/bottom)
    if (ball.y - ball.r < 0 || ball.y + ball.r > canvas.height) {
        ball.dy = -ball.dy;
    }

    // Paddle collision
    // Player paddle
    if (ball.x - ball.r < player.x + player.w &&
        ball.y > player.y && ball.y < player.y + player.h) {
        ball.x = player.x + player.w + ball.r; // Avoid sticking
        ball.dx = -ball.dx;
        // Add "spin" based on where it hits the paddle
        let collidePoint = ball.y - (player.y + player.h/2);
        collidePoint = collidePoint / (player.h/2);
        ball.dy = collidePoint * 4;
    }
    // AI paddle
    if (ball.x + ball.r > ai.x &&
        ball.y > ai.y && ball.y < ai.y + ai.h) {
        ball.x = ai.x - ball.r; // Avoid sticking
        ball.dx = -ball.dx;
        let collidePoint = ball.y - (ai.y + ai.h/2);
        collidePoint = collidePoint / (ai.h/2);
        ball.dy = collidePoint * 4;
    }

    // Score (reset if missed paddle)
    if (ball.x - ball.r < 0 || ball.x + ball.r > canvas.width) {
        resetBall();
    }

    // AI movement (simple)
    let aiCenter = ai.y + ai.h/2;
    if (aiCenter < ball.y - 15) {
        ai.y += 4;
    } else if (aiCenter > ball.y + 15) {
        ai.y -= 4;
    }
    // Clamp AI paddle within canvas
    ai.y = Math.max(0, Math.min(canvas.height - ai.h, ai.y));
}

function gameLoop() {
    update();
    draw();
    animationFrame = requestAnimationFrame(gameLoop);
}

// Mouse movement for player paddle
canvas.addEventListener('mousemove', function(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    player.y = mouseY - player.h/2;
    // Clamp
    player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));
});

// Start game
resetBall();
gameLoop();