var canvas  = document.getElementById("game");
var ctx     = canvas.getContext("2d");
var overlay = document.getElementById("overlay");

var score   = 0;
var lives   = 3;
var running = false;

// --- player ---

var p = { x: 220, y: 490, w: 28, h: 38, vx: 0, vy: 0 };

var keys = {};

document.addEventListener("keydown", function(e) {
    keys[e.code] = true;
    if (e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "Space") {
        e.preventDefault();
    }
});

document.addEventListener("keyup", function(e) {
    keys[e.code] = false;
});

function updatePlayer() {
    if (keys["ArrowLeft"])       p.vx = -4;
    else if (keys["ArrowRight"]) p.vx =  4;
    else                         p.vx =  0;

    p.x += p.vx;
    if (p.x + p.w < 0) p.x = 480;
    if (p.x > 480)     p.x = -p.w;

    p.vy += 0.45;
    if (p.vy > 18) p.vy = 18;

    var prevBottom = p.y + p.h;
    p.y += p.vy;
    var currBottom = p.y + p.h;

    if (p.vy > 0) {
        for (var i = 0; i < plats.length; i++) {
            var pl = plats[i];
            if (pl.broken) continue;
            var inX = p.x + p.w > pl.x && p.x < pl.x + pl.w;
            var inY = prevBottom <= pl.y + 4 && currBottom >= pl.y;
            if (inX && inY) {
                p.y  = pl.y - p.h;
                p.vy = -13;
                if (pl.type === "break") pl.broken = true;
                break;
            }
        }
    }
}

function drawPlayer() {
    ctx.fillStyle = "gray";
    ctx.fillRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = "orange";
    ctx.fillRect(p.x + 10, p.y + 36, 8, 6);
}

// --- platforms ---

var plats = [];
var GAP   = 72;

function makePlat(y) {
    var roll = Math.random();
    return {
        x:      10 + Math.random() * (480 - 80),
        y:      y,
        w:      70,
        h:      12,
        type:   roll > 0.88 ? "break" : roll > 0.70 ? "move" : "normal",
        dir:    1,
        broken: false
    };
}

function initPlats() {
    plats = [];
    plats.push({ x: 196, y: 540, w: 88, h: 12, type: "normal", dir: 1, broken: false });
    for (var i = 1; i <= 8; i++) {
        plats.push(makePlat(540 - i * GAP));
    }
}

function updatePlats(shift) {
    for (var j = 0; j < plats.length; j++) plats[j].y += shift;

    for (var k = plats.length - 1; k >= 0; k--) {
        if (plats[k].y > 630) plats.splice(k, 1);
    }

    while (plats.length < 9) {
        var topY = 9999;
        for (var m = 0; m < plats.length; m++) {
            if (plats[m].y < topY) topY = plats[m].y;
        }
        plats.push(makePlat(topY - GAP));
    }

    for (var n = 0; n < plats.length; n++) {
        if (plats[n].type === "move" && !plats[n].broken) {
            plats[n].x += plats[n].dir * 1.6;
            if (plats[n].x <= 0 || plats[n].x + plats[n].w >= 480) plats[n].dir *= -1;
        }
    }
}

function drawPlats() {
    for (var i = 0; i < plats.length; i++) {
        var pl = plats[i];
        if (pl.broken) continue;
        if (pl.type === "move")       ctx.fillStyle = "yellow";
        else if (pl.type === "break") ctx.fillStyle = "red";
        else                          ctx.fillStyle = "blue";
        ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    }
}

// --- game ---

document.getElementById("btn").addEventListener("click", startGame);

function startGame() {
    score   = 0;
    lives   = 3;
    p.x     = 220;
    p.y     = 490;
    p.vx    = 0;
    p.vy    = -13;
    running = true;
    initPlats();
    updateHUD();
    overlay.style.display = "none";
}

function updateHUD() {
    document.getElementById("score").textContent = "Score: " + score;
    var h = "";
    for (var i = 0; i < lives; i++) h += "❤️";
    document.getElementById("lives").textContent = "Lives: " + h;
}

function showGameOver() {
    running = false;
    document.getElementById("otitle").textContent   = "GAME OVER";
    document.getElementById("otext").textContent    = "";
    document.getElementById("oscore").style.display = "block";
    document.getElementById("oscore").textContent   = "Score: " + score;
    document.getElementById("btn").textContent      = "Try Again";
    overlay.style.display = "flex";
}

function loop() {
    requestAnimationFrame(loop);
    if (!running) return;

    updatePlayer();

    if (p.y < 250) {
        var shift = 250 - p.y;
        p.y = 250;
        score += Math.floor(shift * 0.8);
        updateHUD();
        updatePlats(shift);
    } else {
        updatePlats(0);
    }

    if (p.y > 650) {
        lives--;
        updateHUD();
        if (lives <= 0) {
            showGameOver();
            return;
        }
        p.x = 220; p.y = 490; p.vy = -13; p.vx = 0;
        initPlats();
    }

    ctx.fillStyle = "#90ee90";
    ctx.fillRect(0, 0, 480, 600);

    drawPlats();
    drawPlayer();
}

loop();