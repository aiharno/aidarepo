// ブロックの配置・当たり判定・描画
class Bricks {
  constructor(fieldWidth) {
    this.fieldWidth = fieldWidth;
    this.reset();
  }

  reset() {
    const { rows, cols, height, gap, top, side, colors } = CONFIG.bricks;
    const width = (this.fieldWidth - side * 2 - gap * (cols - 1)) / cols;

    this.list = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.list.push({
          x: side + c * (width + gap),
          y: top + r * (height + gap),
          width,
          height,
          color: colors[r % colors.length],
          alive: true,
        });
      }
    }
  }

  // ボールが当たったブロックを1つ壊して反射させる。壊したら true
  collide(ball) {
    for (const b of this.list) {
      if (!b.alive) continue;

      // ブロック上でボール中心に最も近い点との距離で判定する
      const nearX = Math.max(b.x, Math.min(ball.x, b.x + b.width));
      const nearY = Math.max(b.y, Math.min(ball.y, b.y + b.height));
      const dx = ball.x - nearX;
      const dy = ball.y - nearY;
      if (dx * dx + dy * dy > ball.radius * ball.radius) continue;

      b.alive = false;
      // 横からブロックに向かって当たったら左右反転、それ以外は上下反転
      if (Math.abs(dx) > Math.abs(dy) && ball.vx * dx < 0) {
        ball.vx = Math.sign(dx) * Math.abs(ball.vx);
      } else {
        ball.vy = (Math.sign(dy) || -Math.sign(ball.vy)) * Math.abs(ball.vy);
      }
      return true;
    }
    return false;
  }

  get isCleared() {
    return this.list.every((b) => !b.alive);
  }

  draw(ctx) {
    for (const b of this.list) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.width, b.height);
    }
  }
}
