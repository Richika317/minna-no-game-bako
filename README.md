# みんなのゲーム箱

スマホでみんなで遊ぶパーティーゲーム集。ビルド不要のHTML / JavaScriptです。

- **ひとりで遊ぶ**：コンピュータ戦（1〜7人、強さ3段階）
- **マルチプレイ**：部屋一覧から入る、または部屋を立てる（最大12人）。リンク、QRコード、部屋番号でも参加できます
- **ゲームの決めかた**：投票（同数なら抽選）、ランダム、最初に選ぶ
- **顔写真**：マルチプレイの名前の横から選べます。端末の中で小さく切り抜き、部屋のデータとして送ります。リポジトリには入りません。部屋を出るか接続が切れると、部屋から消えます
- **友だちの顔**：端末にある友だちの写真を12人まで登録すると、対戦中に乱入します。端末に保存し、マルチプレイでは同じ部屋の人にだけ送ります。リポジトリには写真を入れないでください
- **友だちの乱入**：対戦中、幕間、待合室、結果画面に、参加者の顔が不意打ちで出てきます（`games/ikinokori/cameo.js`）
- **設定**：BGMと効果音の音量

## ゲーム

1. **いきのこり5秒**：約5秒のミニゲーム116種類が次々に出ます。真顔のナレーションでオチがつき、曲もゲームごとに変わります。ハートは4つで、4回ミスしたら脱落。4回戦ごとに速くなり、最後の1人が優勝です。脱落した人は、残っている人におじゃまを送れます。

## Firebaseの設定（マルチプレイに必要）

1. [Firebaseコンソール](https://console.firebase.google.com/)でプロジェクトを作る
2. **Authentication** の「ログイン方法」で **匿名** を有効にする
3. **Realtime Database** を「ロックモード」で作る
4. Realtime Database の「ルール」に `database.rules.json` の中身を貼って公開する
5. 「プロジェクトの設定」でウェブアプリを追加し、表示された `firebaseConfig` を `config.js` に入れる（`databaseURL` が入っていることを確認する）

`firebaseConfig` は公開しても問題ない識別情報です。データは `database.rules.json` のルールで守ります。

## 手元で動かす

```
python3 -m http.server 8123
```

- http://localhost:8123/ … 通常
- http://localhost:8123/?net=local … Firebaseなしで、同じブラウザのタブどうしで対戦（確認用）

テスト：`node --test`（進行と全ミニゲームの自動プレイ）、`python3 tests/flow.py`・`touch.py`・`photo.py`（画面の通し。Playwrightが必要）

## 公開する

`python3 tools/stamp.py` を実行してからコミットし、`main` にpushするとGitHub Pagesに反映されます。版番号が変わるので、遊ぶ人の画面も次に開いたときに新しくなります。

## ゲームを足す

`games/<id>/index.js` を作り、`games/index.js` に1行足すと、選択画面、投票、ランダム、CPU戦に並びます。書き出す形は `games/ikinokori/index.js` を見てください。

| 項目 | 役割 |
|---|---|
| `id` `title` `tag` | 名前と一言説明 |
| `newMatch(uids, seed, at)` | 対戦の最初の状態（`phase: 'play'` と、参加者をキーにした `lives` を含む） |
| `mount(root, ctx)` | 画面を作り、片づける関数を返す。決着したら `match.phase` を `'end'` にする |
| `ranking(match)` `unit(row)` | 結果画面の順位と、右側に出す文字 |
| `cover(c, t)` | 選択画面に流す絵（360×560） |

## ミニゲームを足す（いきのこり5秒）

`games/ikinokori/more/kit.js` に遊び方のしくみ（タップ、連打、運ぶ、なぞる、数えるなど25種類）があります。`more/a.js` や `more/b.js` に `g(id, お題, ヒント, しくみ, 絵, { o: 成功のオチ, n: 失敗のオチ, m: 曲, s: 音 })` を1つ足すと、自動で出題とテストの対象になります。

## 制限

判定は各自の端末で行うため、改造による不正は防げません。知り合いどうしで遊ぶ想定です。

BGMは、著作権の切れたクラシックや唱歌の自作アレンジと、自作曲です。効果音はすべてCC0の素材です（一覧は [audio/CREDITS.md](audio/CREDITS.md)）。`vendor/qrcode.js` は QR Code Generator for JavaScript（Kazuhiko Arase、MIT License）です。
