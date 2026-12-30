// メモのデータ。追加するときは { } のかたまりを1つコピーして書き換える。
//   category: 分類(新しい名前を書くと、絞り込みボタンが自動で増える)
//   title   : 見出し
//   body    : コピーされる本文。` `(バッククォート)で囲むと改行できる
//             本文に ` や ${ を書く場合は、直前に \ を付ける
//             \ そのものは \\ と2つ書く
//   tags    : 検索用のキーワード
const MEMOS = [
  {
    category: "AIプロンプト",
    title: "コードレビュー依頼",
    body: `あなたは経験豊富なソフトウェアエンジニアです。
次のコードをレビューしてください。

# 観点
1. 不具合になりそうな箇所
2. セキュリティ上の問題
3. 読みやすさの改善点

# 出力形式
重要度(高・中・低)、該当箇所、理由、修正案を表にしてください。

# コード
(ここに貼り付け)`,
    tags: ["レビュー", "品質"],
  },
  {
    category: "AIプロンプト",
    title: "議事録の要約",
    body: `次の会議メモを要約してください。

# 出力形式
- 決定事項
- 宿題(担当者・期限)
- 未決事項

メモに書かれていないことは推測せず、「記載なし」としてください。

# 会議メモ
(ここに貼り付け)`,
    tags: ["要約", "会議"],
  },
  {
    category: "SQL",
    title: "重複データの抽出",
    body: `SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY cnt DESC;`,
    tags: ["SQL", "重複", "GROUP BY", "調査"],
  },
  {
    category: "AWS",
    title: "S3 へのフォルダ同期",
    body: `# --dryrun で対象を確認してから、外して実行する
aws s3 sync ./local-folder s3://bucket-name/prefix/ --dryrun`,
    tags: ["S3", "CLI", "アップロード"],
  },
  {
    category: "Git",
    title: "直前のコミットの取り消し(変更は残す)",
    body: `# push 前のコミットに使う
git reset --soft HEAD~1`,
    tags: ["コミット", "取り消し", "reset"],
  },
];
