// ブロック崩しのロジックを検証する自動テスト(実行: node --test)
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const FILES = ["config", "paddle", "ball", "bricks", "input"];
const read = (name) => fs.readFileSync(path.join(__dirname, "..", "js", `${name}.js`), "utf8");

// ブラウザ用スクリプトを、テストごとに独立した環境へ読み込む
function load(globals = {}) {
  const box = vm.createContext({ ...globals });
  for (const name of FILES) vm.runInContext(read(name), box);
  return { box, ...vm.runInContext("({ CONFIG, Paddle, Ball, Bricks, Input })", box) };
}

// 小数の誤差を許して比較する
const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} !== ${expected}`);

// ブロックを1個だけ置いた状態を作る(x:100-150, y:100-116)
function oneBrick() {
  const g = load();
  const bricks = new g.Bricks(480);
  bricks.list = [{ x: 100, y: 100, width: 50, height: 16, color: "#fff", alive: true }];
  const ball = new g.Ball(480);
  const hit = (x, y, vx, vy) => {
    Object.assign(ball, { x, y, vx, vy });
    return bricks.collide(ball);
  };
  return { bricks, ball, hit };
}

test("ブロック: 下から当たると下向きに反射する", () => {
  const { bricks, ball, hit } = oneBrick();
  assert.strictEqual(hit(125, 121, 50, -200), true);
  assert.strictEqual(ball.vy, 200);
  assert.strictEqual(ball.vx, 50);
  assert.strictEqual(bricks.list[0].alive, false);
});

test("ブロック: 上から当たると上向きに反射する", () => {
  const { ball, hit } = oneBrick();
  assert.strictEqual(hit(125, 95, 50, 200), true);
  assert.strictEqual(ball.vy, -200);
});

test("ブロック: 左右から当たると横向きに反射する", () => {
  const left = oneBrick();
  assert.strictEqual(left.hit(95, 108, 200, -50), true);
  assert.strictEqual(left.ball.vx, -200);
  assert.strictEqual(left.ball.vy, -50);

  const right = oneBrick();
  assert.strictEqual(right.hit(155, 108, -200, -50), true);
  assert.strictEqual(right.ball.vx, 200);
});

test("ブロック: ボール中心が内側に入った場合は上下反転する", () => {
  const { ball, hit } = oneBrick();
  assert.strictEqual(hit(125, 108, 50, -200), true);
  assert.strictEqual(ball.vy, 200);
});

test("ブロック: 半径ちょうどは当たり、少し離れると外れる", () => {
  assert.strictEqual(oneBrick().hit(125, 122, 0, -200), true);
  assert.strictEqual(oneBrick().hit(125, 122.01, 0, -200), false);
});

test("ブロック: 角は円として判定する", () => {
  // 右下の角(150,116)から斜め方向。距離 約5.66 は当たり、約7.07 は外れ
  assert.strictEqual(oneBrick().hit(154, 120, -100, -100), true);
  assert.strictEqual(oneBrick().hit(155, 121, -100, -100), false);
});

test("ブロック: 壊れたブロックには当たらない", () => {
  const { hit } = oneBrick();
  hit(125, 121, 0, -200);
  assert.strictEqual(hit(125, 121, 0, -200), false);
});

test("ブロック: 1回の判定で壊すのは1個だけ", () => {
  const { bricks, ball } = oneBrick();
  bricks.list.push({ ...bricks.list[0], x: 156 });
  Object.assign(ball, { x: 153, y: 121, vx: 0, vy: -200 });
  bricks.collide(ball);
  assert.strictEqual(bricks.list.filter((b) => b.alive).length, 1);
});

test("ブロック: 配置は40個で画面内に収まり、全破壊でクリアになる", () => {
  const { Bricks } = load();
  const bricks = new Bricks(480);
  assert.strictEqual(bricks.list.length, 40);
  for (const b of bricks.list) assert.ok(b.x >= 0 && b.x + b.width <= 480 + 1e-6);
  assert.strictEqual(bricks.isCleared, false);
  bricks.list.forEach((b) => (b.alive = false));
  assert.strictEqual(bricks.isCleared, true);
  bricks.reset();
  assert.strictEqual(bricks.isCleared, false);
});

test("ブロック: すき間で角に当たったら下へ跳ね返る", () => {
  // 右へ少し進みながら、ブロック右下の角(150,116)に下から当たる
  const { ball, hit } = oneBrick();
  assert.strictEqual(hit(153, 117, 20, -280), true);
  assert.ok(ball.vy > 0, `上向きのまま突き抜ける (vy=${ball.vy})`);
});

test("壁: 左・右・上で反射し、画面内に戻る", () => {
  const { Ball } = load();
  const ball = new Ball(480);

  Object.assign(ball, { x: 7, y: 100, vx: -200, vy: 0 });
  ball.update(0.02);
  assert.strictEqual(ball.x, 6);
  assert.strictEqual(ball.vx, 200);

  Object.assign(ball, { x: 473, y: 100, vx: 200, vy: 0 });
  ball.update(0.02);
  assert.strictEqual(ball.x, 474);
  assert.strictEqual(ball.vx, -200);

  Object.assign(ball, { x: 100, y: 7, vx: 0, vy: -200 });
  ball.update(0.02);
  assert.strictEqual(ball.y, 6);
  assert.strictEqual(ball.vy, 200);
});

// パドル中央は x=240、上端は y=340
function paddleHit(x, y, vy) {
  const g = load();
  const paddle = new g.Paddle(480, 360);
  const ball = new g.Ball(480);
  Object.assign(ball, { x, y, vx: 0, vy });
  ball.bounceOffPaddle(paddle);
  return ball;
}

test("パドル: 中央は真上、端は60度で跳ね返る", () => {
  const center = paddleHit(240, 336, 280);
  near(center.vx, 0);
  near(center.vy, -280);
  assert.strictEqual(center.y, 334);

  const angle = (b) => (Math.atan2(b.vx, -b.vy) * 180) / Math.PI;
  near(angle(paddleHit(280, 336, 280)), 60);
  near(angle(paddleHit(200, 336, 280)), -60);
  near(angle(paddleHit(285, 336, 280)), 60); // 端より外側でも60度が上限
});

test("パドル: 外れた場合と上昇中は反射しない", () => {
  assert.strictEqual(paddleHit(287, 336, 280).vy, 280); // 右に外れる
  assert.strictEqual(paddleHit(240, 333, 280).vy, 280); // まだ届かない
  assert.strictEqual(paddleHit(240, 357, 280).vy, 280); // 通り過ぎた
  assert.strictEqual(paddleHit(240, 336, -280).vy, -280); // 上昇中
});

test("パドル: 画面外にはみ出さない", () => {
  const { Paddle } = load();
  const paddle = new Paddle(480, 360);
  paddle.update(10, -1);
  assert.strictEqual(paddle.x, 0);
  paddle.update(10, 1);
  assert.strictEqual(paddle.x, 400);
});

test("発射: 真上から±30度の範囲で、速さは一定", () => {
  for (const r of [0, 0.5, 0.999999]) {
    const g = load();
    g.box.r = r;
    vm.runInContext("Math.random = () => r", g.box);
    const ball = new g.Ball(480);
    ball.launch();
    assert.ok(ball.vy < 0);
    near(Math.hypot(ball.vx, ball.vy), 280);
    assert.ok(Math.abs(Math.atan2(ball.vx, -ball.vy)) <= Math.PI / 6 + 1e-9);
  }
});

// main.js を画面なしで動かす。操作と表示を外から扱えるようにする
function startGame(setup) {
  const handlers = {};
  let texts = [];
  let frame;
  let now = 0;
  const ctx = new Proxy(
    { fillText: (t) => texts.push(t) },
    { get: (o, k) => o[k] || (() => {}), set: () => true }
  );
  const els = {
    score: {},
    lives: {},
    canvas: {
      width: 480,
      height: 360,
      getContext: () => ctx,
      addEventListener: (type, fn) => (handlers[type] = fn),
      getBoundingClientRect: () => ({ left: 0, width: 480 }),
    },
  };
  const g = load({
    document: { getElementById: (id) => els[id] },
    window: { addEventListener: (type, fn) => (handlers[type] = fn) },
    performance: { now: () => 0 },
    requestAnimationFrame: (fn) => (frame = fn),
  });
  vm.runInContext("Math.random = () => 0.5", g.box); // 常に真上へ発射
  setup?.(g.CONFIG);
  vm.runInContext(read("main"), g.box);

  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      texts = [];
      frame((now += 16));
    }
  };
  step();
  return {
    step,
    press: () => handlers.keydown({ code: "Space", preventDefault() {} }),
    pointer: (x) => handlers.pointermove({ clientX: x }),
    score: () => els.score.textContent,
    lives: () => els.lives.textContent,
    shows: (title) => texts.includes(title),
  };
}

// 発射してパドルを左端へ逃がし、ボールを落とす
function dropBall(game) {
  game.pointer(240); // 前回左端に寄せたパドルを中央へ戻す
  game.step(); // ボールをパドルに追従させてから発射する
  game.press();
  game.pointer(0);
  game.step(300);
}

test("進行: 落とすと残りが減り、0でゲームオーバー、再挑戦で初期化", () => {
  // 列のすき間を避けるため、横幅いっぱいのブロックにする
  const game = startGame((config) => (config.bricks.cols = 1));
  assert.ok(game.shows("READY"));

  dropBall(game);
  assert.strictEqual(game.lives(), 2);
  assert.strictEqual(game.score(), 10);
  assert.ok(game.shows("READY"));

  dropBall(game);
  dropBall(game);
  assert.strictEqual(game.lives(), 0);
  assert.ok(game.shows("GAME OVER"));

  game.press();
  game.step();
  assert.strictEqual(game.lives(), 3);
  assert.strictEqual(game.score(), 0);
  assert.ok(game.shows("READY"));
});

test("進行: 全ブロックを壊すとクリアになる", () => {
  const game = startGame((config) => Object.assign(config.bricks, { rows: 1, cols: 1 }));
  game.press();
  game.step(100);
  assert.strictEqual(game.score(), 10);
  assert.ok(game.shows("CLEAR!"));
});
