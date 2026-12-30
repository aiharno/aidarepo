// ゲームの進行管理とメインループ
(() => {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const livesEl = document.getElementById("lives");

  const paddle = new Paddle(canvas.width, canvas.height);
  const ball = new Ball(canvas.width);
  const bricks = new Bricks(canvas.width);

  // state: "ready"(発射待ち) / "playing" / "over" / "clear"
  let state = "ready";
  let score = 0;
  let lives = CONFIG.lives;

  const input = new Input(canvas, {
    onAction() {
      if (state === "ready") {
        ball.launch();
        state = "playing";
      } else if (state === "over" || state === "clear") {
        restart();
      }
    },
    onPointer(x) {
      if (state === "ready" || state === "playing") paddle.moveTo(x - paddle.width / 2);
    },
  });

  function restart() {
    score = 0;
    lives = CONFIG.lives;
    bricks.reset();
    paddle.reset();
    state = "ready";
    updateStatus();
  }

  function updateStatus() {
    scoreEl.textContent = score;
    livesEl.textContent = lives;
  }

  function update(dt) {
    if (state !== "ready" && state !== "playing") return;

    paddle.update(dt, input.direction);
    if (state === "ready") {
      ball.stickTo(paddle);
      return;
    }

    ball.update(dt);
    ball.bounceOffPaddle(paddle);

    if (bricks.collide(ball)) {
      score += CONFIG.bricks.point;
      if (bricks.isCleared) state = "clear";
      updateStatus();
    }

    // 下に落ちた
    if (state === "playing" && ball.y - ball.radius > canvas.height) {
      lives--;
      state = lives > 0 ? "ready" : "over";
      updateStatus();
    }
  }

  function drawMessage(title, sub) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 20);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText(sub, canvas.width / 2, canvas.height / 2 + 48);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bricks.draw(ctx);
    paddle.draw(ctx);
    ball.draw(ctx);

    if (state === "ready") drawMessage("READY", "スペースキー / クリックで発射");
    if (state === "over") drawMessage("GAME OVER", "スペースキー / クリックで再挑戦");
    if (state === "clear") drawMessage("CLEAR!", "スペースキー / クリックでもう一度");
  }

  let lastTime = performance.now();
  function loop(now) {
    // タブ切り替え後などにボールが飛ばないよう、経過時間に上限を設ける
    const dt = Math.min((now - lastTime) / 1000, 1 / 60 * 2);
    lastTime = now;
    update(Math.max(dt, 0));
    draw();
    requestAnimationFrame(loop);
  }

  updateStatus();
  requestAnimationFrame(loop);
})();
