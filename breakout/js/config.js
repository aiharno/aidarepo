// ゲーム全体の設定値。難易度の調整はここを変える。
const CONFIG = {
  lives: 3,
  paddle: { width: 80, height: 10, speed: 420, bottomMargin: 20 },
  ball: { radius: 6, speed: 280 }, // speed は 1秒あたりのピクセル数
  bricks: {
    rows: 5,
    cols: 8,
    height: 16,
    gap: 6,
    top: 36,
    side: 16,
    colors: ["#ff5d6c", "#ff9f43", "#ffd93d", "#6bcb77", "#4d96ff"],
    point: 10,
  },
};
