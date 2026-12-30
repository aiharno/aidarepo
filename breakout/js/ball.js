// ボールの移動と、壁・パドルでの反射
class Ball {
  constructor(fieldWidth) {
    this.fieldWidth = fieldWidth;
    this.radius = CONFIG.ball.radius;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
  }

  // 発射前はパドルの上に乗せる
  stickTo(paddle) {
    this.x = paddle.x + paddle.width / 2;
    this.y = paddle.y - this.radius;
  }

  launch() {
    const angle = (Math.random() - 0.5) * (Math.PI / 3); // 真上から±30度
    this.setDirection(angle);
  }

  // angle は真上を0とする角度(ラジアン)
  setDirection(angle) {
    this.vx = CONFIG.ball.speed * Math.sin(angle);
    this.vy = -CONFIG.ball.speed * Math.cos(angle);
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // 左右と上の壁
    if (this.x < this.radius) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx);
    } else if (this.x > this.fieldWidth - this.radius) {
      this.x = this.fieldWidth - this.radius;
      this.vx = -Math.abs(this.vx);
    }
    if (this.y < this.radius) {
      this.y = this.radius;
      this.vy = Math.abs(this.vy);
    }
  }

  // 当たった位置が端に近いほど、大きな角度で跳ね返る
  bounceOffPaddle(paddle) {
    const hit =
      this.vy > 0 &&
      this.y + this.radius >= paddle.y &&
      this.y - this.radius <= paddle.y + paddle.height &&
      this.x + this.radius >= paddle.x &&
      this.x - this.radius <= paddle.x + paddle.width;
    if (!hit) return;

    const offset = (this.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
    this.setDirection(Math.max(-1, Math.min(1, offset)) * (Math.PI / 3));
    this.y = paddle.y - this.radius;
  }

  draw(ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
