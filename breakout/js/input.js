// キーボード・マウス・タッチの入力をまとめる
class Input {
  // onAction: 開始操作があったとき / onPointer: ポインタが動いたとき(canvas内のx座標)
  constructor(canvas, { onAction, onPointer }) {
    this.keys = new Set();

    window.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
      this.keys.add(e.code);
      if (e.code === "Space" && !e.repeat) onAction();
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("blur", () => this.keys.clear());

    // 表示サイズと内部解像度の違いを補正する
    const toCanvasX = (e) => {
      const rect = canvas.getBoundingClientRect();
      return ((e.clientX - rect.left) / rect.width) * canvas.width;
    };
    canvas.addEventListener("pointermove", (e) => onPointer(toCanvasX(e)));
    canvas.addEventListener("pointerdown", (e) => {
      onPointer(toCanvasX(e));
      onAction();
    });
  }

  get direction() {
    return (this.keys.has("ArrowRight") ? 1 : 0) - (this.keys.has("ArrowLeft") ? 1 : 0);
  }
}
