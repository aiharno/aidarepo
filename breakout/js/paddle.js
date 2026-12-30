// パドル(プレイヤーが操作するバー)
class Paddle {
  constructor(fieldWidth, fieldHeight) {
    this.fieldWidth = fieldWidth;
    this.width = CONFIG.paddle.width;
    this.height = CONFIG.paddle.height;
    this.y = fieldHeight - CONFIG.paddle.bottomMargin;
    this.reset();
  }

  reset() {
    this.x = (this.fieldWidth - this.width) / 2;
  }

  // direction: -1=左, 0=停止, 1=右
  update(dt, direction) {
    this.moveTo(this.x + direction * CONFIG.paddle.speed * dt);
  }

  // 画面からはみ出さないように左端の位置を設定する
  moveTo(x) {
    this.x = Math.max(0, Math.min(this.fieldWidth - this.width, x));
  }

  draw(ctx) {
    ctx.fillStyle = "#e8ebf2";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
