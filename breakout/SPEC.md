# ブロック崩し 仕様書

## 1. 概要

ブラウザで動くブロック崩しゲーム。ボールをパドル（操作するバー）で打ち返し、すべてのブロックを壊すとクリア。

- 技術: HTML / CSS / JavaScript（フレームワーク不使用）
- 描画: Canvas（JavaScript で図形を描く HTML の領域）、内部解像度 480×360
- 起動: `index.html` をブラウザで開く（サーバー・ビルド不要）

## 2. ゲーム仕様

### 操作

| 操作 | 入力 |
|---|---|
| パドル移動 | ← → キー / マウス移動 / タッチ移動 |
| 発射・再挑戦 | スペースキー / クリック / タップ |

### ルール

- 残り回数は3。ボールが下に落ちると1減る。
- ブロックは5行×8列（40個）。1個壊すと10点（満点400点）。
- 発射方向は真上から±30度のランダム。
- パドルの端に当たるほど大きな角度で跳ね返る（最大±60度）。
- ボールの速さは常に一定（280ピクセル/秒）。
- 1フレーム（画面の1回の更新）で壊せるブロックは1個。

### 状態遷移

| 状態 | 意味 | 次の状態 |
|---|---|---|
| `ready` | 発射待ち（ボールはパドル上） | 発射操作 → `playing` |
| `playing` | プレイ中 | 落下（残りあり） → `ready` / 落下（残りなし） → `over` / 全ブロック破壊 → `clear` |
| `over` | ゲームオーバー | 開始操作 → `ready`（最初から） |
| `clear` | クリア | 開始操作 → `ready`（最初から） |

## 3. モジュール構成

```
breakout/
├── index.html      画面の構造、スクリプトの読み込み
├── css/
│   └── style.css   レイアウトと配色
└── js/
    ├── config.js   設定値
    ├── paddle.js   パドル
    ├── ball.js     ボール
    ├── bricks.js   ブロック
    ├── input.js    入力
    └── main.js     進行管理とメインループ
```

### 各モジュール

| ファイル | 定義 | 主なメンバー | 役割 |
|---|---|---|---|
| `config.js` | `CONFIG` | `lives`, `paddle`, `ball`, `bricks` | 残り回数、大きさ、速さ、色、得点 |
| `paddle.js` | `Paddle` | `reset`, `update`, `moveTo`, `draw` | 移動（画面外に出ない） |
| `ball.js` | `Ball` | `stickTo`, `launch`, `setDirection`, `update`, `bounceOffPaddle`, `draw` | 移動、壁とパドルでの反射 |
| `bricks.js` | `Bricks` | `reset`, `collide`, `isCleared`, `draw` | 配置、当たり判定と反射 |
| `input.js` | `Input` | `direction`、コールバック `onAction` / `onPointer` | キー・ポインタ入力の受付 |
| `main.js` | 即時実行関数 | `update`, `draw`, `loop`, `restart`, `updateStatus`, `drawMessage` | 状態、スコア、残り回数の管理 |

### 依存関係

ES モジュール（`import` で読み込む方式）は使わず、`<script>` タグで順に読み込んでグローバルに共有する。**読み込み順は変えないこと。**

```
config.js → paddle.js → ball.js → bricks.js → input.js → main.js
```

- `paddle.js` / `ball.js` / `bricks.js` は `CONFIG` を参照する。
- `main.js` は上記すべてのクラスを生成して使う。
- `input.js` は他のモジュールを参照せず、コールバック（呼び返される関数）で `main.js` に通知する。

## 4. 処理の流れ

`requestAnimationFrame`（画面更新に合わせて処理を呼ぶ仕組み）で、毎フレーム次を実行する。

1. 経過時間を計算（上限は約0.033秒。タブ切り替え後の急な移動を防ぐ）
2. 更新（`ready` と `playing` のときのみ）
   - パドルを移動
   - `ready` ならボールをパドルに乗せて終了
   - ボール移動 → パドル反射 → ブロック判定 → 落下判定
3. 描画: ブロック → パドル → ボール → 状態メッセージ

## 5. 設定の変更

難易度などは `js/config.js` の値を変更する。

| 項目 | 現在値 |
|---|---|
| `lives` | 3 |
| `paddle.width` / `paddle.speed` | 80 / 420 |
| `ball.radius` / `ball.speed` | 6 / 280 |
| `bricks.rows` / `bricks.cols` | 5 / 8 |
| `bricks.point` | 10 |

注意: 画面の「残り」の初期表示は `index.html` にも `3` と書かれているが、起動時に `CONFIG.lives` の値で上書きされる。
