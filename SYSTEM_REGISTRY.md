# STEPシステム資産管理台帳

最終更新: 2026-12-30
正式な資産管理ポータル: https://stepkobetsu-hub.github.io/step-system-registry/  
管理リポジトリ: https://github.com/stepkobetsu-hub/step-system-registry  
公開ブランチ: `main`（GitHub Pages、リポジトリ直下）

## STEP配信システムの ChatGPT 連携（2026-11-29）

- 状態: 実装レビュー待ち。本番反映・ChatGPT 接続は準備中。 [配信システムの実装 PR #11](https://github.com/stepkobetsu-hub/step-message-center/pull/11)
- 対象: STEP 共通認証で認可されたスタッフによる授業未到着連絡。校舎と氏名で照合し、開始時刻・本文・マスク済み宛先・配信経路を表示して、明示承認後に送信する。
- 構成: 非公開 GPT の Actions、Cloudflare Workers、既存の Apps Script と配信経路、アクセス制限付き監査シート。同じ生徒・授業の重複送信を防止する。
- 本番反映時は現行 GAS の Postmark 分岐を保持して差分を適用し、架空データの環境で照合・承認・送信経路を検証する。鍵・トークン・監査保存先の識別子は台帳に記録しない。 [接続・運用手順](https://github.com/stepkobetsu-hub/step-message-center/blob/a73319f7e50242ba69a23ebd42460e1de67ad81c/docs/chatgpt-nonarrival.md)

## STEP配信とBrevo有料契約終了の確認（2026-11-08）

> **【重要・未完了／2026年11月12日 午前7時までの要確認】** Brevo Starterの有料契約は解約予約済み。Postmarkの実送信は確認できているが、本番Apps Scriptの全送信経路・Brevoへのフォールバック・予約配信トリガーを未確認。**GitHubに残る旧 `Code.gs` を本番Apps Scriptへ上書きしないこと。** 本番コードと設定を保護して、未到着・特訓・自由記述・添付・予約配信・不達通知の各経路を確認する。**この記録は本番設定の変更完了を意味しない。**



- Brevo Starterの月額契約について、利用者が解約予約を確定。終了予定は **2026-11-12 07:00 JST**。Brevoアカウントは削除しない。
- 「入退室ログ２」の送信履歴で、STEP配信の未到着通知について **2026-11-07にPostmark経由の配信完了**（神領校・大手町校）を確認。「特訓部屋のお知らせ」は2026-10-28・10-29にPostmark経由で配信完了。入退室通知も2026-11-07にPostmark経由の配信完了。
- GitHubの旧 `Code.gs` はMAILAPP/BREVO送信方式を保持しており、本番Apps Scriptへ導入された `PostmarkMessageCenter.gs` と未同期。**GitHubの旧GASを本番へ上書きしない。**
- 本番Apps Scriptの全宛先のPostmark使用、Brevoフォールバック、予約送信、実際の設定値・デプロイは直接確認できていない。2026-11-12の契約終了前に本番Apps Scriptで照合する。今回は本番コード・設定・デプロイを変更していない。
- 検証根拠、復旧上の注意点、未確認事項の記録: [2026-11-08 STEP配信・Brevo/Postmark移行確認](docs/step-message-brevo-postmark-review-20261108.md)

## Postmark導入と利用量（2026-10-28）

Yahoo宛ての生徒QR入退室・STEP配信通知をPostmarkに移行。本番QR v96／配信v63、既存URL維持。無料100通／月、アプリは累計90試行（8使用・残82、20:52確認）。実績から月110〜150通程度の見込みで、全件継続には有料化の可能性が高い。課金変更は未実施。詳細は [導入・検証・契約・バックアップ・復旧記録](docs/postmark-rollout-20261028.md)。

## 台帳画面の検索（2026-09-28）

- 画面上部の「すべて」と表示されていた調査状況の絞り込みを削除し、「カード検索」と「タイトル・説明・詳細を検索」を設置。左メニューの「カードを検索」は継続。
- カード検索と左メニューはカード名を対象とし、詳細検索はカード名・説明・登録項目を対象とする。分類・状態の絞り込み、および「検索をクリア」は維持。
- 漢字・ひらがな・カタカナ・ローマ字を照合する。漢字の読みへの変換は台帳で使う主要な語の登録辞書に基づくため、未登録の漢字語の読みは検索対象に含まれない。
- ２つの新しい検索窓は、通常の入力欄より約30％高い55pxに設定。左メニューの検索窓は従来の高さを維持。
- 「○件表示」は「すべてのカード」のすぐ右へ移動。「要調査 ○件（未完了 ○件）」は同じ行の右端へ移動。元の専用行をなくしてカード一覧を上に詰めた。
- 半角・全角スペースで区切った語はすべてを含むカードを検索する。例：「生徒 検索」「検索　生徒」「seito kensaku」。空白なしの「生徒検索」は従来どおり連続した語として扱う。
- 実装：`index.html`、`registry-search.js`。関連自動テスト17件成功。GitHub Pagesへの公開・更新ファイルの配信を確認済み。

この文書にはAPIキー、パスワード、秘密鍵、セッショントークン、LINE利用者IDを記載しない。台帳は公開GitHub Pagesと同じ公開情報を表示するためログイン不要。送信・編集などの管理操作は台帳から分離し、各システム側で権限確認を維持する。

## 講師LINE通知・連絡（2026-09-13最終構成）

- **「コマ数報告してない連絡」**は、QR出勤済みで当日の授業コマ数報告がない講師へ22:10ごろ自動通知する既存システムとして継続する。講師自身のLINE登録ページ `teacher_line_register.html`、既存Apps Script「講師授業報告LINE通知」、Google Sheet「講師LINE通知管理」はこの自動通知で引き続き使用する。
- **「LINE講師連絡システム」**は2026年9月13日に再構築。管理者・スタッフがLINE登録済み講師を検索・選択し、文章または画像を個別／複数送信する手動連絡システム。
- 本番画面: https://stepkobetsu-hub.github.io/step-form/teacher_line_contact.html
- GitHub正本: `stepkobetsu-hub/step-form` の `teacher_line_contact.html` と `teacher_line_contact_v3.js`。
- 送信基盤: GitHub Pages＋Supabase Edge Function `line-teacher-api`＋Postgres＋Supabase Storage＋LINE Messaging API。旧Apps Script手動送信経路は使用しない。
- 講師一覧: 通常起動は端末キャッシュを即表示し、Supabaseの同期済み一覧で更新する。講師マスター全体を毎回読まないため高速。
- **「講師情報を強制更新」**はSupabaseに登録済みの講師について、講師マスターのC列=よみ、D列=在籍（`1`のみ表示）、R列=教室を更新する。新規LINE登録者をSupabaseへ追加する機能はない。
- LINE登録情報は非公開のGoogle Sheet「講師LINE通知管理」からSupabase `line_teacher_recipients` へ、別の定期照合で未反映分を補う（2026年9月23日設定、約1時間ごと）。登録ページで本人確認とLINE登録を完了し、講師マスターD列が`1`であることが前提。反映は即時ではない。既存アプリの通常操作とは別経路。
- 検索: 講師番号、漢字氏名、ひらがな、カタカナ、ローマ字、教室絞り込み。
- 送信: LINE Messaging APIの実成功応答を確認できた場合だけ「送信しました」と表示する。結果は `line_teacher_send_logs` に保存する。
- 送信履歴: 一覧では「送信内容を見る」を表示し、押すと送信本文を展開する。画像付き送信では送信画像も同時に表示する。画像のみの場合は「文章なし（画像のみ送信）」と画像を表示する。
- 画像: JPEG/PNG 1枚。ブラウザ側でLINE送信用に縮小・圧縮し、Supabase Storage経由で送信する。旧Google Drive画像一時保存方式は廃止。
- スタッフ認証: 初回に既存の講師番号・パスワードで権限確認し、その後は新システム専用セッションを保持する。**利用者が上部の「ログアウト」を自分で押さない限り、日数経過だけを理由にスタッフ確認画面へ戻さない。**
- LINEチャネルアクセストークンは初回だけ設定し、サーバー側の非公開設定に保存する。アクセストークン・LINE利用者ID・セッショントークンはGitHub・公開画面・本台帳へ記載しない。
- 現行Supabaseテーブル: `line_teacher_recipients`、`line_teacher_send_logs`、`line_teacher_private_config`、`line_teacher_staff_sessions`。
- 旧実装は整理済み。step-formから旧Apps Script連絡コード、V1/V2、固定講師スナップショット、応急送信JS、旧テストを削除。途中で作ったSupabase `line-teacher-send`、`line-teacher-auth`、`probe-line-gas` はHTTP 410を返す廃止エンドポイントへ変更し、現行は `line-teacher-api` のみを使用する。
- 2026年9月13日、利用者による新構成でのLINE送信成功を確認済み。
- 詳細: `docs/line-teacher-contact-rebuild-20260913.md`

### 新規講師7093と名札の対応（2026-09-23～24）

- 甲斐ゆりな先生（7093）は講師マスターD列「在籍」が空欄だったため`1`へ設定。Q列の名札用QR識別値も7093に対応する値を確認。名札画面で検索できる状態となり、長い氏名は文字数に合わせて苗字の文字サイズを下げる表示をSites v14へ公開した。
- 本人のLINE登録は管理シート「講師LINE連携」の1001行目に保存されていた。一覧取得を1000行で止めると見落とす。LINE利用者IDそのものは台帳に掲載しない。
- LINE講師連絡システムのSupabase一覧には当初7093が存在せず、`forceRefresh`も既存行の講師マスター情報しか更新しなかった。登録シートとマスターを照合して7093を追加し、利用者が表示・利用できることを確認した。
- 今後は講師マスターで在籍`1`を設定し、本人が6桁のメール確認番号でLINE登録を完了すると、定期照合が登録シートの最終行まで確認し、未反映またはLINE連携先が変わった講師だけをSupabaseへ追加・更新する。照合では講師コードと講師マスターの在籍・氏名・よみ・教室を確認し、秘密情報を通知へ載せない。
- 9月23～24日の照合では有効な登録26人とSupabase26人が一致し、差分なし。次の新規登録が実際に自動反映されるまで、新規追加の動作は未検証。表示されない場合は本人登録完了、マスターD列、登録シートの最終行、定期照合の実行結果を順に確認する。

## 登録システム

| 正式名称 | 状態 | 利用者向け本番URL | リポジトリ | 本番ブランチ | ソース・主要ファイル | 管理 | 更新方法 | 本番確認日 | 旧版・試作版との区別 |
|---|---|---|---|---|---|---|---|---|---|
| 入試過去問題 | 本番使用中（先生・講師向け） | https://stepkobetsu-hub.github.io/seiseki-kanri/#entranceExamCard | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `index.html` | 公立：愛知全県模試の過去問サイト、私立等：Google Drive（共有権限で制御） | スタッフ用アプリのカードから閲覧 | 2026-12-27（リンク追加） | [公立高校入試の過去問題](https://zenkenmoshi.jp/past-exam/)。既存の定期テスト過去問保管DB・スキャン機能とは別。塾生アプリには追加しない。 |
| STEPスキャナー（Android） | 配布中 v2.0.7 | https://drive.google.com/file/d/15nAr6bri2P6QdwMCVM4LdWRqeeIukXGD/view?usp=drivesdk | [スタッフ用アプリ](https://stepkobetsu-hub.github.io/seiseki-kanri/#stepScannerAndroidCard)・所有者の保存済みソース | v2.0.7／versionCode 27 | STEP-Scanner-source-v2.0.7.zip | Android／Google Drive（指定アカウント） | 既存アプリを削除せず同じ署名のAPKを上書き。配布ファイルはDriveの所有者限定アクセスを維持 | 2026-12-31 | PDF化、ページ拡大、回転・切り抜き、撮り直し差し替え・再命名・元PDF上書き保存、複数選択・ページ単位PDFダウンロード・一覧からの共有・ダウンロード・リネーム・一括削除、下書き、店名・税込合計の自動命名・タイトル進捗表示・Drive保存。過去問スキャナーとは別。署名・命名33件・命名ポリシー15件・進捗表示14件・レシート金額復元27件・店名広告判定10件・一覧操作16件・店舗横断22件・ページ抽出12件・撮り直し28件のテスト、選択ページPDF出力検証・Drive配布ファイルのMD5一致確認。v2.0.1でセリア775円の金額欠落報告あり。v2.0.2で金額欄の拡大・内税と決済額の照合を追加。v2.0.3で吉野家489円の読み取り成功を利用者確認。v2.0.4で店舗横断の命名、均一な選択ボタン高さ、ページ単位のPDFダウンロードを追加。v2.0.5は選択ページの再撮影・差し替えと名前再読み取りに対応。v2.0.6は元のDriveファイルID・親フォルダ・元PDFのMD5等を照合して同じPDFを上書き更新し、別ファイル保存も維持。税抜対象額・税額・小計・決済額による外税の合計復元を追加（welcia 1632円の文字列を含む8件、上書き対象照合9件のテスト）。v2.0.7は詳細・共有画面での名前編集を元のDrive PDFに即時反映（名前変更時のページ変更保持等9件のテスト）。実機での撮り直し・新OCR・ページダウンロード・Driveリネーム・元PDF上書き保存・詳細画面リネームは確認待ち。 |
| CamScanner → Google Drive コピー | 要確認（自動コピー未稼働） | https://www.camscanner.com/file/recent | [step-system-registry](https://github.com/stepkobetsu-hub/step-system-registry) | `main`（台帳と導線のみ） | `camscanner-card.js`、[運用メモ](docs/camscanner-drive-copy.md) | CamScanner Web版＋指定Google Driveフォルダー | 台帳の「今すぐコピーを依頼」で依頼文をコピーし、既存チャットへ貼り付け・送信。直接実行APIは未接続 | 2026-10-27（台帳カード・導線追加） | [保存先](https://drive.google.com/drive/folders/1ghAxiQ4uObE3DoEJsTJCNL9KzL1j_ADJ)。定期実行でBrowser機能を利用できず停止。自動コピーの成功は未確認。原本を残す |
| STEP広報窓口 | 本番公開・週次連携設定済み | https://step-publicity-desk.mintcocoajasmine.chatgpt.site | ChatGPT Sites管理ソース＋[運用・保守記録](docs/step-publicity-desk-20261007.md) | Sites公開版14（台帳記録は `main`） | `app/desk.tsx`、`lib/desk-store.ts`、`app/api/`、`app/mcp/route.ts`、D1 | 共通講師ログイン・権限3以上＋Sites Worker＋D1／個人別既読 | 毎週月曜08:00（日本時間）に教室報告・AI転送依頼・制作要望を読み、提案・原稿・結果を保存。窓口はSitesで同じURLに公開 | 2026-10-13 | Blogger2種と個別指導神領のGoogleビジネスは予約公開。Instagram・Facebookは下書きまで。大手・プログラミング3プロフィールは未接続。Wix独立TOPICSは原稿準備。掲載ページ・公開投稿の直通ボタン、話題の訂正／削除、画像対応経路での写真／イラスト標準を追加。提案を別枠表示・ChatGPT相談欄と直通を追加。詳細は運用・保守記録を参照 |
| STEPシステム資産管理台帳 | 本番使用中（2026-09-28検索改善） | https://stepkobetsu-hub.github.io/step-system-registry/ | [step-system-registry](https://github.com/stepkobetsu-hub/step-system-registry) | `main` | `index.html`、`registry-search.js`、`SYSTEM_REGISTRY.md` | GitHub Pages＋STEPスタッフ認証＋台帳共有設定 | 本リポジトリの`main`へ反映し、Pages公開と検索結果を確認 | 2026-09-28 | 旧調査状況セレクトを削除し、カード名専用と詳細を含む検索窓を追加。左メニュー検索を保持。主要な漢字語の読み・かな・ローマ字、および「生徒 検索」のようなスペース区切りの複数語AND検索に対応。詳細は本書「台帳画面の検索」を参照 |
| STEP 教室ビデオ通話 | **本番使用中（Fire APK v0.3.9・固定release署名）** | https://stepkobetsu-hub.github.io/step-system-registry/classroom-video-install.html<br>**インストール用QR:** https://stepkobetsu-hub.github.io/step-system-registry/images/classroom-video-install-qr.png<br>**固定APK:** https://github.com/stepkobetsu-hub/step-system-registry/releases/download/classroom-video-fire/STEP-Classroom-Video-Fire.apk<br>**本番Worker:** https://step-classroom-video.stepkobetsu.workers.dev/ | [step-system-registry/classroom-video](https://github.com/stepkobetsu-hub/step-system-registry/tree/main/classroom-video) | `main` | `classroom-video/public/`、`classroom-video/src/`、`classroom-video/android/`、固定GitHub Release APK | Cloudflare Worker／Durable Object／Realtime TURN＋Fire APK | **固定APKをインストールして初回起動するだけで端末固有IDとcredentialを自動登録。** 端末別設定QR、端末ID、長いトークンの入力は不要。既存端末も上書き更新時に新方式へ自動移行 | 2026-10-03 | 2026-10-03、利用者からPR #97・71a4ba0cfc01577db0bfb6685aad6ab2e82097d8の本番デプロイ完了報告。Version ID f5ee149a-6e22-4094-a770-7f631485490d。122テスト、型チェック・dry-run成功、公開5ファイル一致、既存URL・Durable Object・Secrets維持。携帯の休止解除、全接続先表示、選択画面拡大、不要端末のブラウザ内非表示・再表示、接続中青／非表示灰を反映。自動接続アラームなし、手動呼び出し音は維持。起動応答は映像未確認と表示。双方向映像・終了後復帰・最新版UIの実機確認は未報告。 [更新・引継ぎ記録](docs/classroom-video-history-20261002.md) |
| デジタルカレンダー | 本番公開中（Sites版54・Fire 7／Windows 10・11） | https://fire-digital-calendar.mintcocoajasmine.chatgpt.site | ChatGPT Sites管理ソース＋[step-system-registry/windows-calendar](https://github.com/stepkobetsu-hub/step-system-registry/tree/main/windows-calendar) | `main` | ChatGPT Sites管理ソース、`dist/`一式、`dist/server/index.js`、`scripts/build-worker.mjs`、Windows版の検証用ソース | ChatGPT Sites Worker＋Googleカレンダー閲覧専用Apps Script連携 | Web版はSites管理ソースを更新し、Workerを再生成して新版を公開。更新番号を上げ、Fire 7実機で予定・点・ヘッドラインを確認。WindowsはEdgeのサイトアプリを使用 | 2026-09-23 | 更新54。FireからGoogleへ直接接続せず、同一サイト内APIを経由。応答を45秒まで待ち、更新失敗時は既存予定を保持する。Fire 7実機で復旧確認済み |
| 子供用の時間制限アプリ | 本番使用中 | https://smartphone-time-manager-download.mintcocoajasmine.chatgpt.site/ | [smartphone-time-manager](https://github.com/stepkobetsu-hub/smartphone-time-manager) | `main` | Androidアプリ `project/app/src/main/`、保護者用Web管理画面、ChatGPT Sites Worker、D1設定DB | Jelly 2（Android 11）＋パソコン／Pixel 9aのブラウザ＋ChatGPT Sites＋D1 | Android変更はGitHub `main`へ反映してAPKを自動ビルド。保護者用管理画面と接続版APKを同じSites URLへ公開し、Jelly 2へ上書き更新 | 2026-09-14 | Family Link／Kidsloxが利用できなかったため作成した専用アプリ。設定画面は保護者PINで保護し、アプリを離れるたび再認証。秘密値・暗証番号・端末接続トークンは台帳へ記載しない |
| プリント書き込み消去・再印刷 | 本番 | https://stepkobetsu-hub.github.io/print-handwriting-cleaner/ | [print-handwriting-cleaner](https://github.com/stepkobetsu-hub/print-handwriting-cleaner) | `main` | `public/index.html`、`public/app.js`、`public/styles.css`、`src/index.ts` | GitHub Pages＋ブラウザ内画像処理。画像は端末外へ送信・保存しない | `main`へ反映後、Pagesの公開とスマホ撮影・処理前後比較・A4印刷を確認 | 2026-09-09 | Issue #36。印刷内容の再生成を行わず、色・輝度・局所構造から手書き候補だけを復元。3段階強度、手動仕上げ、縦横自動判定を備える |
| キリバリー（問題切貼アプリ） | 本番公開中（スマートフォン対応・PWA） | https://step-cut-paste.mintcocoajasmine.chatgpt.site | ChatGPT Sites管理ソース | Sites管理 | dist/index.html、dist/app.mjs、dist/manifest.webmanifest、dist/icons/icon-192.png、dist/icons/icon-512.png | ChatGPT Sites＋PWA | 撮影・スキャンPDF化・切り抜き・A4配置・PDF出力。ホーム画面名「キリバリー」、サブタイトル「問題切貼アプリ」、ホーム画面アイコンを設定。ホーム画面追加QR：[QR画像を開く](https://api.qrserver.com/v1/create-qr-code/?size=600x600&ecc=H&data=https%3A%2F%2Fstep-cut-paste.mintcocoajasmine.chatgpt.site) | 2026-11-13 | 教材を撮影してその場でスキャンPDF化する問題プリント作成アプリ。スタッフ用アプリに「キリバリー」カードを追加。 |
| 仕訳・経理：URL管理 | 本番使用中（Apps Script v49・Supabase日常表示） | https://script.google.com/macros/s/AKfycbzPMsfBR4XkOqqQJrt-JCc-ALjI7Pha2XEq80DVtyd3-OCBRwdMbuDUq_vmL57yMhql7A/exec | [step-system-registry/accounting-login-app](https://github.com/stepkobetsu-hub/step-system-registry/tree/main/accounting-login-app) | `main` | Apps Script編集プロジェクト、Google Sheet「経理ログイン管理マスター」、Supabase `accounting_app_snapshot`／Edge Function `accounting-data-runtime-v1` | Google Apps Script＋Google Sheet（正本・バックアップ）＋Properties（パスワード）＋Supabase（表示用スナップショット）＋中央権限確認 | 通常表示は認証済みセッションでSupabaseから44件を一括取得。追加・変更・削除・並べ替えはSheetを先に保存し、Supabaseへ同期。同期失敗時は次のApps Script取得でSheetから再同期 | 2026-10-27 | Apps Script v49。パスワード・認証情報はSupabaseへ保存せず、既存認証・権限確認を維持。一般クライアントのDB直接アクセスは禁止。GitHub保管ソースは本番Apps Scriptとの差分確認後に同期する |
| 生徒マスタ | 本番使用中 | https://stepkobetsu-hub.github.io/touroku/touroku.html | [touroku](https://github.com/stepkobetsu-hub/touroku) | `main` | `touroku.html`、Google Sheet `☆マスタ`、関連Apps Script | GitHub Pages＋Apps Script＋Google Sheet | `touroku/main` と既存Apps Script・Sheetの整合を確認して更新 | 2026-09-27 | 公式LINEリッチメニューから現行利用している「生徒・保護者登録」を利用者向け本番入口として確定 |
| ステップ＆ゴール進捗管理 | **V3本番稼働中（D1直保存・旧進捗復元済み・グラフ高速化）** | https://step-progress-api.stepkobetsu.workers.dev/ | [foresta-step-progress](https://github.com/stepkobetsu-hub/foresta-step-progress) | `codex/homework-status-root-cause`（現行本番）／`agent/step-progress-v3-implementation`（V3基礎） | `cloudflare/src/v3.ts`、`cloudflare/src/dashboard.ts`、`cloudflare/src/summary.ts`、`cloudflare/scripts/apply-v3-autosave.mjs`、`cloudflare/scripts/apply-v3-homework-display-fix.mjs`、D1 V3テーブル、`apps-script/code.gs`、`tests/all-grade-student-login.test.mjs` | GitHub＋Cloudflare Worker＋D1 `step-progress-db`＋Google Apps Script。通常保存はD1直保存。旧Supabaseは復元元として保全 | 1320で最小確認。代表5名を旧スクショと本番APIで照合。田中1100のグラフAPIを3回実測（0.756秒／1.026秒／0.862秒）し、グラフ取得開始を前倒し。利用者実画面で高速化を確認。生徒認証は `getLastRow()` で生徒マスタ最終行まで自動参照し、固定行上限を使用しない | 2026-09-27 | 現行Version `b6ed5627-f360-4ba2-8e09-92e9d5d71340`。直前Version `fb49bfc7-73e9-4361-84ef-ef07768d1c27`。V3直前旧版 `7b84a8f6-3b25-4052-ab32-f02d6af55a51`。詳細 `docs/learning-progress-v3-stabilized-20260822.md`。2026-09-27 生徒共通ログインを小1～小6・中1～中3・高1～高3へ拡張。生徒1331 / fuku で本番ログイン成功、学年小1、共通セッション成功、STEP塾生アプリでQR登録=true／QRデータ `STEP-1331`／ポイント `1 pt` を確認。本番GAS v92（https://script.google.com/macros/s/AKfycbwu8lfhiH3_7m4ogHNtbgeo3ehx_VBMnt1mPXsvIlL_kMSpxFdrRD4rO_I6q_JUXIWHmg/exec）。回帰テスト追加、対象11件成功。変更コミット `5c223727130d20104256e1c5cf121f5a1265965f`。全テストには今回と無関係な既存失敗6件が残存。 |
| フォレスタ進捗管理 | **V3本番稼働中（管理者一覧高速化・テスト範囲同期保存）** | https://stepkobetsu-hub.github.io/foresta-progress-v2/ | [foresta-progress-v2](https://github.com/stepkobetsu-hub/foresta-progress-v2) | `main`（本番 `f6e138a455e6ca2b8e36c0ff04c9c9d3a405815f`） | `app.js`、`config.js`、`apps-script/Code.gs`、Supabase Edge Functions `foresta-runtime-v3` / `foresta-timetable-sync`、`foresta_v3_*` テーブル | GitHub Pages＋Supabase V3 Runtime v8＋Apps Script v20＋旧Google Sheet（ロールバック・ミラー用） | 通常読込はSupabaseスナップショット、通常保存はmutation queue。ただし管理者の `saveRange` は信頼性優先でGAS同期保存とし、実保存完了後だけ画面を閉じる。queuedを完了扱いせず、直列latest-wins、selector/testId整合性、旧キュー再適用拒否を実装。`?legacy=1` は旧GAS経路 | 2026-09-01 | 緊急時のみ `https://stepkobetsu-hub.github.io/foresta-progress-v2/?legacy=1` を使用。 PR #12をmainへマージ。Apps Script v20→Runtime v8→stale cleanup migration→Pages run 33500353501（#475）の順で本番反映。旧saveRangeはcancelled_stale 66件、mirrored 253件、再試行対象0件。`npm test` 全件成功、GAS health・公開app.jsを確認。詳細 `docs/foresta-progress-v3-production-20260831.md` |
| 定期テスト進捗管理 | 本番 | https://beautiful-blini-37eee7.netlify.app/ | 要確認 | 要確認 | 公開Webアプリ（詳細要確認） | 要確認 | 正本確認後に更新 | 要確認 | 既存登録を維持 |
| スタッフ用アプリ | 本番使用中 | https://stepkobetsu-hub.github.io/seiseki-kanri/ | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `index.html`、`gas_code.js` | GitHub＋Apps Script | GitHub Pagesを更新し、GAS変更時は既存デプロイを更新 | 2026-07-22 | `index.html` はスタッフ用ポータル。成績管理の直接入口ではなく、成績管理へ入る場合は `admin.html` へ進む |
| 成績管理 | **Supabase完全移行準備完了（管理者Runtime本番稼働・画面切替PR確認待ち）** | **講師・管理者用:** https://stepkobetsu-hub.github.io/seiseki-kanri/admin.html<br>**生徒用:** https://stepkobetsu-hub.github.io/seiseki-kanri/juku_app.html | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main`（生徒用PR [#14](https://github.com/stepkobetsu-hub/seiseki-kanri/pull/14)反映済み／管理者用PR [#16](https://github.com/stepkobetsu-hub/seiseki-kanri/pull/16)未マージ） | `admin.html`、`juku_app.html`、Edge Functions `seiseki-runtime-v1` / `seiseki-admin-runtime-v1`、Supabase migrations、Google Sheetミラー | GitHub Pages＋Supabase Edge Functions＋Postgres/RLS＋Google Sheet非同期ミラー | 生徒・管理者ともSupabaseを正本経路とし、書込はmutation IDで冪等化。管理者APIはSTEP職員セッションをサーバー側で再検証し、権限2・3・4だけを許可。ミラー失敗は永続キューから順序保証付きで再試行 | 2026-10-12（生徒名簿・画面変更） | 稼働プロジェクト `wisedgcgwaebtkprdhth`。管理者Runtime v6とDB移行は本番反映済み。生徒337、成績180、通知表126、志望校14、学校6を移行・重複排除済み。1320でE2E確認後、テストデータを復元。画面切替はPR #16のレビュー・マージ後にmainへ反映 2026-10-12：生徒名簿の操作・印刷を更新。詳細は本書「成績管理・生徒情報検索：生徒名簿の操作と印刷」を参照。 |
| 面談メモ | 本番使用中 | https://stepkobetsu-hub.github.io/seiseki-kanri/meeting_memo.html | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `meeting_memo.html`、`meeting-memo.webmanifest`、`classroom_reports.html`、`assets/js/classroom-reports.js`、成績管理共通GAS・Supabase報告API | GitHub Pages＋Apps Script＋STEP配信システム生徒検索情報 | Pages更新。検索索引は同一Pages内を先に読み込み、STEP配信システムの最新フリガナを非同期で補完。GAS変更時は成績管理への影響も確認 | 2026-11-03 | 画像ビューア（左右回転・拡大縮小・100％・画面フィット・ドラッグ移動）公開済み。添付機能公開済み：面談本文へ写真・PDFを最大5点・各10MBまで添付し、生徒情報検索・面談・管理画面の本文下に名前とアイコンを表示する。非公開Storageと既存講師・校舎権限を使用。2026-11-03に本人承認のもと公開。 立体感と押し込む動きのある「良い事や行事予定」、報告から「AIへ転送」、写真・PDF、確認付き削除、専用ホーム画面アイコン・追加案内。[報告仕様](https://github.com/stepkobetsu-hub/seiseki-kanri/blob/main/docs/classroom-reports-20261007.md)。漢字・ひらがな・カタカナ・ローマ字・生徒番号で検索可能。検索欄の下へ生徒一覧を表示し、名前を1回押して選択。検索結果は薄いクリーム色、選択後は青色＋チェック表示|
| エントリーシート読み取り | 本番使用中 | https://stepkobetsu-hub.github.io/seiseki-kanri/entry_import.html | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `entry_import.html`、成績管理リポジトリ内一式 | GitHub＋Google Sheet | Pages更新後、対象Sheetとの接続確認 | 2026-08-15 | `entry_import.html`が現行版。受付カード読み取りとは別カードで表示する |
| お友達紹介カード読み取り | 本番使用中 | https://stepkobetsu-hub.github.io/seiseki-kanri/referral_card_import.html | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `referral_card_import.html`、スタッフ用入口 `index.html`、成績管理共通GAS | GitHub Pages＋既存AI読取サーバー＋Apps Script＋Google Drive＋Google Sheet | Pages更新後、空欄カードでAI接続、スマホ撮影、原本画像、取込日時、3特典チェック、一覧更新を確認 | 2026-08-18 | ChatGPT Sites試作版ではなくGitHub Pages版を本番とする。新しいログイン・利用者APIキー入力なし。互換識別子 `REFERRAL_CARD_V1` を維持 |
| V-code ID＆Pass 印刷 | 本番使用中（翌月分メール受信時の自動反映設定済み） | https://vcode-poster-maker.mintcocoajasmine.chatgpt.site | GitHub正本なし（ChatGPT Sites管理） | 該当なし | ChatGPT Sites管理ソース、固定ログインQR、月別V-code案内 | ChatGPT Sites（所有者限定公開）＋Gmail確認＋Gmail受信トリガー自動タスク | support@e-sia.jp の対象メール受信時に対象年月・ID・PWを読み取り、月別データと初期表示月を更新。所有者限定の本番反映と動作確認まで自動実行 | 2026-08-25 | 所有者限定公開。ID・PWの実値を台帳や公開GitHub、通知へ記載しない |
| 証憑自動回収 | Windows本番版 v1.5.2 | Web起動URLなし（デスクトップアイコンから起動） | GitHub正本なし（Windowsローカルアプリ） | 該当なし | 正式配布保管先 [Google Drive](https://drive.google.com/drive/folders/17poPzft4YW7AIuLT6DzWDuWsxB5CXKuP?usp=drive_link)、配布ZIP `証憑自動回収アプリ_新しいPC用_v1.5.2.zip`、デスクトップショートカット、月別保存フォルダ `証憑自動回収`、引継ぎ文書 `docs/evidence-collector-handoff.md` | Windows PC＋Playwrightブラウザー自動操作 | Google Driveから配布ZIPを各PCへダウンロードして個別セットアップし、デスクトップアイコンから起動。認証セッションと取得PDFはPCごとに管理する | 2026-08-23 | Amazon、中部電力、Render、テレワープ、SPRIX、ChatGPTの正しい証憑PDFを対象月ごとに回収する専用アプリ。TCカードはカード追加認証が必要なため保留。秘密値・取得PDF・配布ZIPを公開GitHubへ置かない |
| 受付カード読み取り | 本番反映・公開版の受入試験済み | https://juku-card-system.onrender.com/ | [juku-card-system](https://github.com/stepkobetsu-hub/juku-card-system) | 本番 `main`／`fa5cf92`（[PR #5](https://github.com/stepkobetsu-hub/juku-card-system/pull/5)、[PR #2](https://github.com/stepkobetsu-hub/juku-card-system/pull/2)、[PR #3](https://github.com/stepkobetsu-hub/juku-card-system/pull/3)、[PR #4](https://github.com/stepkobetsu-hub/juku-card-system/pull/4)） | `index.html`、`server.py`、`gas_script.gs` | Render／Google Apps Script v9／Google Sheet | 既存 URL を維持。試験には認証済みの受入試験モードと架空カードを使用 | 2026-11-25 | OCR 直後の自動保存、カード ID での照合・二重登録防止、訂正・論理削除、最長30日の STEP スタッフ共通ログイン（権限2・3・4）。保存先は [受付カード管理・受付カード一覧](https://docs.google.com/spreadsheets/d/16K335J5meUGgGPFBZzRnDfFQb_Pzh8WtwmKZjWC1e9I/edit#gid=388967979)。切り替え直前のバックアップを所有者限定で作成。公開画面で架空カードの読み取り、自動登録、訂正、論理削除を行い、同じ試験行で確認。未認証 API は 401。ファイル選択と結果表の横スクロールを修正。旧 Anthropic キーを照合して無効化し、その後もスマホ幅で OCR・自動登録が成功。共有アクセスコードを廃止。STEP共通認証の不正セッション拒否と公開ログイン画面を確認。利用者本人の実ログイン確認は別途。旧 GAS v1 はアーカイブし、旧 URL が 404、v9 の URL が 200 を返すことを確認。 |
| 過去問保管DB | 本番使用中（アップロード復旧確認済み） | https://stepkobetsu-hub.github.io/seiseki-kanri/past_exam_db.html | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `past_exam_db.html`、`past_exam_upload.html`、`gas/past-exam-fast-adapter.gs`、Edge Function | Supabase（登録情報正本）＋Drive（PDF）＋互換GAS | 7校・56登録セル・55ファイル照合、直接読込・差分保存、Pagesオンライン確認 | 2026-10-01 | GAS v131・既存URL維持。実行者をDrive所有者 stepkobetsu@gmail.com に復元済み。外部DB通信の所有者承認済み。既存公開URLでPDFアップロード・差分登録・再読込・確認用データの後片付けまで成功。旧Sheetは移行前バックアップ（自動同期なし）。Android 0.2.1（code 6）は差分保存へ対応、テスト・固定署名・APK公開済み。0.2.0以前の旧APKは更新推奨。[詳細](https://github.com/stepkobetsu-hub/seiseki-kanri/blob/main/docs/past-exam-fast-db-20261001.md) |
| 遅刻・欠席・早退連絡 | 本番使用中（フォーム更新済み／Apps Script再デプロイ確認待ち） | https://stepkobetsu-hub.github.io/step-form/ | [step-form](https://github.com/stepkobetsu-hub/step-form) | `main`（件名対応 `c7a0918`） | `index.html`、Apps Script project `1d5p77ukBLgeWBJ0cKwCB0ZUui4iVkI-IMIeJqp_15GH3QtzByv3O6xGC`、[Apps Script編集画面](https://script.google.com/u/0/home/projects/1d5p77ukBLgeWBJ0cKwCB0ZUui4iVkI-IMIeJqp_15GH3QtzByv3O6xGC/edit)、[回答Google Sheet](https://docs.google.com/spreadsheets/d/1c2He5p_FMXGq0Gor74wIrJKtdBvTdjmO992ZkNSVuLQ/edit)、`★欠席遅刻` | GitHub Pages＋Google Apps Script Webアプリ＋Google Sheet | 画面変更はGitHub `main`、メール・保存処理はApps Script編集画面から既存デプロイIDを維持して更新 | 2026-08-25 | 管理者メール一覧：件名は`氏名:連絡内容 【神領／大手】`、本文1行目（一覧プレビュー）にも同じ連絡内容を表示する。連絡内容は`欠席`、`遅刻:5～15分`、`遅刻:15～30分`、`遅刻:30分以上`、`早退希望`。`新しい連絡が届きました`は表示しない。実行URLは既存Webアプリを維持 |
| Postmark導入・運用記録 | **本番稼働中（無料枠・Yahoo通知・有料化検討）** | https://account.postmarkapp.com | [step-system-registry](https://github.com/stepkobetsu-hub/step-system-registry) | Apps Script本番が正本／GitHub PR未マージ | QR `PostmarkPilot.gs`、STEP配信 `PostmarkMessageCenter.gs` | Postmark＋QR v96＋STEP配信v63 | 無料100通。累計90試行。契約とアプリの上限は別管理。秘密値はScript Properties | 2026-10-28 | Yahoo宛て実績：9月146通、10/1〜28は103通、直近30日117通（テスト等除外）。有料化見込み高。現在有料契約なし。詳細・バックアップ・復旧は保守記録参照。 |
| STEP配信システム | **本番使用中（Apps Script v63・Yahoo通知Postmark・Brevo併用）** | https://stepkobetsu-hub.github.io/step-message-center/ | [step-message-center](https://github.com/stepkobetsu-hub/step-message-center) | `main`（2026-09-27 `fd8d7de7`） |`index.html`、`style.css`、`app.js`、`api.js`、`Code.gs`、`PostmarkMessageCenter.gs`（Apps Script本番正本、GitHub未同期） |GitHub Pages＋Google Apps Script＋Brevo＋Google Sheet＋Postmark | 画面変更はGitHub `main`へ反映。Apps Script変更時だけ既存デプロイIDを維持して新版へ更新 | 2026-10-28 |ヘッダーの「LINE講師連絡システムへ」の左側へ「不達メール管理」ボタンを追加。白背景・青枠・青文字・丸角で「送信ログ確認」と同系統の見た目に統一。CSSキャッシュ更新値も変更し、公開版で新デザインを確実に読込。リンク先は `student-QR/delivery_failures.html`。既存のメール送信・欠席更新ロジックは変更なし。<br>2026-10-28：未到着連絡・特訓案内等の登録Yahoo宛てをPostmarkへ切替。既存WebアプリURL・添付・ReplyTo・送信履歴・予約配信・欠席更新・Brevoを維持。QRへ認証付き橋渡し。導入・復旧の詳細はPostmark運用記録。 [導入・検証・バックアップ・復旧記録](docs/postmark-rollout-20261028.md)。 |
| 不達メール管理 | **本番使用中（Apps Script v96・Postmark／Brevo共通不達管理）** | https://stepkobetsu-hub.github.io/student-QR/delivery_failures.html | [student-QR](https://github.com/stepkobetsu-hub/student-QR) | `main`（2026-09-27 `75610554`） |`delivery_failures.html`、`gas/DeliveryFailures.js`、`gas/DeliveryHistory.js`、`gas/コード.js`、入退室ログ2「ログ」「不達メール管理」、`PostmarkPilot.gs`（Apps Script本番正本、GitHub未同期） |GitHub Pages＋Apps Script「生徒QR」v96＋Brevo＋Google Sheet＋既存LINE講師連絡システム（Supabase Edge Function）＋Postmark | GitHub正本を本番GASへ同期し、既存WebアプリのデプロイID／URLを維持して新版へ更新。Webhookで不達を記録し、管理者メール＋7001への公式LINE通知。復旧済みは通常警告から除外 | 2026-10-28 |`deferred / soft_bounce / error / hard_bounce / blocked / invalid_email / spam` 等を管理。2916行目のYahoo `421 temporarily deferred` を契機に、送信受付と配信完了を分離。LINE通知先は7001 加瀬俊介。ダミー `deferred` 試験で不達記録・管理者メール・LINE `成功 1件` を確認。横地康太郎・伊藤天音・山本瑛介は後続の同一生徒・同一送信元の配信完了を検出し「その後配信成功」へ自動復旧、未確認件数0件。兄弟同一メール誤判定防止テスト合格。検証用 `.invalid` はアーカイブ保持。LINE設定ダイアログの閉じる処理はイベントリスナー方式へ修正。<br>2026-10-28：QR／STEP配信両方のPostmark配信結果を既存共通ログ・不達管理へ統合。Webhookと5分GET照合、Brevo・管理者メール・LINE通知・永久／手動停止・復旧判定を維持。 [導入・検証・バックアップ・復旧記録](docs/postmark-rollout-20261028.md)。 |
| 講師ポータル | 本番使用中（登録進捗・電子同意対応） | https://stepkobetsu-hub.github.io/teacher-portal/ | [teacher-portal](https://github.com/stepkobetsu-hub/teacher-portal) | `main` | `index.html`、`script.js`、`registration.*`、`registration-documents.js`、`gas/TeacherRegistrationStatus.gs` | GitHub Pages＋Apps Script | `main`へ反映してPages確認。登録APIは既存Apps Scriptデプロイを更新し、講師マスターと非公開の登録状況シートを確認 | 2026-12-02 | 既存講師は原則対象外。講師番号7097のみ口座完了まで特例対象。新規承認者は自動対象。空の `eacher-portal` は正本ではない |
| 講師マスター／給与明細 | 本番使用中 | 要確認 | なし（要確認） | 該当なし | 給与明細Webアプリ関連Apps Script | Apps Script管理 | 正本Sheet／プロジェクト確定後、既存デプロイを更新 | 2026-07-20 | 正本未確定の候補は変更しない |
| 出退くんQR作成・読取 | **本番使用中（Apps Script v96・Yahoo通知Postmark・Brevo併用）** | **管理者QR登録:** https://stepkobetsu-hub.github.io/student-QR/student_qr_register.html<br>**講師QR作成:** https://stepkobetsu-hub.github.io/student-QR/teacher_qr_create.html<br>**塾生用QR:** https://stepkobetsu-hub.github.io/student-QR/my_qr.html<br>**タブレット読取:** https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet<br>**不達メール管理:** https://stepkobetsu-hub.github.io/student-QR/delivery_failures.html<br>**Apps Script本番:** https://script.google.com/macros/s/AKfycbw8L36Fj8SKtvNHQBi41FMqAPvDLGAdu1bbLxvd-78A8dFUOkWGnYRE-8PRNq7QZOl70w/exec | [student-QR](https://github.com/stepkobetsu-hub/student-QR) | `main`（2026-09-27 `75610554`） |`teacher_qr_create.html`、`student_qr_register.html`、`my_qr.html`、`tablet_checkin.html`、`delivery_failures.html`、`cloudflare/checkin-edge/`、`gas/コード.js`、`gas/DeliveryFailures.js`、`gas/DeliveryHistory.js`、Apps Script「生徒QR」、`PostmarkPilot.gs`（Apps Script本番正本、GitHub未同期） |GitHub Pages＋Cloudflare Workers/Durable Objects＋Apps Script v96＋Google Sheet＋Brevo＋公式LINE通知＋Postmark | QRの入室・退室判定ロジックは変更せず、不達監視のみ強化。GASはGitHub正本と同期し、既存デプロイIDを維持して新版へ更新 | 2026-10-28 |2916行目の一時エラーを調査し、Brevo受付成功と受信側配信完了を区別。Webhook後の不達管理登録・管理者通知・公式LINE通知を本番で検証。ダミー `deferred` 試験成功。QR判定、LINE通知、管理者メール通知、Brevo webhook、デプロイIDは維持し、関連テスト15件すべて成功。<br>2026-10-28：生徒QRのYahoo宛て入退室通知をPostmarkへ切替。既存WebアプリURL・入退室・講師勤怠・ポイント・Brevo・写真・不達管理を維持。共有累計90試行。導入・復旧の詳細はPostmark運用記録。 [導入・検証・バックアップ・復旧記録](docs/postmark-rollout-20261028.md)。 |
| 季節講習時間割（生徒＆講師） | 本番使用中 | https://stepkobetsu-hub.github.io/teacher_schedule/winter_teacher.html | [teacher_schedule](https://github.com/stepkobetsu-hub/teacher_schedule) | `main` | `winter_teacher.html`、`winter_admin.html`、`winter_2026_timetable_transfer.gs` | GitHub Pages＋Supabase＋Apps Script | 管理者画面から直接転記。既存Apps ScriptのデプロイURLを維持して更新 | 2026-11-30 | 冬期は専用データ。夏休み出勤登録は旧期の履歴。管理者画面：https://stepkobetsu-hub.github.io/teacher_schedule/winter_admin.html<br>神領：https://docs.google.com/spreadsheets/d/1a20-wWWmTgzXDR7J0cO2VNZUWE9o171GcO-708mLjnA/edit#gid=2026112901<br>大手町：https://docs.google.com/spreadsheets/d/1a20-wWWmTgzXDR7J0cO2VNZUWE9o171GcO-708mLjnA/edit#gid=2026112902<br>2026-11-30：全なし回答で旧担当解除・処理完了表示改善（GAS v3）、A列色付き授業数・B列講師延べ人数の自動集計、日付区切り罫線修正。<br>2026-12-05：生徒時間割の自動作成・変更反映は検証中。検証ブランチで管理画面の2ボタンと Apps Script を接続済み。本番は接続準備中。設定・検証手順は [開発 PR](https://github.com/stepkobetsu-hub/teacher_schedule/pull/1) の README を参照。 |
| Kfront-リコーリース登録アプリ | 本番公開（クラウド認証・コレクト登録連携は設定待ち） | https://step-kfront.mintcocoajasmine.chatgpt.site/ | ChatGPT Sites管理ソース | Sites公開版2 | `worker/page.html`、`worker/client.js`、`worker/server.js`、`worker/settings.js`、D1 | ChatGPT Sites Worker＋D1／管理者本人のChatGPTログイン | 運用設定で報告先メールアドレス・確認曜日・時刻を保存。定期処理は保存済み設定を読み、予定日時に確認・報告する | 2026-12-13 | Kfrontの申込結果、生徒マスタM・N列の反映状況、Kfront登録の未完了、コレクト登録待ち、確認・送信履歴を管理。口座番号や認証情報は保存しない。PC停止中の自動ログイン、実CSV取込試験、コレクト登録の連携確認は未完了。 |
| 請求システム | **本番使用中（学費計算・請求データ作成）** | https://script.google.com/macros/s/AKfycbxzkE1tQRyB_Ca4bfPKYWIkpTukIVPMWKf2ETE7yN7qROJk0VyOlvxaJ9GGI5p-6pGb/exec<br>**料金特別調整:** https://script.google.com/macros/s/AKfycbxzkE1tQRyB_Ca4bfPKYWIkpTukIVPMWKf2ETE7yN7qROJk0VyOlvxaJ9GGI5p-6pGb/exec?page=adjustments | Apps Script正本（下記詳細参照） | 既存本番デプロイ | `BillingV31_Index.html`、`コード.gs`、`BillingV31_Auth.gs` | Apps Script「請求システム2026NEW」＋Google Sheet。学費計算・請求データ・料金特別調整を管理 | Apps Scriptプロジェクト `1FQElz87j5yB-FNwuDE9LJ3_nD8rzF_vIGTTWKDr15KDygGxXnZLlXhIp` の既存デプロイIDを維持して更新 | 2026-10-04（台帳分離） | 学費計算・請求データ作成の独立カード。「料金特別調整を開く」を同カード内に残す。PDF作成・メール配信は隣の「請求書作成システム」カードから開く |
| 請求書作成システム | **Cloudflare完全統合・本番稼働中（Apps Script／Brevo実送信・不達管理連携）** | https://stepkobetsu-hub.github.io/invoice-pdf/#invoices | [invoice-pdf](https://github.com/stepkobetsu-hub/invoice-pdf) | `main`（2026-09-04反映済み） | `index.html`、`assets/app.js`、`assets/receipt-pdf.js`、`apps-script/Code.gs`、`cloudflare/src/index.js`、D1 `step-invoice-db`、R2 `step-invoice-pdfs` | GitHub Pages＋Worker `step-invoice-api`＋D1＋非公開R2＋Apps Script＋Brevo。請求業務データはD1、PDFはR2を正本とし、メール送信は認証済みApps Script／Brevo経路 | 生徒選択時に生徒マスタを正本として氏名・フリガナ・郵便番号・住所・保護者メール・学年を取引先マスタへ同期。取引先独自項目は維持。手動「生徒マスタ更新」も可能。PDF閲覧URLの過剰レート制限を緩和し、請求書不達を中央の不達メール管理へ連携 | 2026-10-04（台帳分離） | 「1個ずつ作成」へ名称変更。取引先メール欠落時は生徒マスタから補完して保存。実運用送信元は `admin@educrest.jp`、返信先は `stepkobetsu@gmail.com`。請求書側の送信済み・開封・URL閲覧・PDF閲覧／ダウンロード表示は維持し、不達管理には対応が必要な失敗だけを集約。「未開封」は不達扱いにしない。Cloudflareの単独 `/api/send` 保護は維持し、実送信はApps Script／Brevo経路。詳細 `docs/invoice-delivery-bounce-management-20260904.md` |
| STEP 引落不能・振込案内作成 | コード本番公開（OAuth／Apps Script接続・実データPDF試験は未完） | https://stepkobetsu-hub.github.io/invoice-pdf/debit-failure/ | [invoice-pdf](https://github.com/stepkobetsu-hub/invoice-pdf) | `main` | `debit-failure/`、`assets/ricoh-result.js`、Cloudflare Worker `mfc-invoice.js`、Apps Script `Code.gs` | GitHub Pages＋Cloudflare Worker／D1暗号化トークン＋スタッフ認証＋Google Sheets作業コピー＋Money Forward Invoice API | リコーリースTXTを端末内解析し、請求書・生徒マスタ照合、金額差異警告、案内PDF生成、原本請求書PDF取得と世帯別／全件結合。更新操作は管理者確認を前提とする | 2026-12-07（Pages 200・Worker deploy成功。OAuth、Apps Script新機能の本番反映、4名の実画面PDF試験は未確認） | 既存「請求書作成システム」と独立した別画面。4件の本番請求書は変更していない。支払期限は対象学費月12日を初期値とする。
| お問い合わせ管理 | 本番使用中（反応リストJ・K列ハイフン対応済み） | https://stepkobetsu-hub.github.io/step-form/contact_form.html | [step-form](https://github.com/stepkobetsu-hub/step-form) | `main`（現行 `19da862`） | `contact_form.html`、`問い合わせ.gs` | GitHub Pages＋Google SheetバインドApps Script | 画面変更はGitHub `main`へ反映。保存処理を変える場合は既存GASデプロイと整合させる | 2026-09-07 | 顧客は電話番号・郵便番号をハイフンなしで入力。送信直前に電話番号（反応リストJ列）と郵便番号（K列）をハイフン付きへ整形して保存する。全角数字にも対応。生徒管理側の連絡先を優先する現行設計は維持 |
| 反応リスト | 本番使用中（Google連絡先へ自動登録） | https://docs.google.com/spreadsheets/d/18VKKfPZ_AE-j-mz995Aru0KLLsWsFdoizBXH9PTYyaA/edit | [step-system-registry](https://github.com/stepkobetsu-hub/step-system-registry) | Google Apps Script Head／台帳はmain | Apps Script「問い合わせ.gs」・syncAutomaticInquiryContacts | Google Sheet「反応リスト」の「お問い合わせ」シート＋People API | Head保存で定期処理へ反映。時間主導型・1分おき | 2026-10-07 | 新規追加・氏名や電話番号等の変更だけを自動登録／更新。同じ電話番号の重複防止、生徒管理名を優先、失敗は次回再試行。手動登録メニューは維持 |
| STEP業務ホーム | 本番（全端末共有・版競合防止） | https://stepkobetsu-hub.github.io/step-workspace/ | [step-workspace](https://github.com/stepkobetsu-hub/step-workspace) | `main`（現行 `22aa02b`） | `index.html`、`styles.css`、`core.js`、`app.v20260818-32.js`、`app-catalog.json`、`rebuild-workspace.html`、`tests/` | GitHub Pages＋既存スタッフ共通認証＋共有設定API＋localStorageキャッシュ | `main`へ反映してPages、認証、共有版番号、版競合拒否、7項目・43カード、検索、編集、並べ替え、全リンクを確認 | 2026-08-23 | 共有設定版5を基礎に、お友達紹介カード読み取り、全県模試受験票作成、V-code ID＆Pass 印刷、証憑自動回収を管理・運営へ必須追加。古い版・版番号なしの保存要求は拒否し、最新版を再読込する |
| STEP統合管理ポータル | 本番使用中 | https://stepkobetsu-hub.github.io/step-hub/system/ | [step-hub](https://github.com/stepkobetsu-hub/step-hub) | `main` | `system/index.html`、`system/data.js` | GitHub Pages | `main`へ反映してPages確認 | 2026-07-22 | 資産台帳の正本は本リポジトリへ移転。統合入口として継続 |
| STEP塾生アプリ（step-hub） | 本番使用中 | https://stepkobetsu-hub.github.io/step-hub/ | [step-hub](https://github.com/stepkobetsu-hub/step-hub) | `main` | `index.html`、`my_qr.html`、`manifest.webmanifest`、`sw.js` | GitHub Pages＋各機能の既存本番基盤 | `main`へ反映し、共通ログイン・本人限定表示・PWA・各リンクを確認 | 2026-08-01 | 本項目はデザイン変更開始前までの確定仕様。以後のデザイン試作・画像・画面レイアウト履歴とは分離 |
| 生徒情報検索 | 本番使用中（詳細取得一括化・GAS v70） | https://stepkobetsu-hub.github.io/seiseki-kanri/student_directory.html | [seiseki-kanri](https://github.com/stepkobetsu-hub/seiseki-kanri) | `main` | `student_directory.html`、`gas_code.js` | GitHub Pages＋Apps Script＋Google Sheet／面談記録はSupabase | 画面更新とGAS再デプロイを区別し、本番の表示・所要時間を確認 | 2026-10-12（生徒名簿・画面変更） | ★ボタン・口座振替行60％は確認済み。詳細読取を一括化し、比較で旧2624/2822ms→新1478/1478ms、内容一致。認証・通信を含む画面全体の実測は未確認。詳細は docs/student-directory-20260928.md 2026-10-12：生徒名簿の操作・印刷を更新。詳細は本書「成績管理・生徒情報検索：生徒名簿の操作と印刷」を参照。 |

## デジタルカレンダー：本番仕様

- **用途:** 余っているAmazon Fire 7（第12世代）を、Googleカレンダーと連携する卓上デジタル時計・月間カレンダーとして利用する。Windows 10・11ではEdgeのサイトアプリとして利用する。
- **本番URL:** https://fire-digital-calendar.mintcocoajasmine.chatgpt.site
- **公開・更新基盤:** ChatGPT Sites Worker。GitHub Pagesではない。変更時はSites管理ソースを更新し、Workerを再生成して保存した新版を本番公開する。
- **Google連携:** 運用Googleカレンダーを閲覧専用で表示し、予定の追加・変更・削除は行わない。日付セルを押すと、取得済みの1か月分から選択日を先に表示し、必ず最新情報を再取得して同じ画面を自動更新する。ヘッドラインを押した場合も同じ月単位データを使う。Googleログイン不要のアプリ内一覧のため、Android 7などのログインループを回避する。
- **初期表示:** アプリを開くたびに「日付のみ」から開始する。右上の「スケジュール」「日付のみ」で表示を切り替える。
- **予定表示:** 時計下部に「今日から〇日分の予定」を表示し、本日を含む3日分（設定で1～7日）の予定を「9/18（金）15：00-内容」形式の1行で右から左へ流す。同じ日の2件目以降は時刻だけを表示する。押すと対象日数分を大画面で開く。予定がなければ「-」。日付のみ表示では予定がある日だけ点を付け、日本の祝日は日付を赤色にする。月間スケジュールは上下スクロールで月末まで閲覧できる。
- **カレンダー操作:** 日付カレンダーは上下・左右スワイプで前月・次月へ移動する（上・左で次月、下・右で前月）。令和年の右の「今日」で当月へ戻り、5分間無操作でも当月へ自動復帰する。左下の「前月カレンダー」「来月カレンダー」で、予定欄を大きな文字の小型月間カレンダーへ切り替えられる。時計とカレンダーの境界は時計が完全に隠れる0％まで変更できる。
- **時計表示:** 時・分を大きく、秒を分の右下付近、AM／PMを秒と同程度の大きさで表示する。年月、令和年（年月の右側）、曜日、日付、予定は7インチ画面で読める大きさを優先する。
- **外観設定:** 黒、白、青、深緑、やさしいベージュ、グレー系スケルトン、モダン、ブルー・スカイ、ゴールドの9テーマ。秒表示、明るさ、時計幅、表示モードを変更できる。白系テーマでも主要ボタンを濃色＋白文字で見やすくする。
- **画面保護:** 画面焼け対策として表示位置を5分ごとに数ピクセル動かす。指定時間帯の夜間減光と明るさ調整を併用できる。
- **画面点灯設定:** 既定は6時間。オフ、1、3、6、8、12、24時間、常につけておく、から選択して保存できる。次回起動時も設定を保持する。「常につけておく」は前面表示中にScreen Wake Lockを再取得する。
- **手動更新・障害対策:** 曜日横の「更新」で予定日、月間予定、ヘッドラインをまとめて再取得する。取得途中、空応答、通信失敗時は既存の予定と点を消さず、正常な最新データを取得した場合だけ差し替える。FireからGoogle Apps Scriptへ直接接続せず、Sites Workerの同一サイト内 `/api/calendar` を経由する。Apps Script応答が約18秒かかる場合に備え、端末側は45秒まで待つ。
- **導入方法:** 本番URLをQRコードにしてFireのChromeまたはSilkで開き、「この端末にアプリとして追加」を利用できる。更新後は更新番号付きURLで開き、画面の更新番号を確認する。
- **Windows版:** 正式方式はMicrosoft Edgeで本番URLを開き、「アプリ」→「このサイトをアプリとしてインストール」。署名なしEXEはSmart App Controlでブロックされたため正式配布に使用しない。
- **注意事項:** Googleアカウントの認証情報、アクセストークン、非公開予定内容は台帳へ記載しない。Fire OSの省電力設定が点灯維持より優先される場合がある。
- **確認日:** 2026年9月23日。Sites版54を本番公開し、Fire 7実機で予定、日付下の点、月間スケジュール、ヘッドラインの復旧を確認済み。
## 子供用の時間制限アプリ：本番仕様

- **用途:** 子供用スマートフォンの利用時間とお休み時間を、保護者が遠隔管理する。
- **子供端末:** Unihertz Jelly 2（Android 11）。
- **保護者端末:** WindowsパソコンおよびPixel 9a。どちらも同じブラウザ管理画面を使用する。
- **保護者用管理画面:** https://smartphone-time-manager-download.mintcocoajasmine.chatgpt.site/
- **接続版APK:** https://smartphone-time-manager-download.mintcocoajasmine.chatgpt.site/smartphone-time-manager-v0.5.apk
- **GitHub正本:** https://github.com/stepkobetsu-hub/smartphone-time-manager
- **主な機能:** 1日の利用上限、お休み開始・終了、対象アプリ制限、今すぐロック、ロック解除、15分だけ許可、Jelly 2の最終接続時刻確認。
- **設定保護:** Jelly 2でアプリを開くと保護者暗証番号を要求する。認証前は利用時間・制限対象・暗証番号変更欄を表示しない。アプリを離れると設定画面を再ロックする。
- **暗証番号変更:** 新しい4桁と確認用4桁の2か所が一致した場合だけ変更する。暗証番号の実値は本台帳へ記載しない。
- **接続:** Jelly 2のユーザー補助サービスが有効でインターネット接続中なら、約30秒間隔で管理設定を自動取得する。
- **初回設定:** 接続版APKを既存アプリへ上書きし、使用状況へのアクセスとユーザー補助「スマホ時間管理」を許可する。更新直後はユーザー補助を一度オフにして再度オンにする。
- **接続できない場合:** Jelly 2の通信を確認し、ユーザー補助「スマホ時間管理」をオフ→オン、30～60秒待って管理画面を再読み込みする。改善しなければJelly 2を再起動する。
- **保存基盤:** ChatGPT SitesのWorkerとD1。端末接続用トークン、セッション秘密値、暗証番号などの秘密情報を公開GitHub・台帳・画面説明へ記載しない。
- **注意:** 通常のAndroidアプリであるため、端末設定からのアンインストールやユーザー補助の無効化を完全には防止できない。完全な防止には端末所有者モード等の追加管理が必要。
- **確認日:** 2026-09-14。Jelly 2と保護者用管理画面の接続成功を利用者が確認済み。

## お問い合わせ管理：反応リストの電話番号・郵便番号整形（2026-09-07）

- 顧客向けフォームの電話番号・郵便番号入力は、案内どおりハイフンなしのまま維持。
- `contact_form.html` の送信直前処理で、電話番号を反応リストJ列、郵便番号をK列へハイフン付きで送る。
- 電話番号は携帯番号、0568の市外局番、一般的な10桁番号を整形。郵便番号は `000-0000` 形式に整形し、全角数字も半角へ正規化する。
- GitHub正本は `stepkobetsu-hub/step-form` の `main`、反映コミットは `19da862cee74b2e1300ffb90cbc36f34abcb6961`。
- GitHub Pagesのデプロイ成功後、本番 `contact_form.html` に整形処理が公開されていることを確認済み。

## 出退くんQR：複数通知先ログ・宛先別Webhook（2026-09-04）

- Issue [#46](https://github.com/stepkobetsu-hub/student-QR/issues/46) を完了。GitHub main commit `499db6e4ca56e04840b24ec0a2a12584de207bfb`、Apps Script「生徒QR」v86へ本番反映。既存deployment ID／WebアプリURLを維持し、本番URL HTTP 200を確認。
- `メール送信結果` は `送信成功 2/2件`、`一部送信 1/2件`、`送信失敗 0/2件` など件数付きで記録。
- `送信先メール` は、その通知で実際にメール送信キューへ入った宛先だけを記録。
- ログ末尾へ `送信先別結果` 列を追加し、最大4件まで `メール1：配信完了 / メール2：一時エラー` のように宛先別状態を表示。
- Brevo Webhookは messageId または対象メールで該当宛先だけを更新し、別宛先の成功状態を上書きしない。
- 一時停止・恒久不達・手動停止の既存仕様、入退室保存、ポイント、重複20秒、メールキューは維持。
- 過去ログは推測で書き換えない。2026-09-03の1226の1件送信履歴もそのまま保全。2026-09-04 14:35の既存キューは2宛先SENTとして参照確認。個人メールアドレスの実値は台帳へ記載しない。
- 追加テスト6/6合格、JavaScript構文チェック・git diff --check合格。リポジトリ全体70/87で、残る17件は今回差分外の旧期待値不一致として記録。

## 成績管理：Supabase先行自動保存への移行（2026-08-31）

- 対象: 生徒用 `juku_app.html`。講師・管理者用 `admin.html` は今回の先行切替対象外。
- 本番反映: Issue [#13](https://github.com/stepkobetsu-hub/seiseki-kanri/issues/13)、PR [#14](https://github.com/stepkobetsu-hub/seiseki-kanri/pull/14)。mainへのマージコミットは `0d7a407524d56d8e57d3a860a94d4f3faf8ae58e`。
- 保存方式: 点数・通知表は約0.5秒、志望校は約0.8秒のdebounceで自動保存する。保存ボタンを押して待つことを通常運用の前提にしない。
- データ経路: 画面 → Supabase Edge Function `seiseki-runtime-v1` → Supabaseへ先行保存 → Google Sheetへ非同期ミラー。
- 画面動作: 保存通信中も入力を続けられる。保存後の全データ再取得をやめ、送信済みデータを画面内へ反映する。古い応答で新しい入力を上書きしない。
- 障害時: 認証エラー（401/403）は旧APIへ迂回しない。通信エラー・5xxは既存共通APIへのフォールバック対象。緊急時は `SEISEKI_SUPABASE_AUTOSAVE=false` として旧Google方式／手動保存へ戻す。
- 検証: ダミー生徒1320で点数・通知表・志望校を保存し、画面再読込後の保持、Supabaseの保存内容、Google Sheetミラーを確認した。確認後、点数・通知表・志望校のテスト痕跡を削除した。
- 保存先Google Sheet: 「成績管理」。対象シートは「成績データ」「通知表データ」「志望校データ」。
- 運用上の注意: 認証情報、秘密鍵、セッショントークン、生徒個人情報の実値はGitHub・台帳へ記載しない。

## 成績管理：講師・管理者画面のSupabase完全移行（2026-09-02）

- 対象: Issue [#15](https://github.com/stepkobetsu-hub/seiseki-kanri/issues/15)、PR [#16](https://github.com/stepkobetsu-hub/seiseki-kanri/pull/16)。実装ブランチは `feat/issue-15-admin-supabase-migration`、コミットは `bc1da80`。PRは未マージで、自動マージも設定していない。
- 稼働基盤: Supabaseプロジェクト `wisedgcgwaebtkprdhth`。旧プロジェクトは使用しない。管理者用Edge Function `seiseki-admin-runtime-v1` v6とマイグレーション4件は本番反映済み。
- 管理者認証: ブラウザーから受け取ったSTEP職員セッションをEdge Functionが共通APIで再検証し、権限2・3・4だけを許可する。セッションキャッシュはトークンのSHA-256ハッシュだけを短時間保持し、トークン実値はDBへ保存しない。
- データ保護: `service_role` はEdge Function内だけで使用する。成績関連テーブルはRLSを有効にし、`anon`／`authenticated` の直接権限を撤回した。ブラウザーへ秘密鍵を配布しない。
- 管理対象: 生徒、テスト成績、通知表、志望校、学校マスタ。管理画面の取得・追加・更新・削除は管理者Runtimeへ集約する。
- 移行結果: 生徒337件、テスト成績180件、通知表126件、志望校14件、学校マスタ6件。自然キー重複を排除し、生徒マスタに存在しない旧関連IDは参照整合性維持のため無効生徒プレースホルダー5件として保存した。
- Google Sheetミラー: Supabase書込を先に確定し、mutation IDで冪等化する。Google Sheet反映は永続キューへ登録し、同一生徒の順序を保証して指数バックオフで再試行する。ミラー失敗を画面の保存失敗と混同しない。
- 障害時: 認証エラーは旧APIへ迂回しない。管理画面の読み取りは `SEISEKI_ADMIN_SUPABASE=false` または明示的legacy切替で旧経路へ戻せる。書き込みは旧GASへのフォールバックを成功扱いにしない。
- 検証: 自動試験26件合格。管理者権限、学生セッション拒否、ページング、校舎絞込、成績・通知表の作成／更新／削除、志望校の更新／復元、生徒画面からの再読込、Google Sheetミラーを確認した。検証用変更は削除または元の値へ復元済み。
- 既知事項: 生徒ID 1001はマスタ上「小5」だが、既存共通認証APIが中学生の学年を要求するためログインできない。今回の管理者Supabase移行とは独立した既存の認証・マスタ不整合として扱う。最終E2Eは正常ログイン可能なダミー生徒1320で実施した。
- 本番切替条件: PR #16をレビューしてmainへマージし、GitHub Pagesの `admin.html` が管理者Runtimeを利用することを再確認する。PRは自動マージしない。
- 公開リンク確認: 生徒用 `juku_app.html` は稼働Supabaseと `seiseki-runtime-v1` への接続を確認済み。講師・管理者用 `admin.html` は恒久URLとして正しいが、PR #16のマージまでは旧公開画面であり、マージ後に同じURLで `seiseki-admin-runtime-v1` 接続版へ切り替わる。公開台帳には移行版ソースを直接確認できるPR #16リンクも表示する。
- Google Sheetリンクの役割: 「成績管理」Spreadsheetは移行後のデータ正本ではない。Supabaseからの非同期ミラー結果を確認するための運用リンクとして表示する。
- 運用上の注意: 認証情報、パスワード、秘密鍵、セッショントークン、生徒個人情報の実値はGitHub・公開台帳へ記載しない。

## V-code ID＆Pass 印刷：本番仕様

- 本番URL: https://vcode-poster-maker.mintcocoajasmine.chatgpt.site
- 公開範囲: ChatGPTの所有者アカウントだけが利用できる非公開アプリ。外部訪問者は許可しない
- 用途: 対象年月を選び、V-code電子テキストの月別ID・パスワード、固定ログインQR、年月を配置したA4縦1ページの掲示物を作成する
- 月別案内の確認元: `mintcocoajasmine@gmail.com` のGmailで、送信元 `support@e-sia.jp`、件名「【V-code】電子テキスト ログインID・PW変更のお知らせ」を確認
- 登録済み範囲: 2026年1月～9月。対象月を選択すると該当月の登録済み内容を取得する
- 表示・印刷: 「V-code」「YYYY年」「M月」「固定ログインQR」「ID」「PW」を大きく表示。A4プレビューからブラウザの印刷画面を開き、PDF保存または印刷する
- PDFファイル名: `V-code YYYY年M月.pdf`
- 毎月の更新: support@e-sia.jp から件名「【V-code】電子テキスト ログインID・PW変更のお知らせ（YYYY年M月）」が届くと、Gmail受信トリガーの自動タスク「V-code翌月分自動反映」が本文から対象年月・ID・PWを読み取り、月別データと初期表示月を更新する。既存月と印刷レイアウトを維持し、所有者限定の本番反映と確認まで行う。重複月は再反映しない
- データ保護: ID・パスワードの実値は本台帳、GitHub、公開ページの説明へ記載しない。アプリ本体は所有者限定公開を維持する
- 確認日: 2026-08-25。9月分の登録・初期表示・本番反映を確認し、今後の対象メール受信時に翌月分を自動反映するタスクを有効化
- 関連入口:
  - スタッフ用アプリ: https://stepkobetsu-hub.github.io/seiseki-kanri/
  - STEP業務ホーム: https://stepkobetsu-hub.github.io/step-workspace/
  - STEPシステム資産管理台帳: https://stepkobetsu-hub.github.io/step-system-registry/

## 証憑自動回収：本番仕様

- 種別: Windows PC用デスクトップアプリ（v1.5.2）
- 起動方法: セットアップ後、デスクトップの「証憑自動回収」アイコンをダブルクリック
- Web起動URL: なし。この資産管理台帳からWindowsアプリ本体を起動することはできない。台帳自身へ戻るだけのリンクは表示しない
- 正式な配布・保管先: [Google Drive「証憑自動回収アプリ」フォルダ](https://drive.google.com/drive/folders/17poPzft4YW7AIuLT6DzWDuWsxB5CXKuP?usp=drive_link)
- 配布物: Google Drive内の `証憑自動回収アプリ_新しいPC用_v1.5.2.zip`。Node.jsと必要部品を同梱した新しいPC用完成版であり、Node.jsの別途インストールは不要。配布ZIPや取得した証憑PDFは個人情報を含む可能性があるため、Google Driveは必要な会社アカウントだけが開ける設定にし、一般公開しない
- 新しいPCへのセットアップ: Google DriveからZIPをダウンロードし、右クリックして「すべて展開」する。展開したフォルダの「デスクトップに設置して起動.cmd」を1回だけ実行すると、デスクトップに「証憑自動回収」アイコンが作られ、そのままアプリが起動する。2回目からはそのアイコンだけを使う
- 対象サービス:
  - Amazon.co.jp: 注文履歴の「領収書等」→「印刷可能な注文概要」をPDF化
  - 中部電力ミライズ「ビジエネ」: 対象4契約の「ご使用量のお知らせPDF」を取得
  - Render: GitHubログイン後、Billing / Invoice Historyの請求書を取得
  - テレワープ: 2契約について、お支払い履歴で対象月を選び「領収書PDFダウンロード」→確認ダイアログのOKで取得
  - SPRIX: Foresta Orderの請求書一覧から対象月の「ご請求書」PDFを取得
  - ChatGPT: 設定の支払い管理から対象月のStripe領収書PDFを取得。一時的な支払いURLは保存しない
- 保存先: `証憑自動回収/YYYY年/MM月/サービス名/`。ファイル名は日付・サービス・金額・注文番号または契約識別情報が分かる形式へ整理する
- 認証: ログインIDは入力補助に利用できる。パスワードと2段階認証は利用者本人が入力し、ソースコード、GitHub、ログ、台帳へ平文保存しない。ブラウザーの安全なセッション保持を可能な範囲で利用する
- 障害時: 1件失敗しても残りを継続し、失敗理由を日本語表示して失敗分だけ再試行できる。サイト構造変更時は対象サービスのコレクターを個別に修正する
- 正解書類: Amazonは提供見本 `amazonPDF.pdf` と同種の領収書、中部電力は提供見本 `Webmeisai202607.pdf` と同種の「電気ご使用量のお知らせ」。別書類を取得成功と判定しない
- 実動確認: SPRIXは2026年7月分の請求書1件、ChatGPTは2026年7月分の領収書7件を取得し、PDF内容と対象年月を検証済み
- 保留: TCカード（MY TS CUBIC）はログイン・メール認証後、「過去のご利用明細（PDF）一覧」でカード有効期限とセキュリティコードによる追加認証が必要。カードが手元にないため実装・取得確認を保留し、カード情報は保存していない
- PC間引継ぎ: 自宅PCと塾PCへ同じ版を個別セットアップする。ログインセッションは共有せず各PCで本人が認証する。コード・仕様・引継ぎ文書は秘密情報を除外した私有保管先で同期し、取得PDFは公開GitHubへ置かない
- 引継ぎ文書: [`docs/evidence-collector-handoff.md`](docs/evidence-collector-handoff.md)
- 注意: 資産管理台帳にはChatGPTや各サービスのWebサイトを「アプリを開く」として表示しない。Windowsアプリ本体は各PCのデスクトップアイコンから起動する

## お友達紹介カード読み取り：本番仕様

- 本番URL: https://stepkobetsu-hub.github.io/seiseki-kanri/referral_card_import.html
- GitHub正本: `stepkobetsu-hub/seiseki-kanri` の `main / referral_card_import.html`
- 利用入口: スマートフォンで撮影または画像選択。新しいログインや利用者によるAPIキー入力は不要
- AI読取項目:
  - 紹介された方：学年、氏名、TEL
  - 紹介した方：学年、氏名、TEL
  - 紹介した方の図書カード1,000円
  - 紹介された方の図書カード1,000円
  - 紹介された方の初回学費2,000円割引
- 「済」判定: 「済」「済み」「すみ」「完」「配布済」など、同じ意味またはよく似た崩し字を処理済み候補とする。ただし、大きな丸・長い線・隣欄から通過した囲みだけでは処理済みにしない。図書カード2欄が済でも、初回学費欄に個別の済印がなければ学費割引は未処理
- 保存内容: 原本画像URL、画像取込日時、両者の学年・氏名・TEL、3特典の状態、AIメモ
- 保存経路: 原本画像は成績管理共通GASの `uploadEntryImage` でGoogle Driveへ保存。管理レコードは `REFERRAL_CARD_V1` を付け、`saveWish`／`getAllWishes` の互換経路で保存・取得
- 一覧機能: 氏名・TEL検索、すべて／未完了／完了の絞り込み、3特典の個別更新、原本画像リンク
- 運用注意: OCR結果は保存前に人が確認する。個人情報画像・原本URLをGitHubや公開台帳へ保存しない
- 確認日: 2026-08-18。公開URL HTTP 200、空欄カードで既存AIサーバーの画像認識接続を確認
- 関連入口:
  - スタッフ用アプリ: https://stepkobetsu-hub.github.io/seiseki-kanri/
  - STEP業務ホーム: https://stepkobetsu-hub.github.io/step-workspace/
  - STEPシステム資産管理台帳: https://stepkobetsu-hub.github.io/step-system-registry/

## 遅刻・欠席・早退連絡／STEP配信システム連携

- 保護者向け本番フォーム: https://stepkobetsu-hub.github.io/step-form/
- GitHub正本: https://github.com/stepkobetsu-hub/step-form
- 公開ブランチ／正本ファイル: `main`／`index.html`
- Apps ScriptプロジェクトID: `1d5p77ukBLgeWBJ0cKwCB0ZUui4iVkI-IMIeJqp_15GH3QtzByv3O6xGC`
- Apps Script編集画面: https://script.google.com/u/0/home/projects/1d5p77ukBLgeWBJ0cKwCB0ZUui4iVkI-IMIeJqp_15GH3QtzByv3O6xGC/edit
- Apps Script Webアプリ: https://script.google.com/macros/s/AKfycbzLgGFzZJvmXyZLT8xN61fqO2ao599f9oMA2xIZV-2es0sc9n4G0KlDX1nkKCm11PKwAQ/exec
- 回答データ正本: [遅刻・欠席・早退連絡（回答）](https://docs.google.com/spreadsheets/d/1c2He5p_FMXGq0Gor74wIrJKtdBvTdjmO992ZkNSVuLQ/edit)
- 回答正本シート: `★欠席遅刻`
- 2026-08-25管理者メール一覧仕様: 件名は`氏名:連絡内容 【神領／大手】`、本文1行目にも同じ連絡内容を表示する。連絡内容は`欠席`、`遅刻:5～15分`、`遅刻:15～30分`、`遅刻:30分以上`、`早退希望`とし、`新しい連絡が届きました`は削除する
- GitHub件名対応コミット: `c7a0918c45262f85ca9b647a50f56cd14c3660e5`
- Apps Script最終件名式: `` `${p.name}:${contactSummary} 【${schoolLabel}】` ``。本文1行目は `` `${contactSummary}` ``
- 反映状況: GitHubフォームと資産管理台帳は更新済み。Apps Scriptは保存後、既存デプロイIDを維持して新バージョンへ再デプロイし、実メールでの表示確認が必要
- 更新方法: フォーム画面はGitHub `main`を更新する。メール件名・Sheet保存処理は上記Apps Script編集画面で変更し、既存WebアプリのデプロイIDを維持して新バージョンへ更新する


- 回答データ正本: [遅刻・欠席・早退連絡（回答）](https://docs.google.com/spreadsheets/d/1c2He5p_FMXGq0Gor74wIrJKtdBvTdjmO992ZkNSVuLQ/edit)
- Spreadsheet ID: `1c2He5p_FMXGq0Gor74wIrJKtdBvTdjmO992ZkNSVuLQ`
- STEP配信システムが読むシート: `★欠席遅刻`
- 回答項目: タイムスタンプ、生徒名、校舎名、対象日、理由、欠席・遅刻・早退の内容など
- 保護者向け連絡フォーム入口（STEP配信システムの案内テンプレートに記載）: https://x.gd/WfTJM
- 実装上の接続: `stepkobetsu-hub/step-message-center` の `Code.gs` に `DEFAULT_ABSENCE_ID` と `ABSENCE_SHEET_NAME` を定義
- データの流れ: 回答Google Sheet `★欠席遅刻` → `refreshAbsenceCache()` → STEP配信システム側 `欠席キャッシュ` → Web画面の欠席・遅刻連絡一覧
- 2026-08-13履歴版: 履歴タブを開くと直近10件を新しい順に自動取得。開封確認撤去 `159cecd`。Brevo Webhook・専用Script Properties・「開封キャッシュ」シートも削除済み
- 送信結果確認: 送信結果自動確認 `1608316`。同じ送信要求IDのログだけを照合し、受付済みなら送信完了と表示する。送信POST自体は再試行せず重複送信を防止する
- 送信後表示: 送信後全生徒表示 `ca24e07`。送信成功後は再通信せず、全校舎・全生徒・検索欄空・学年昇順へ戻す
- 更新方法: 回答先を変更する場合は、Google Formの回答先だけでなく、`Code.gs` のSpreadsheet ID、対象シート名、フォーム送信トリガー、手動更新、60秒自動更新をすべて照合する
- 確認根拠（2026-08-17）: Google Sheet正本のタイトル・Spreadsheet ID・`★欠席遅刻`見出しと、GitHub正本 `Code.gs` の `DEFAULT_ABSENCE_ID`／`ABSENCE_SHEET_NAME`、`app.js` の欠席一覧表示処理が一致
- 2026-09-23 Ver.31.6高速化: 起動時のテンプレート・生徒・欠席スナップショット取得を同時開始し、端末保存データを通信待ちなしで表示する。手動更新は現在の一覧を即時表示して約1.2秒でボタン操作を戻し、元シート全件確認はバックグラウンドで継続する。完了時に最新一覧と更新時刻へ自動差替えする。
- Ver.31.6確認結果: GitHub Pages公開、欠席一覧の即時表示、手動更新ボタン約1.2秒復帰、バックグラウンド確認完了後の更新時刻表示を確認。メール送信処理、回答正本、Apps Script WebアプリURLは変更なし。
- 2026-09-23 欠席更新ボタン表示: ボタン名を「手動更新」へ変更し、「※送信前に必ず更新！」を外側の赤文字から緑のボタン内2段目へ移動。更新中も表示を維持する。

## STEP業務ホーム（次回はここから着手）

### 現行本番

- 本番URL: https://stepkobetsu-hub.github.io/step-workspace/
- GitHub正本: https://github.com/stepkobetsu-hub/step-workspace
- 公開ブランチ: `main`
- 現行コミット: `217a3aa`（2026-08-14）。再作成の基点は `031a986`。
- 共有設定: 版5を基礎に、必須カード「お友達紹介カード読み取り」「全県模試受験票作成」「V-code ID＆Pass 印刷」「証憑自動回収」を追加した7項目・43カードを全パソコンで表示。
- 再作成ページ: https://stepkobetsu-hub.github.io/step-workspace/rebuild-workspace.html
- 復旧補助ページ: `recover-workspace.html`、`repair-workspace-v2.html`。通常運用では使用せず、障害調査時だけ内容を確認して使う。

### 現行の7項目とカード数

1. 生徒・授業（7件）
2. 時間割（4件）
3. 連絡・受付（8件）
4. 管理・運営（8件）
5. 請求・会計（4件）
6. 講師・給与（7件）
7. ポータル・ホーム（5件）

2026-09-01時点は合計42カードで請求関連を1カードに統合していた。2026-10-04、利用者指定により「請求システム」と「請求書作成システム」の2カードへ分離した。利用者が貼り付けた2026-08-14時点の39カードを再作成基礎とし、「お友達紹介カード読み取り」「全県模試受験票作成」「V-code ID＆Pass 印刷」「証憑自動回収」の4件を管理・運営へ必須追加した。証憑自動回収はWindowsデスクトップアプリであり、Web起動URLは設定しない。URLを確定できなかった4件は、誤ったリンクを開かないようカード名の先頭へ「リンク切れ」を付け、鉛筆ボタンから後で正しいURLへ修正できるようにした。

### URL要確認の4カード

- 生徒マスタ
- 欠席・遅刻連絡
- 講師マスター／給与明細
- 同名で2枚ある「夏休み講習時間割（個人用→全体時間割作成）」のうち、端末からURLを回収できなかった1枚

正しい本番URLを確認したら、STEP業務ホームの鉛筆ボタンで「リンク切れ」を外してURLを設定する。更新後は共有保存の完了表示と版番号を確認し、別ブラウザでも反映を確認する。URLや個人情報を推測で登録しない。

### 機能・保存仕様

- 既存スタッフ共通認証を利用し、権限2・3・4を対象とする。明示的にログアウトするまで端末の安全なセッション情報を利用する。
- 項目名・項目順・カード・カード順・項目間移動・利用端末・カード編集・アーカイブ・お気に入りを管理できる。
- 項目とカードはドラッグ＆ドロップで並べ替え・移動できる。左項目一覧へのカードドロップにも対応する。
- カードはすべて別タブで開く。Google Sheetsマーク、PC／スマホ／両方、ハートのお気に入り、鉛筆編集、アーカイブ操作を保持する。
- 共有設定は認証済みバックエンドの `getWorkspaceConfig`／`saveWorkspaceConfig` を使い、端末のlocalStorageは高速表示と一時キャッシュに使う。
- 共有保存時は、読み込んだ共有版番号を `expectedVersion` として必ず送る。バックエンドはScriptLock内で現行版と照合し、古い版または版番号なしの保存を `WORKSPACE_VERSION_CONFLICT` として拒否する。競合時は現行共有設定を返し、画面側で最新版を再読込して変更のやり直しを案内する。
- 現行の再作成設定は `replaceCatalog: true`。共有設定版5の39カードを基礎に、必須カード「お友達紹介カード読み取り」「全県模試受験票作成」「V-code ID＆Pass 印刷」「証憑自動回収」を追加して43カードを表示し、それ以外の別カードは自動で混ぜない。
- 共有設定内の追加カードはカードIDで識別する。同じURLや同じページ内のハッシュを使うカードでも、IDが異なれば重複排除せず表示する。これにより7項目・43カードを全件表示する。
- ログイン画面は保存済みカタログを先に表示し、台帳・共有設定の通信は背景で行う。通信障害だけを理由に、表示可能な保存済みホームから直ちにログアウト画面へ戻さない。

### 2026-08-13〜14の障害と復旧履歴

- 当初は項目・カード配置の大部分がブラウザごとのlocalStorageにあり、同じアカウントでも別パソコン・別ブラウザで異なる配置が見えた。
- 全端末共有APIを追加した後、古い配置を持つブラウザから更新・保存したため、サーバー側へ古い配置が上書きされた。
- 最新タブを識別するため「5555」カードを追加し、同一Chromeから復旧データを抽出。項目情報が欠けていたため、最終的に利用者が貼り付けた全画面一覧から7項目・39カードを再作成した。
- 復旧用コミット: `9c4281d`（端末配置復旧ページ）、`69c4cf8`（7項目復旧補助）、`031a986`（39カード再作成と再作成一覧優先）。
- 共有設定バックエンドのGitHub記録: `stepkobetsu-hub/seiseki-kanri` コミット `cc005ad`。Apps Script側は共有設定対応版を既存デプロイへ反映済み。秘密値・セッショントークンは本台帳へ記載しない。
- 2026-08-14に版競合防止を追加。フロントエンド `1653eb7`、共有設定バックエンド `stepkobetsu-hub/seiseki-kanri` の `5303698`。Apps Scriptは既存デプロイを維持してバージョン67へ更新済み。古いタブ、古いブラウザ、旧フロントからの保存は最新版を上書きしない。
- 同日、本番確認で共有設定39件のうち同じURLを持つ別カードが重複扱いされ、画面上では一部が欠ける問題を確認。`217a3aa` で追加カードの同一URLを許容し、カードIDが異なる39件をすべて表示するよう修正した。

### 次回変更時の必須手順

1. 作業開始前に、古いSTEP業務ホーム、復旧ページ、再作成ページのタブをすべて閉じる。閉じ忘れた旧タブから保存してもバックエンドが版競合として拒否するが、操作混乱を避けるため原則は閉じる。
2. 新しいタブで本番を開き、7項目・43カードと「管理・運営」のお友達紹介カード読み取り、全県模試受験票作成、V-code ID＆Pass 印刷、証憑自動回収、最新の共有表示を確認する。
3. `stepkobetsu-hub/step-workspace` の `main`、本台帳の本節、直近コミットを先に読む。
4. 変更は新しい1つのタブだけで行い、保存完了後の共有版番号を記録する。
5. 別ブラウザまたは別パソコンで再読込し、同じ項目・カード・順番・URLが表示されることを確認する。
6. 古いページから「この配置を全端末へ反映」や編集操作を行わない。現行バックエンドは古い版の保存を拒否して最新版を返すため配置は巻き戻らないが、競合メッセージ後は最新版で変更をやり直す。
7. コード変更時は `npm test`、GitHub Pages、ログイン維持、検索、カード編集、ドラッグ＆ドロップ、共有同期、PC・スマホ幅を確認する。

### 今後の改善候補

- 保存前の自動バックアップと、管理画面からの版履歴・復元を追加する。
- URL要確認4カードの正式URLを台帳で確定し、「リンク切れ」を解消する。
- 認証情報そのものをlocalStorageへ長期保存せず、安全なセッションだけでログイン維持する設計を継続確認する。

## 請求関連システムの識別（最初に確認）

### A. 請求管理システムV3.1（学費計算・請求データ作成）

- Apps Scriptプロジェクト名: `請求システム2026NEW`
- Apps Script編集URL: https://script.google.com/home/projects/1FQElz87j5yB-FNwuDE9LJ3_nD8rzF_vIGTTWKDr15KDygGxXnZLlXhIp/edit
- 画面で確認するファイル: `コード.gs`、`BillingV31_Index.html`、`BillingV31_Auth.gs`、`BillingV31_InvoiceMail.gs`
- 現行デプロイID: `AKfycbxzkE1tQRyB_Ca4bfPKYWIkpTukIVPMWKf2ETE7yN7qROJk0VyOlvxaJ9GGI5p-6pGb`（既存ID維持、2026-08-12にバージョン74へ更新）
- 確定権限仕様: 模試マスタと模試申込は、AK権限2以上（2・3・4）で追加・編集・削除・一括登録・請求対象ON/OFF・全員チェック・全解除・チェック済み申込の一括削除が可能。権限1以下は拒否する。
- 模試仕様: 対象学年の在籍生徒を全員一覧表示し、右端の請求対象チェックで受験／非受験を管理する。全員チェック・全解除・個別調整に対応。チェックONの生徒のみ模試代を請求する。非受験者を削除して管理する旧方式は廃止。チェック済み申込データの一括削除は管理操作として用意し、削除後も生徒は一覧に残って請求対象OFFとなる。
- 模試データ保存: `模試申込` の6列目を `請求対象` Boolean（TRUE/FALSE）として明示保存する。旧行は従来の請求状態をONとして安全移行し、今後は行の存在ではなくBoolean TRUEだけを請求計算・請求確認・MF等の元データへ含める。
- 模試実装・検証: `コード.gs` の `ensureMockBillingSchema_`、`billingImpl_getMockBillingRoster_`、`saveMockBillingTargets_`、`billingImpl_deleteCheckedMockBillingTargets_`、`readMockTestEntries_`、`BillingV31_Index.html` の模試一覧UI、`BillingV31_Auth.gs` のAK>=2ルーティングを更新。2026/09「第３回愛知全県模試」対象62名で全解除、全選択、個別OFF、再読込保持、OFFの請求抽出除外、別月・別模試非干渉、権限設定、状態復元を確認。
- 用途: 生徒マスタ・時間割マスタ・料金表を参照して、学費計算と請求データを作成する。
- 注意: このプロジェクトはSTEP請求書PDF作成・配信システムではない。Cloudflare版コードやPDF配信用Script Propertiesを設定しない。

#### 2026年8月12日 請求CSV連携・月次操作UI更新

- 請求明細連携: 「請求書PDF作成・配信へ進む」で渡すCSVは、合計1項目への集約を廃止し、授業料・諸経費・教材・模試・調整等の明細名と金額を最大8明細まで個別に保持する。件名と明細を分離して保護者向け請求書へ渡す。
- 在籍更新後の再作成判定: 在籍更新時刻と請求再作成時刻をDocument Propertiesへ記録して比較する。古い単一フラグだけが残り、再作成済みでもCSV出力を拒否する不具合を解消した。
- 月次操作手順: ホームカード右側に、①在籍生徒を今すぐ更新、②今月の請求設定、③請求作成、④エラーチェック、⑤請求確認を表示する。
- エラーチェック: ④は請求を再作成した後、`Errors` 画面へ自動移動し、`getErrorRowsForAdmin` で最新のエラー一覧を読み込む。③の請求作成だけを呼ぶ旧配線は廃止した。
- 処理表示: 作成中・読込中などは画面中央の小型パネルで表示し、完了も中央へ約3秒表示して自動的に消す。
- 工事中表示: ホームカードと左ナビの「PDF・メール送信」は「PDF・メール送信（工事中）」と表示する。
- 本番更新履歴: v68 全請求明細CSV連携、v69 在籍更新・請求再作成時刻判定、v70 中央処理表示、v71 ①〜⑤・工事中表示・中央通知小型化、v72 エラーチェック後のエラー一覧自動表示。すべて既存デプロイIDを維持。
- 変更ファイル: `コード.gs`、`BillingV31_Index.html`。`BillingV31_InvoiceMail.gs`、認証方式、既存デプロイIDは維持した。

#### 2026年8月12日 CSV品名・備考・振込先設定（v73）

- CSV品名簡略化: 明細名の先頭に付く「追加口座」「追加講座」「模試：」をCSV出力時に除去する。講座名・模試名本体と金額は維持する。
- 備考W列: 全員共通の標準文言を `個別指導ステップ（運営：株式会社エデュクレスト）` とする。中3は次行へ `※中３は９月より直前講座が必修受講となります。` を追加する。
- 振込先X列: 口座振替対象者の振替日を含む既存自動文言を維持する。設定による自動／追加／置換／空欄を選べるが、初期状態では従来の自動判定を変更しない。
- 管理画面: 左ナビへ「備考・振込先設定」を追加。全員・学年・生徒別に、W列とX列の追加／置換／自動／空欄を設定できる。設定の一覧、編集、有効・無効、削除に対応する。
- 設定保存: 専用シート `備考・振込先設定` を使用し、設定ID、対象種別、対象値、列、動作、文言、有効・無効、更新日時を保存する。適用優先順は全員→学年→生徒。全員標準備考と中3追加備考を初期登録済み。
- 既存機能保護: 学費計算、対象生徒選択、口座振替可否、振替日の自動計算、料金、CSV列順・116列構成、認証、既存デプロイIDを維持。STEP請求書PDF作成・配信システム側は変更していない。
- 検証: 中3の2行備考、中3以外の標準備考、振込先自動文言、CSV品名の接頭語除去、CSV 116列維持、設定シート初期化を確認。Apps Scriptの `testBillingTextSettingsLogic` と `testBillingTextSettingsInitialization` は実行完了。
- 本番: `請求システム2026NEW` を既存デプロイIDのままバージョン73へ更新。説明は「備考・振込先設定・CSV品名簡略化 2026-08-12」。
- 復旧: 問題時は既存デプロイをバージョン72へ戻す。2026-08-12 10:05時点の全ソースを復元用ZIPとしてローカル保管済み。個人情報・CSV実データ・秘密値は保存していない。

#### 2026年8月12日 振込先自動ルールの見える化（v74）

- 現行コード調査結果: ☆マスタN列は `row[13]` を読み、TRUE、1、○、〇、済、振替OKを有効として扱う。実際の対象判定は「生徒番号1300以下は従来互換で対象、1301以上はN列が有効な場合だけ対象」。この条件は変更していない。
- 引落日調査結果: `getPaymentDue_` は対象請求月の前月27日を固定で返す。土日・祝日を翌金融機関営業日へ補正する処理は現行コード内に存在しないため、新しい簡易判定を追加せず、画面にも「営業日補正なし」と明記した。
- 設定画面: 「振込先 自動設定」セクションへ判定元、実際の現行判定、現在の請求設定で使う自動引落日、自動文言、対象外時の空欄、N列と現行自動判定の件数を表示する。☆マスタN列は参照のみで書き換えない。
- 実データ確認: 在籍91名、N列口座有効80名、N列未設定11名、現行自動判定の対象80名、対象外11名。現在の自動引落日は2026/08/27。
- 例外設定: 学年別・生徒別に「自動設定を使用【デフォルト】」「自動文言に追記」「指定文言で置換」「空欄にする」を選択可能。「自動設定を使用」は広い対象の例外を解除し、その生徒の現行自動判定へ戻す。
- 検証: 例外なしの自動文言維持、生徒別空欄、生徒別置換、自動復帰、1300以下／1301以上の現行判定、2026/08/27、日曜2026/09/27が現行どおり補正されないこと、実データ件数集計を確認。Apps Script試験2件は実行完了。
- 本番: 既存デプロイIDを維持してバージョン74へ更新。説明は「振込先自動ルール表示・例外設定強化 2026-08-12」。
- 復旧: 問題時はバージョン73へ戻す。v73全ソースの復元用ZIPをローカル保管済み。

#### 2026年9月26日 請求管理ホームの請求書連携ボタン整理（v101）

- 対象: Apps Script `請求システム2026NEW` の `BillingV31_Index.html`。
- 本番反映: 2026-09-26 15:42、バージョン101。既存本番URL・既存デプロイIDは変更なし。
- 「CSVデータで請求書を作成」: 304×69px。従来のCSV生成・自動受け渡し処理を維持。
- 「請求書作成・配信アプリへ」: 304×69px。CSV生成・保存・データ受け渡しは行わず、`https://stepkobetsu-hub.github.io/invoice-pdf/` を別タブで開く。遷移先表示を確認済み。
- 「連携用CSVを保存（通常は不要）」: 304×48px、文字サイズ12px、低コントラスト表示。従来のCSV保存処理を維持。
- 変更範囲: ホーム画面のボタン表示・配置・スタイルのみ。請求計算、CSV内容、明細、認証、請求確認、MF CSV、リコーCSV等は変更していない。

### B. STEP請求書PDF作成・配信システム

- 利用者向け画面: https://stepkobetsu-hub.github.io/invoice-pdf/
- GitHub正本: https://github.com/stepkobetsu-hub/invoice-pdf
- Apps Scriptプロジェクト名: `STEP請求書PDF作成・配信システム`
- Apps Script編集URL: https://script.google.com/home/projects/1SnTqPE8bSQKLkiJI6rPo-7WGQDZoqGpwY7LAAox3FFsj3sGstnHf41X1/edit
- Apps ScriptプロジェクトID: `1SnTqPE8bSQKLkiJI6rPo-7WGQDZoqGpwY7LAAox3FFsj3sGstnHf41X1`
- 現行デプロイ: 既存デプロイIDを維持。2026-09-26 14:25にApps Scriptバージョン61へ更新済み。デプロイIDは変更なし。従来記録のv39・v60は過去履歴として扱う。
- デプロイID: `AKfycbwo1DdSQ2eUVVU35v1TqermHTgIEsT1u4U-M_67KfA50VelbHsh28W_pec56OlyBkxqaw`
- WebアプリURL: https://script.google.com/macros/s/AKfycbwo1DdSQ2eUVVU35v1TqermHTgIEsT1u4U-M_67KfA50VelbHsh28W_pec56OlyBkxqaw/exec
- 接続Spreadsheet: `STEP請求書PDF作成・配信システム`（ID `1NXdr3f_GCQ2CAuyy0i_Ap0dC5w4cKRgNbUAfdolTN0Y`）
- 接続Spreadsheet直接URL: https://docs.google.com/spreadsheets/d/1NXdr3f_GCQ2CAuyy0i_Ap0dC5w4cKRgNbUAfdolTN0Y/edit
- Apps Scriptファイル: `Code.gs`、`Download.html`、`appsscript.json`
- 誤選択防止（2026-09-26確認）: 類似名の別Apps Script `STEP請求書PDF・配信システム（Cloudflare連携）` が存在する。管理画面で「Cloudflare連携 v0.1...」等が表示される別プロジェクトは正本ではないため、編集・デプロイ・Script Properties変更を行わない。正本判定は必ずプロジェクトID `1SnTqPE8bSQKLkiJI6rPo-7WGQDZoqGpwY7LAAox3FFsj3sGstnHf41X1` と上記デプロイIDの両方で照合する。
- Cloudflare切替ブランチ: `agent/cloudflare-production-switch`、PR #12、接続設定コミット `deb5e57`
- Cloudflare Worker: `step-invoice-api`
- Worker URL: https://step-invoice-api.stepkobetsu.workers.dev
- Worker Version: `a15d34ed-fe4d-494d-a677-79be2ca7bbac`
- D1: `step-invoice-db`（binding `DB`）
- 非公開R2: `step-invoice-pdfs`（binding `PDFS`）
- 2026-08-10確認: D1マイグレーション3件適用済み、R2接続済み、Worker `/health` は `ok=true`・`storage=cloudflare-r2`。Worker管理API自体は認証済みローカル環境から `ok=true` を確認済み。
- Apps Script結合試験: `CLOUDFLARE_ADMIN_API_KEY` とWorkerの `ADMIN_API_KEY` を同期し、`testCloudflareIntegration` の実行完了を2026-08-10に確認。秘密値は台帳へ記録しない。
- Apps Script: 上記プロジェクトを専用正本として確認済み。`請求システム2026NEW` は明確に対象外とする。
- 安全設定: メール送信は宛先・件数を確認してキューへ登録し、バックグラウンドで処理する。送信許可フラグやAPIキーなどの秘密値は台帳へ記録しない。
- 秘密情報: `ADMIN_API_KEY`、`TOKEN_PEPPER`、Apps ScriptのScript Properties実値は台帳・GitHubへ記録しない。

#### 2026年9月26日 新規取引先の請求書送信障害対応

- 症状: 新規生徒1331およびダミー1332の請求書送信で、当初は生徒マスタ確認20秒タイムアウト、その後 `INTERNAL_ERROR` / `INVOICE_API_INVALID_RESPONSE` / `INVOICE_API_RETURNED_HTML` が発生。
- 生徒マスタ確認: 1331・1332ともメールアドレス登録を確認。新規生徒のメール未登録が原因ではなかった。
- Apps Script正本: プロジェクトID `1SnTqPE8bSQKLkiJI6rPo-7WGQDZoqGpwY7LAAox3FFsj3sGstnHf41X1` を正本として再確認。2026-09-26 14:25に既存デプロイID維持でv61へ更新。
- Cloudflare→Apps Script通信: ContentServiceのリダイレクトを通常の `redirect: follow` で処理するよう修正。GitHub Actionsの本番ヘルスチェックで最終URL `script.googleusercontent.com`、HTTP 200、`application/json` 応答を確認。
- PDFアップロード障害: D1取引先はUUIDの `partner_id` を使う一方、PDFアップロード側が既存顧客にも `partner:<顧客コード>` を作っていたため、既存顧客コードとの競合／外部キー不整合を起こし得る構造を修正。既存 `customer_code` の `partner_id` を再利用する。
- Cloudflare本番: 修正コミット `581acf7` のDeploy Cloudflare Workerが2026-09-26に成功。
- Gmail確認: `mintcocoajasmine@gmail.com` の受信箱を接続済みGmailで確認可能。請求システムの実送信確認時は、Brevo/請求システムからの到着を受信箱で照合する。
- 注意: Gmailから直接送ったメールは請求システムの送信経路検証にはならないため、最終確認は請求アプリの「この内容で送信」→受信箱到着までを1セットで確認する。

#### 2026年9月26日 請求書メール送信トラブル解消・関連UI整理

- 対象: `STEP請求書PDF作成・配信システム`（GitHub `stepkobetsu-hub/invoice-pdf`）と、連携元のApps Script `請求システム2026NEW`。
- 新規生徒テスト: 1331 福山七都、1332 山田太郎（ダミー）でメール送信確認。両名とも生徒マスタのメールアドレス登録を確認済み。1332は `mintcocoajasmine@gmail.com`。
- 初期障害1: 宛先メールアドレス確認が20秒でタイムアウト。生徒マスタ検索待ち時間を60秒へ延長し、公開JSのキャッシュ更新を実施。
- 初期障害2: `INTERNAL_ERROR`。Cloudflare配信URL作成の一括D1処理で失敗した場合に逐次処理へフォールバックする修正を追加。
- デプロイ障害: GitHub ActionsのUIテストが古いJSバージョン文字列を期待して失敗し、Workerの本番デプロイが中断していた。テストを更新し、以降のDeploy Cloudflare Worker成功を確認。
- Apps Script通信障害: `INVOICE_API_INVALID_RESPONSE` → `INVOICE_API_RETURNED_HTML`。Cloudflare→Apps ScriptのContentServiceリダイレクト処理を通常の `redirect: follow` へ修正。GitHub Actionsの本番ヘルスチェックで最終URL `script.googleusercontent.com`、HTTP 200、`application/json` 応答を確認。
- Apps Script正本再確認: 正しいプロジェクトIDは `1SnTqPE8bSQKLkiJI6rPo-7WGQDZoqGpwY7LAAox3FFsj3sGstnHf41X1`。類似名の別Apps Script `STEP請求書PDF・配信システム（Cloudflare連携）` は正本ではなく、編集・デプロイ対象外。正本を2026-09-26 14:25にv61へ更新し、既存デプロイIDを維持。
- PDFアップロード障害: D1の既存取引先がUUID `partner_id` を持つ一方、PDFアップロード側が `partner:<顧客コード>` を生成していたため、既存取引先で競合／外部キー不整合が起こり得る構造を修正。既存 `customer_code` の `partner_id` を再利用するよう変更し、Worker本番デプロイ成功を確認。
- Gmail確認: 接続済みGmailで `mintcocoajasmine@gmail.com` の受信確認が可能。請求システムの実送信確認は、請求アプリ側の送信操作→Gmail受信確認までを1セットとする。Gmailからの直接送信は請求システム経路の検証には使わない。
- 請求管理ホームv101（2026-09-26 15:42）: `BillingV31_Index.html` のみ変更。本番URL・デプロイID維持。
  - `CSVデータで請求書を作成`: 304×69px。既存のCSV生成・自動受け渡し処理を維持。
  - `請求書作成・配信アプリへ`: 304×69px。CSV処理なしで `https://stepkobetsu-hub.github.io/invoice-pdf/` を別タブで開く。
  - `連携用CSVを保存（通常は不要）`: 304×48px、文字12px、低コントラスト。従来のCSV保存処理を維持。
- 追加UI要望（Codex側で対応依頼済み）:
  - `連携用CSVを保存（通常は不要）` をさらに小型化し、説明文「請求作成、確認、CSV出力、各種設定をこの管理画面から操作できます。」右側付近へ移動。
  - `CSVデータで請求書を作成` と `請求書作成・配信アプリへ` を左詰め。
  - `請求書作成・配信アプリへ` に請求書アプリで使用している￥系ファビコンを表示し、背景色も別色にする。
- 請求書アプリ側の運用要望:
  - 一度ログインしたら、利用者が明示的にログアウトしない限りログイン状態を保持する。
  - 右上の「通常送信」付近へ `請求システムへ` ボタンを設け、`https://script.google.com/macros/s/AKfycbxzkE1tQRyB_Ca4bfPKYWIkpTukIVPMWKf2ETE7yN7qROJk0VyOlvxaJ9GGI5p-6pGb/exec` へ移動できるようにする。
- 資産管理上の注意: 正本Apps Script、接続Spreadsheet、WebアプリURL、GitHub正本を分けて記録し、類似名の別プロジェクトを誤って編集しない。

#### 2026年9月2日 列幅調整

- 請求書一覧画面は、左メニューと請求書一覧の境界をドラッグして幅を調整でき、設定幅をブラウザへ保存する。
- 左メニューは最小64pxまで縮小でき、120px以下では「請」「領」「取」「履」「設」等の四角いアイコンだけを表示する。
- 請求書一覧は最小100pxまで縮小でき、160px以下ではチェック欄と生徒名の一部だけを表示して、右側の請求書プレビューを広く確保する。
- 一覧カードの請求書No.は生徒名と同じ段の右端へ配置し、カードを狭めても作成日時と番号が横幅を取り合わない構成とする。
- 境界線のダブルクリックで標準幅へ戻す。キーボードの左右キー、Home、Endでも調整可能。
- プレビューがA4一枚のときは内部の高さ制限を外し、ブラウザ全体のスクロールで一枚を続けて確認する。複数ページのときだけプレビュー枠内スクロールへ切り替える。

#### 2026年8月12日 更新・検証履歴

- 過去の確認状態: `本番稼働中（100件送信を約65秒で完了確認）`。この負荷試験結果は、後続の明細連携・取込順更新後も履歴として保持する。
- Worker更新履歴: 100件送信確認時 `7b6dbbe4-1fea-4374-a5dd-9bb8d043d2a2`、開封段階・アプリ内DL分離時 `a62f70e6-d8d6-4261-b43d-8a3a41160324`、現行は後記 `a15d34ed-fe4d-494d-a677-79be2ca7bbac`。
- GitHub正本: `stepkobetsu-hub/invoice-pdf` の `main`。確認時の最新コミットは `c9f00a58`。
- 新規請求書番号: 新規作成画面を開くたびに既存請求書番号の最大値＋1を自動入力する。番号欄は編集可能で、数字なら桁数を固定しない。同じ番号が既に存在する場合だけ新規保存を拒否する。
- ログイン: スタッフ共通認証の永続セッションを利用し、請求書アプリ側の通信エラーでは端末のログイン情報を削除しない。本人がスタッフ用アプリで明示的にログアウトするまで維持する。
- CSV一括作成: 請求日の形式を保存前に正規化。同一CSVを再度取り込んだ場合も別請求書として作成する。CSV内の許可されたメールアドレス列を利用可能。
- 一括送信: 再送時は保存済みPDFを再利用し、Cloudflareで最大100件の配信URLを一括発行してキューへ登録する。D1の一括上限内で新URL100件を作成後、旧URLを一括無効化する。
- 送信負荷試験: 指定されたテスト用3宛先を使った100件の実送信を2026-08-12に実施。開始 `2026-08-11T17:41:31.747Z`、最終送信済み `2026-08-11T17:42:36.802Z`、約65秒。配信履歴100件すべて「送信済み・未アクセス・正常」を確認。受信箱での到着確認とは区別する。
- 請求書一覧: 100件ずつ表示し「さらに読み込む」で追加表示。全選択チェック、一括メール送信、一括削除、一括入金（日付指定）、選択解除を維持。「すべての検索結果を選択する」は使用しない。
- 一覧表示: カードは約8件分の高さを上限とし、それ以降は一覧内スクロール。カード余白と送信状態表示を小型化し、「入金済」は11pxで表示。
- 詳細表示: 取引先名・作成日・請求書番号・入金情報をコンパクトに整理。メモとタグは作成日側の次の行へ横並びで表示。操作ボタンは高さ38pxの1段表示。
- 画面遷移: 通常起動時は請求書一覧。ブラウザ更新では現在ページを維持し、請求書一覧へ強制移動しない。STEPロゴは請求書一覧へ戻る。
- 接続表示: 画面名は「請求書作成＆送信システム」。資産台帳上の正式名称は「STEP請求書PDF作成・配信システム」。
- 検証: JavaScript構文検査、UI、請求書ワークスペース、領収書、デモ保存・バックグラウンド送信、Cloudflare基盤・セキュリティの自動テストを通過。
- 開封表示: メールを開いた段階は「開封」、メール内URLを押した段階は「開封2」、PDFを表示した段階は「開封3」。複数表示せず、到達済みの最高段階1つだけを表示する。
- DL済: スタッフによるアプリ内PDFダウンロードだけを記録し、受信者側のURLアクセス・PDF表示とは分離する。表示位置は一覧カードの件名右横、9pxの小型表示。D1 migration `0007_invoice_open_levels.sql` で `invoices.app_downloaded_at` を追加。
- PDF複数ページ: 明細が多い場合は全品目を複数ページへ出力。1ページ目には入るだけ明細を配置し、2ページ目以降は生徒名・住所を繰り返さず明細の続きから表示する。税率別内訳・小計・合計、振込先、備考はそれぞれ分割しないブロックとして、残り領域へ入るものだけ前ページへ配置する。偶数明細行は薄色、フッターは下端余白内に配置する。
- 新規・複製・デモ: 通常の新規作成は取引先欄を空欄にし、複製時だけ元の取引先を引き継ぐ。デモ送信は取引先空欄、テスト100円、テスト割引-100円、請求0円のテンプレートを維持する。旧テスト送信モードは削除し、デモ送信は維持する。
- 検証追加: PDF複数ページ、再送リンク保持を含む全自動テストを通過。GitHub Pagesの最新版ファイル、Worker `/health`、D1 `app_downloaded_at` 列を本番で確認。
- 主要コミット: `df612e9`（バックグラウンド送信）、`f31216d`（一覧・詳細表示調整）、`67b306a`（100件配信URL一括発行・再送PDF再利用）、`534cbd0`（D1一括上限対応）、`571ce1f`（請求書番号・ログイン維持）、`b6d1c50`（公開キャッシュ更新）、`9ccd505`・`15ec788`・`c51518b`（PDF複数ページと出力ブロック配置）、`fff7068`・`1dec174`（開封段階・アプリ内DL分離と公開更新）、`94a5007`（全明細取込・一覧比較）、`c9f00a58`（CSV再取込時刻更新）。Apps Script v39。現行 Worker Version `a15d34ed-fe4d-494d-a677-79be2ca7bbac`。
- 確認済み事項: 同一CSV再取込でも別請求書を作成／最大100件のバックグラウンド送信／100件実送信を約65秒で完了／配信履歴100件すべて正常／一覧カード約8件／メモ・タグを作成日側の次行へ配置／請求管理システムV3.1と分離。

#### 2026年8月12日 請求明細・CSV取込順更新

- 明細取込: 請求管理システムV3.1から受け取るCSVの明細をすべて解析し、授業料・諸経費等を別明細としてPDFへ表示する。合計だけの1明細へ戻さない。
- 一覧の基本順: 新しいCSV取込グループを請求書一覧の最上段へ表示する。同じ取込グループ内は顧客コード（生徒番号）の大きい順とする。
- 再取込時刻: 同じ請求書番号を再取込した場合、D1の `created_at` も今回の取込時刻へ更新する。初回取込時刻が残って過去のダミー・手入力請求書より下へ並ぶ不具合を解消した。
- GitHub反映: PR #24（merge `94a5007`）で明細取込と一覧比較処理、PR #25（merge `c9f00a58`）でD1再取込時刻更新をmainへ反映した。
- Cloudflare反映: Worker `step-invoice-api` をVersion `a15d34ed-fe4d-494d-a677-79be2ca7bbac`へ更新。`/health` の `ok=true`・`storage=cloudflare-r2`を確認した。
- 検証: 一覧比較のcore test、Cloudflare invoice workspace test、`assets/core.js`・`assets/app.js`・`cloudflare/src/index.js`の構文検査を通過した。依存パッケージのネットワーク取得を要する全テストは未実行として区別する。
- 保護事項: 個人名、実CSV、PDF、メールアドレス、APIキー、Script Properties実値は台帳へ保存しない。

### 今後の請求関連調査ルール

1. 「学費・コース・料金・MF CSV」はAを開く。
2. 「請求書PDF・取引先・メール・ダウンロードURL」はBを開く。
3. Apps Scriptを変更する前に、プロジェクト名・ファイル名・編集URLの3点が台帳と一致することを確認する。
4. 一致しない場合は推測で変更せず、専用プロジェクトを正本確認する。

## 登録詳細：講師ポータル

### 登録進捗・電子同意（2026-12-02）

- 画面正本は [teacher-portal main のコミット 2a010ea](https://github.com/stepkobetsu-hub/teacher-portal/commit/2a010ea87c71b81130908ec5226f55d49fdf59aa)。ポータルの既存「講師登録・変更」に要確認表示、重要書類全文、本人による電子同意、管理者向け登録状況確認を統合した。新しい独立カードは追加していない。
- 「要確認」はポータルトップの「講師登録・変更」カードと、登録画面の「登録情報を追加・変更」ボタンの2か所に表示。既存講師は原則として必須確認対象外。現在の既存特例は講師番号 `7097` のみで、氏名判定を使わず、給与振込口座の登録完了まで要確認とする。今後の新人講師は管理者承認時に自動で対象へ登録し、基本情報・口座・マイナンバー・2書類の同意が揃うまで要確認を維持する。
- 同意記録と進捗は講師マスターと同じ非公開スプレッドシート内の非表示タブ「講師登録状況」に保存。口座番号・マイナンバーそのものは管理一覧へ返さず、登録有無だけを表示する。管理者は対象設定と手動の初回登録チェックを変更できるが、本人の同意記録は変更できない。
- Web掲載版は両書類とも `20261202-web`。署名・押印などの手書き欄を削除した。確認後は書類ごとに「同意する」をチェックして保存する。旧版の同意記録は元の版と日時で保持する。2026年12月3日：誓約書の空欄の日付と宛名を削除。両書類の保存済み同意日を日本時間で「〇年〇月〇日同意済」と表示。手動チェック項目は要確認の消去条件と分離した。
- Apps Script「BREVO_API_KEY」は既存デプロイID・URLを維持してバージョン48へ更新。


- 2026-09-17 講師ポータル専用アイコンへ変更。緑系・先生＋黒板モチーフ。生徒用との識別性改善
- アイコン正本: `teacher-portal/images/teacher-portal-icon.svg`。PNGは512px／192px／32pxで統一。カードは `https://stepkobetsu-hub.github.io/teacher-portal/images/app-icon-192.png?v=20260917-teacher-green` を使用。

- ID: `teacher-portal`
- 状態: 本番使用中
- 利用者向けURL: https://stepkobetsu-hub.github.io/teacher-portal/
- GitHub: https://github.com/stepkobetsu-hub/teacher-portal （本番ブランチ `main`）
- 正本ファイル: `index.html`（画面）、`script.js`（画面遷移・端末保存・API呼出）、`Code.gs`（Apps Script側）
- 次回の調査開始点: 出退くんQRの講師コード入力・QR表示・ログアウト・自動遷移は、最初に `teacher-portal/script.js` の `showNyutaikun`、`loadNyutaikunQr`、`saveTeacherSession`、`clearTeacherSession`、`logoutNyutaikun` を確認する。API接続先は同ファイル先頭の `API_URL` を確認する
- 画面構成: 1枚目は講師ポータルトップ、2枚目は講師コード入力、3枚目は講師コード・氏名・出退くんQR表示
- 2026-08-06確定仕様: 保存済みの講師コードとQRデータがある場合、2枚目を表示せず3枚目を即時表示する。毎回のAPI応答待ちは行わない
- 既存端末の初回移行: 講師コードだけが保存され、QRデータがまだ保存されていない端末でも2枚目は表示しない。3枚目を先に表示し、その画面内で初回だけAPIからQRデータを取得して端末へ保存する。以後は即時表示する
- 端末保存キー: `teacherCode`（講師コード）、`teacherName`（氏名）、`teacherQrCode`（QRデータに対応する講師コード）、`teacherQrData`（QRデータ）
- ログアウト仕様: 3枚目の「ログアウト」で上記4キーをすべて削除する。次回は必ず2枚目で講師コードの入力が必要。授業報告側のログアウトも同じ保存情報を削除する
- キャッシュ更新: `index.html` の読込URLを `script.js?v=20260806-instant-qr` に更新し、旧JavaScriptが残らないようにした
- GitHub本番コミット: `7d3326169ef5ab2f8c95b4ee46baec5bc16fe4e2`（`script.js`）、`16502435428ac051f3476dd2fe9d388382f383cf`（`index.html`・公開確定）
- 検証: JavaScript構文検査合格。保存済みQRの即時表示、ログアウト後の入力画面復帰、旧端末の3枚目先行表示と初回QR保存の3経路を自動確認。GitHub Pages公開HTMLのキャッシュ更新値と公開 `script.js` の新処理を確認
- 確認日: 2026-08-06

## 登録詳細：STEP塾生アプリ（step-hub）開発記録

- ID: `step-student-app`
- 更新日・仕様基準日: 2026年8月7日
- 状態: 本番使用中
- 目的: 既存の塾生向けシステムを一つにまとめ、スマートフォンのホーム画面から利用できる塾生専用PWAとして運用する。ホームページのリンク集ではなく、塾生専用アプリを正本とする。
- 利用者向けURL: https://stepkobetsu-hub.github.io/step-hub/
- GitHub: https://github.com/stepkobetsu-hub/step-hub （本番ブランチ `main`）
- 正本ファイル: `index.html`、`my_qr.html`、`manifest.webmanifest`、`sw.js`

### 採用対象

- 成績管理: 塾生本人用ページ。共通ログイン対応
- 学習進捗管理: 塾生本人ページ。共通ログイン対応
- フォレスタプラス: 森塾システムへの入口。外部サービスのため従来のログイン方式を継続
- お知らせ・リンク集: 年間予定、休み講習、その他案内
- 自分のQR: 入退室用QR表示

### 確定した共通ログイン仕様

- 初回のみ生徒ID・パスワードを入力する。
- 以降は、自分のQR・成績管理・学習進捗管理を再入力なしで利用できる。
- フォレスタプラスは共通ログイン対象外。
- 同一端末・同一ブラウザーでは、一度ログインした後、本人が右上の「ログアウト」を押すまで生徒ID・パスワードの再入力を求めない。
- パスワードは端末へ保存しない。端末に保存するのは、ランダムで取り消し可能な共通セッショントークン、有効期限表示値、表示用プロフィールだけとする。
- 変更前の8時間セッションがまだ有効な場合は、次回のサーバー検証時に継続ログイン方式へ自動移行する。すでに期限切れの場合だけ、一度再ログインが必要。

### 自分のQR・高速化・権限制御

- 塾生専用ページで本人専用QRだけを表示する。
- 他人のQR取得、URL改ざん、他生徒ID指定を拒否する。
- 明示的なログアウト時はサーバー側でトークンを失効し、端末側の共通セッション・プロフィールを削除するため、次回は生徒ID・パスワード入力へ戻る。
- 退塾・無効化された生徒は、保存済みトークンがあっても生徒マスタの最新状態をサーバー側で確認して拒否する。
- キャッシュ、共通ログイン、即時表示、ログアウト時のキャッシュ削除、継続ログイン、旧セッションの自動移行を実装済み。
- 塾生アプリから管理者画面へ入れてしまう重大不具合を修正済み。API側でも本人確認を行い、本人だけにアクセスを許可する。

### デザイン変更前に完了していた画面改善

- QR画面: ログアウトを右上へ移動、戻るボタンを大型化、生徒ID・氏名・校舎名を表示、QRデザインを改善。
- STEP塾生アプリ: フォレスタプラス・学習進捗・成績管理の用途別アイコンへ変更し、STEPカラーへ統一。

### 追加済みメニュー

- 愛知全県模試: 全県模試日程、全県模試範囲、高校コード表
- 愛知県入試制度: 高校入試情報、マークシート方式、入試制度変更
- 学習資料: 年間カレンダー、休み講習、高校入試過去問

### PWA・完了済み機能

- ホーム画面追加、manifest、Service Worker、キャッシュ管理に対応済み。
- 共通ログイン、QR、QR高速化、本人限定アクセス、成績管理、学習進捗管理、フォレスタプラス入口、愛知県入試制度、愛知全県模試、学習資料、PWAを完了済み機能として扱う。

### 記録範囲

- 本記録は、2026年8月1日時点でデザイン変更開始前までに確定したシステム仕様を保存するもの。
- 以後のデザイン試作、画像作成、画面レイアウト検討、アイコン画像の試作および採用デザイン実装は本記録に含めず、別の変更履歴として管理する。
- 公開台帳には非公開のSpreadsheet ID、Apps ScriptプロジェクトID、デプロイID、バックエンドURL、認証列構成を記載しない。

### 別管理の変更履歴：デザイン全面変更の採用撤回・安定版復元

- 判断日: 2026年8月1日
- 方針: STEP塾生アプリのデザイン全面変更を中止し、ChatGPTデザイン試作、採用画像ベース実装、派生レイアウトを不採用とした。
- 機能安定基準: `step-hub` コミット `2f55e36`
- 本番復元コミット: `a85e3bd`
- 復元方法: Git履歴は残したまま、`index.html`、`manifest.webmanifest`、`sw.js`、関連自動試験を機能安定基準へ戻した。PWA端末へ確実に復元版を配信するため、Service Workerのキャッシュ名だけを `step-student-v15-rollback` へ更新した。
- 維持した機能: 共通ログイン、パスワード非保存、本人限定QR、QR高速化、アプリ内QR表示、成績管理・学習進捗管理への共通ログイン接続、フォレスタプラス入口、愛知全県模試、愛知県入試制度、学習資料、QR画面の生徒ID・氏名・校舎名表示とログアウト時キャッシュ削除。
- 非対象: QR本体ページ、本人限定API、認証API、成績管理、学習進捗管理、フォレスタプラス外部ログイン方式には復元による変更を加えていない。
- 検証: 自動試験6件合格、インラインJavaScript・manifest構文検査合格、375px・390px・412pxで横方向のはみ出しなし、公開版の各リンク・資料・PWAキャッシュ・QR iframe・未ログイン保護を確認。ブラウザー警告・エラーなし。
- Issue記録: `step-hub` Issue #14へ採用撤回と復元結果を記録し、クローズ理由を `not planned` へ変更。
- 管理上の扱い: 上記はデザイン変更前の確定仕様を上書きせず、その後の方針変更・復元履歴として分離して保存する。

### 2026年8月6日：明示的ログアウトまで共通ログインを維持

- 要望: STEP塾生アプリで生徒ID・パスワードを何度も聞かれないようにし、本人がログアウトするまでログイン状態を維持する。
- 画面側正本: `step-hub/index.html` の `readCommonSession`、`validateCommonSession`、`logout`、および `step-hub/sw.js`（キャッシュ `step-student-v21-persistent-login`）。ブラウザー内の期限だけでログイン画面へ戻さず、保存済みトークンをサーバーへ送って有効性を判定する。
- 認証API正本: `foresta-step-progress/apps-script/code.gs` の `STUDENT_SESSION_EXPIRES_AT`、`createSession_`、`makeStudentSessionPersistent_`、`requireActiveStudentSession_`、`verifySession_`、`logout_`、`getCommonStudentSession`。
- 連携画面: `foresta-step-progress/index.html` も、サーバー検証で返された有効期限を保存し、移行後の共通セッションを引き継ぐ。
- 安全設計: 生徒用のみ継続ログイン。講師・管理者用セッションは従来どおり8時間。認証情報は保存せず、失効可能なトークンだけを保存する。生徒マスタで無効・退塾になったIDは `STUDENT_INACTIVE` として拒否する。
- QR内部セッション: 自分のQR側の短期セッションが更新時期になっても、共通セッショントークンが有効なら自動再発行し、生徒ID・パスワードの再入力は求めない。
- Apps Script本番反映: プロジェクト「フォレスタステップ進捗管理【開発】」をバージョン84（2026年8月6日 01:44 JST）へ更新。既存デプロイIDとWebアプリURLを維持。
- GitHub反映: `step-hub` は `index.html` commit `85ae15d6eac639ce7902bac42dc0004726a8d74c`、`sw.js` commit `3831019de288af67e8f35af5949fb17b8453378d`、試験 commit `8c103c89e2badfb629593c735f8e022c4cffbe02`。`foresta-step-progress` は `apps-script/code.gs` commit `01286ac689ac5e9a3f03f5cdf01073bf6f4ea4ed`、`index.html` commit `22cef7ecdd8be3638a09cb13cadd23054bcedd56`、試験 commit `383f0dd201ec64ecaa0f15ecab7461ecc34fd093`。
- 検証: `step-hub` の共通ログイン試験9件合格。認証API側の継続ログイン・旧セッション移行・無効生徒拒否・明示的ログアウトの対象試験合格。
- 【次回ここから確認】再ログインが出る場合は、① `stepCommonStudentSessionToken` が端末にあるか、② `getCommonStudentSession` の応答コード、③生徒マスタの在籍状態、④ `step-hub/index.html` のService Worker読込版 `sw.js?v=21`、⑤Apps Scriptがバージョン84か、の順で確認する。パスワード保存を回避策にしない。

### 2026年8月7日：自分のQRを端末へ保存して即時表示

- 原因: `student-QR/my_qr.html` のQR表示キャッシュが15分で失効し、保存済みでも毎回バックグラウンドで本人セッションとQRをサーバーへ確認していたため、Apps Scriptの応答待ちが発生していた。
- 採用仕様: 初回に本人確認して取得した表示用QRを、同一端末・同一ブラウザーの `localStorage`（`stepMyQrDisplayCacheV5`）へ保存する。2回目以降は、保存済みQRをサーバー通信より先に描画し、その時点で処理を終了するため、本人確認API・QR取得APIへアクセスしない。
- 保存範囲: 生徒ID、表示氏名、校舎名、QR登録有無、QRデータだけ。パスワードおよびセッショントークンはQR表示キャッシュへ保存しない。
- 有効期間: 15分制限を廃止し、本人が明示的にログアウトするまで保存する。旧V4キャッシュが残っている端末はV5へ自動移行する。
- 取り違え防止: STEP塾生アプリの明示的ログアウト時にV5・V4・旧セッションキャッシュを削除する。別の生徒IDでログインした場合は、保存済み生徒IDとの不一致を検出して旧QRを削除し、新しい本人QRへ入れ替える。
- PWA更新: `student-QR/my_qr_sw.js` を `step-my-qr-v9-persistent-local-qr`、登録URLを `my_qr_sw.js?v=9` に変更し、旧キャッシュを自動削除する。
- GitHub反映: `student-QR` は `my_qr.html` commit `42b1c18634026ddfd2e9f43604580283a1bc189f`、`my_qr_sw.js` commit `19812fc59ef3790d9d4d65f9d7fff9132e051b93`、対象試験最終 commit `d20dafdded54368d65f6f579605e0a72812defd4`。`step-hub` は `index.html` commit `b5bb43ffa6286c22fc4585f8ac259fc9eb4fa3b9`、対象試験 commit `c0399462d17eae4540ba018e67cab03c5d44f398`。
- 検証: `student-QR` の自分のQR対象試験15件、`step-hub` の共通ログイン試験9件が全件合格。GitHub Pages公開版でV5保存キー、通信確認なし表示、Service Worker v9、ログアウト・生徒変更時の削除処理を確認。
- 【次回ここから確認】QR表示が遅い場合は、①初回表示が一度完了しているか、② `stepMyQrDisplayCacheV5` があるか、③ `student-QR/my_qr.html` が保存済み時に `return` しているか、④Service Workerが `my_qr_sw.js?v=9` か、の順で確認する。保存済みがある限り、本人確認APIやQR取得APIの速度調査は不要。

## 登録詳細：出退くんQR作成・読取

- ID: `qr-register`
- 状態: 本番使用中
- 塾生用URL: https://stepkobetsu-hub.github.io/student-QR/my_qr.html
- スタッフ用QR登録・発行URL: https://stepkobetsu-hub.github.io/student-QR/student_qr_register.html
- 現行タブレット読取URL: https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet
- 通常タブレット予備URL: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin.html
- 旧端末互換URL: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin_compat.html
- Amazon Fire用インストールページ: [Amazon Fireへ「出退くん」をインストール](https://stepkobetsu-hub.github.io/step-system-registry/fire-install.html)
- Amazon Fire APK: [出退くん1.0.2を直接ダウンロード](https://stepkobetsu-hub.github.io/step-system-registry/downloads/Shuttaikun-Fire-v1.0.3.apk)
- GitHub: https://github.com/stepkobetsu-hub/student-QR （本番ブランチ `main`）
- Apps Script: 非公開の本番プロジェクト、バージョン48。既存の本番デプロイIDを維持
- 旧v37参照プロジェクト: https://script.google.com/home/projects/1jZRwuaEqbhgg6xRQq63ke5QO9Wc2ulsGOA_gbmHfiehQIsr9NQLLqSZR/edit 。正式なBrevo設定の旧保管先として確認し、同じ設定を現行本番プロジェクトへ復旧済み。`BREVO_API_KEY`の値は台帳・GitHub・ログへ保存しない
- デプロイ: 既存デプロイIDを維持。具体的なIDと `/exec` URLは非公開の運用記録で管理
- 生徒マスタ: 非公開の本番スプレッドシートを参照。認証列・QR保存列・列構成は非公開
- 本人認証: 初回は生徒ID・パスワード。在籍中のみ許可し、パスワードは端末保存しない。端末には6時間の期限付きセッショントークンだけを保存
- アクセス制御: サーバーはトークンに紐づく生徒IDから本人のQRデータを取得し、クライアント指定の生徒IDを使用しない。他生徒のQR取得を禁止
- QR生成: 本人のQRデータをブラウザ内でQR画像化。未登録の場合は自動発行せず、教室への案内を表示
- スタッフ機能: 既存のQR登録・発行・確認ページと既存スタッフ認証経路は維持
- 変更前バックアップ: 2026-08-01取得。Apps Script Head、マニフェスト、既存デプロイ（v15）を保存してから更新
- QR読取: jsQR 1.4.0。背面カメラ、1280×720、12fps（最大20fps）、対応端末の連続オートフォーカスを使用。未検出フレームは無視し、4秒後に穏やかな案内、10秒後に認識案内を表示
- 受付制御: 読取成功直後に解析を停止し、受付完了後はカメラを再起動せず解析のみ再開。同一QRは5秒間無視。受付IDを保存し、同じIDの再送は二重記録しない。タイムアウト時は保存状態を照会して未保存の場合だけ同じIDで再送
- 連続受付表示: 入退室保存成功後は約1.5秒の完了表示で次のQR解析を再開。メール状態確認は画面とスキャナーを止めないバックグラウンド処理とし、「メール送信待ち」の完了待機は行わない。受付応答時点でメール失敗が確定した場合のみ約3.5秒案内
- 来塾ポイント: 当日の最初の打刻から最新の打刻までが10分以上なら1ポイントを付与。途中の入室・退室打刻回数や種別に影響されず、ポイント履歴の当日付与済み判定により1日1回だけ付与。日次状態キャッシュは `CHECKIN_DAY_V2` を使用
- サーバー処理: マスタ索引と当日状態をキャッシュし、同一リクエスト内の重複読込みを削減。入退室ログは必要値をまとめて1回で書込み。受付・QR検証・対象検索・判定・保存・メールキュー・応答の区間時間を匿名化ログへ記録
- メール処理: 入退室保存と通知メールを分離。送信待ち・送信済み・送信失敗をキューへ保存し、受付IDを冪等性キーとして二重メールを防止。メール失敗でも保存済みの入退室記録は受付成功として保持。正式なBrevo APIキーを旧本番保管先から同一本番Apps ScriptのScript Propertiesへ復旧し、Brevoへ自動復帰。キー未設定時だけ緊急用MailAppフォールバックを使用。v47ではキュー行の保存成功とワーカートリガー確認を別結果として扱い、トリガー確認権限エラーによる「メール送信予約失敗」の誤表示を解消
- 講師通知: 講師マスタP列（列16、行配列index 15）を取得。見出し検出を優先し、見出し不一致時はP列を検証して使用。講師索引キャッシュは `v43-email-p15` へ更新し、旧キーを削除
- メール復旧検証: MailAppの即時処理、状態照会からの未試行PENDING処理、ScriptLock、送信開始・完了記録を追加。写真は受付ID専用の短期キャッシュ経由で添付。承認済み内部宛先で写真付き1通の受信を確認。v47反映後の新規4件は写真参照あり・BrevoメッセージIDあり・各1回でSENT。キュー全22件はSENT、PENDING 0、PROCESSING 0、RETRY 0、FAILED 0
- カメラ表示: 右下の読取枠の位置・サイズは維持し、表示用videoだけ左右反転補正。QR解析Canvasとメール写真Canvasは非反転のまま
- 検証: v42ダミー成功系20回は保存20、平均5,311.1ms、中央値4,787.5ms、最大11,503.3ms、タイムアウト0、エラー0、二重記録0、二重メール0。同じ受付IDの再送20回は全件を既処理判定。保存成功・メール設定失敗は受付成功／通知失敗として表示。実在生徒・講師・保護者へのメール送信試験は未実施
- GitHub: メール状態確認の非ブロッキング化PR #11、mainマージSHA `7966769c52a1e7a14d01cb756067d5ddd0768cc0`
- 確認日: 2026-08-04

### 2026年8月8日：Cloudflare高速受付の校舎共通化・古いタブレット対応

- 現在の運用読取URL: https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet
- 従来のGitHub Pages読取URL: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin.html
- Worker: `step-checkin-edge-staging`。専用production Workerはまだ作成せず、検証済みWorkerを `production-interim` として暫定本番利用
- 正本: https://github.com/stepkobetsu-hub/student-QR の `main`。現在の画面最終設定はWorker `d212ec0`、通常版 `f5334f3`、旧端末版 `e3ba566`、重複20秒判定 `ce50265`、GAS GitHub正本 `40a0a6b`。主な正本は `cloudflare/checkin-edge/src/index.ts`、`cloudflare/checkin-edge/src/legacy-tablet.html`、`cloudflare/checkin-edge/wrangler.jsonc`、`cloudflare/checkin-edge/tests/`、`gas/EdgeRosterSync.gs`、`gas/コード.js`
- 状態共有: Durable Object `CAMPUS_CHECKIN` を使用。神領・大手町で別URL・別アプリにせず、どちらのタブレットで読んでも同じ入退室状態を参照
- 校舎判定: 通常受付では端末保存の神領／大手町値を判定に使わない。古い値・空欄・大手町を含めて共通受付へ正規化し、神領名簿を主、大手町名簿を代替として同一処理で照合。`integration-test` だけは別名前空間・別認証を維持
- 重複処理: 前回受付から20秒未満の同一人物は追加記録・追加メールを行わず同じ受付として返す。ちょうど20秒以降の有効な読取で入室／退室を切り替える。異なる2台間でも状態を共有
- 名簿同期: Apps Script `EdgeRosterSync.gs` から神領・大手町名簿を取得。神領92名・大手町66名・重複0件を確認。毎朝7時（Cron `0 22 * * *`）に更新し、未登録QR読取時も同期を試みる
- 古いタブレット: 古いAndroid用のES5軽量画面とQR解析ライブラリをWorkerから直接配信。外部PWA・外部CDNを経由せず、カメラ読取、入室・退室・重複表示を継続
- 認証: Worker配信軽量画面は保存済み校舎・端末トークンを要求せず、Workerが発行する署名済み `HttpOnly`・`Secure`・`SameSite=Strict` Cookieを使用。通常のGitHub Pages画面のBearer認証と管理API認証は維持
- 画面: 読取直後の不要な「受付中」全画面表示を廃止。入室・退室・重複は従来の色・キャラクターを使った表示へ改善。ホーム画面アイコンは以前の緑色カメラ `icon-192.png`／`icon-512.png` を復元
- Apps Script連携: 受付後は既存Apps Scriptの `checkIn` へ書き戻し、入退室ログ、通知メール、ポイント処理を継続。Apps Scriptはバージョン78、既存デプロイIDを維持。従来のApps Script直接受付はフォールバックとして削除しない
- 反映履歴: PR #19（未登録QR時の名簿自動更新）、#20（初回同期待機）、#21（古いAndroid軽量画面）、#22（Worker直結入口）、#23（受付表示改善）、#24〜#26（校舎設定・校舎別端末認証依存の撤廃）、#27（署名済みCookie認証）、#28（緑色カメラアイコン）をsquash merge
- 検証: Worker試験33件、TypeScript／Wrangler型検査、古いAndroid互換試験4件に合格。本番HTML・マニフェスト・Cookie発行、保存トークンなし・古い校舎値でAPI認証通過、`/health` のHTTP 200・`ok=true`・`production-interim` を確認
- 秘密情報: 端末トークン、同期トークン、名簿取得トークン、Cookie署名値の実値はGitHub・台帳へ記録しない。校舎別設定QRは過去方式で、現在のWorker配信軽量画面では使用しない

### 2026年8月25日：Amazon Fire用ホーム画面アプリ

- 目的: Amazon Fire標準ホーム画面ではSilkで開いたWebページを通常のAndroidのように直接アイコン化できないため、「出退くん」専用APKを使ってホーム画面から読取画面を直接起動する。
- 分かりやすい入口: [Amazon Fireへ「出退くん」をインストール](https://stepkobetsu-hub.github.io/step-system-registry/fire-install.html)。インストール手順、バージョン、対応OS、ダウンロードボタンを1ページにまとめている。
- 直接ダウンロード: [Shuttaikun-Fire-v1.0.3.apk](https://stepkobetsu-hub.github.io/step-system-registry/downloads/Shuttaikun-Fire-v1.0.3.apk)。インストールページが利用できない場合の予備入口。
- アプリ仕様: アプリ名「出退くん」、パッケージID `jp.stepkobetsu.dekakun`。現行Workerの `https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet` を全画面で開き、カメラ権限、使用中の自動消灯防止、端末に合わせた画面回転を設定する。
- 対応版: 出退くん `1.0.2`。Fire OS 5以降向けとして `minSdk 22`、`targetSdk 28` で生成。
- アイコン: ユーザー指定の透明背景PNGを無加工で、APK・インストールページ・公開画像へ統一。指定PNGと公開画像のSHA-256一致を確認済み。
- インストール手順: Fireで固定インストールページを開く → 「アプリをダウンロード」 → 必要な場合はSilkの「不明なアプリのインストール」を許可 → `Shuttaikun-Fire-v1.0.3.apk`を開いてインストール → 初回だけカメラを許可。
- 検証: GitHub ActionsによるAPKビルド成功、APK圧縮内容検査合格、署名ブロックと対象URL内包を確認。固定ページとAPKはHTTP 200、APK MIMEは `application/vnd.android.package-archive`。公開版と生成版のSHA-256一致、旧版URLの404を確認。
- 更新方法: 新しいAPKは別バージョン名で作成し、インストールページのダウンロード先と台帳の直接URLを同時に更新する。古いFire OS互換設定と公開APKのSHA-256一致確認を維持する。
- 現在の確認状況: 出退くん1.0.2の生成・破損検査・指定アイコン反映・固定URL公開まで確認済み。新旧APK URLは同一内容。Amazon Fire実機でのインストールとQR読取の最終確認待ち。

### 2026年8月25日：読取画面のランダム柑橘キャラクター

- 対象画面:
  - 現行Amazon Fire／Worker版: https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet
  - 通常タブレット版: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin.html
  - 古いAndroid互換版: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin_compat.html
- デザイン: 以前の緑色カメラアイコンを土台に、丸いみかん風の体、葉、目、頬、口、細い手足を持つ小型キャラクターをCSSで実装。外部画像を読まず、Amazon Fireと古いAndroidでも同じ姿を表示する。
- 表示制御: カメラ待機中だけ画面内を移動し、QR処理中・入室／退室結果画面では非表示にする。結果表示後は、それまでのランダム移動を継続する。
- ランダム移動: 地上歩行38%（11～18秒）、中段へ登る25%（16～24秒）、上段へ登る15%（18～27秒）、高所から落下22%（20～29秒）。初期版より全体を約20%ゆっくりに調整した。
- 落下演出: 画面上部約50vhまで登った後に落下。着地時は本体が消え、中央に明るい断面線がある左右2つの果実へ分離し、それぞれが反対方向へ開いて押しつぶされた状態になる。約2.4～3.5秒停止後、85%地点で一瞬に元の姿へ復活し、そのまま歩行を再開する。
- 安全性・互換性: 手書きCSSアニメーションとES5互換処理を使用。端末の「動きを減らす」設定ではアニメーションを停止する。QR読取・カメラ・受付保存・通知処理は変更していない。
- 正本ファイル: `cloudflare/checkin-edge/src/legacy-tablet.html`、`tablet_checkin.html`、`tablet_checkin_compat.html`
- 反映コミット: Worker版 `ca026cae91c7ea378edd45b6bc3c0303cbf80f93`、通常版 `7bec4205efe36b67f2fcfe8644bfd06dc76ed888`、古いAndroid互換版 `8d3c7a757e0386c06b1cf539469c3421184c8ca2`
- 検証: 3ファイルのJavaScript構文、CSS波括弧、左右分割要素、ランダム経路、低速化設定を確認。上記3つの公開URLすべてで更新後ソースの配信を確認した。
- Amazon Fireの更新方法: APKは現行Worker URLを全画面で開くラッパー方式のため、今回の画面更新ではAPKの再インストール不要。アプリまたはブラウザーを完全に閉じて開き直すと最新版を読み込む。

### 2026年8月8日：退室時のレア人物写真を復活

- 対象: 生徒の通常退室時だけ、約20%の確率で `assets/checkin/goodbye-director-night-fast.webp` を表示。入室、60秒以内の重複受付、講師の出勤・退勤は従来の画像を維持
- 速度対策: 1254px PNGではなく640px・18,338 bytesのWebPを起動時に先読み。古いタブレットで画像を読み込めない場合は通常の退室イラストへ自動復帰
- 反映: student-QR PR #29をsquash merge。main `d5a64ca6ae77d47aaf14c9c74784cfd81cc7f48e`
- 検証: Worker試験33件、退室写真試験2件、TypeScript／Wrangler型検査に合格。本番 `/legacy-tablet` で20%設定と軽量画像参照を確認し、`/health` はHTTP 200・`ok=true`・`production-interim`
- 復旧: 変更前の正常版 `8db0ce9aab24333cfa43083bb085fdf4c3817c96` をGitHubブランチ `checkpoint/checkin-stable-20260808-before-rare-exit` に固定。問題時はこのブランチを基準に戻す


### 2026年8月9日：入退室メール書き戻しの受付ID不一致を修正

- 障害: WorkerでQR受付と入室・退室判定は成功する一方、既存Apps Scriptへの書き戻しが停止し、入退室ログと通知メールが2026年8月8日20:12以降進まない状態を確認
- 原因: 古いタブレット画面が発行する `legacy-...` 形式の受付IDを、Apps Script側の検証が不正な形式として拒否。Durable Objectの先頭受付が再試行を続け、同じ処理単位の後続受付も滞留
- 修正: Apps Scriptへ送信する直前だけ、非対応の受付IDをSHA-256由来の決定的な `qr-edge-...` 形式へ変換。既存のUUIDと `qr-...` は変更せず、同じ受付は再試行でも同じIDになるため二重登録を防止。名簿同期処理は対象外
- 反映: student-QR PR #30をsquash merge。main `3d8d93f1ad93371e23f539ee922fc62a00fdfa57`
- 自動試験: Worker 35件すべて合格、TypeScript／Wrangler型検査、差分検査に合格。実際に失敗した形式を回帰試験へ追加
- 復旧確認: 2026年8月9日1:33 JSTに講師分、1:43 JSTに生徒分の滞留受付が自動再処理され、メール送信キュー `SENT`、入退室ログ「送信完了」・配信状態「配信完了」を確認
- 運用影響: 8月8日の受付は試験データ。復旧検証に使用し、削除は実施していない。以後の新規受付も同じ変換規則を使用
- 復旧点: GitHubブランチ `checkpoint/checkin-stable-20260809-email-fixed` を上記mainコミットへ固定。メール送信まで確認済みの基準点として使用
- 秘密情報: 端末トークン、同期トークン、名簿取得トークン、Cookie署名値、メールアドレスの実値は記録しない


### 2026年8月25日：退室レアキャラ10%・Cloudflare反映確認

- 現行タブレット読取URL: https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet
- 正本: `stepkobetsu-hub/student-QR` の `main`。主対象は `cloudflare/checkin-edge/src/legacy-tablet.html`。通常タブレット用 `tablet_checkin.html` にも同じ抽選仕様を反映。
- レアキャラ画像: `assets/checkin/goodbye-rare-woman.webp`。表示文言は「レアキャラ登場！ ✨」「また明日も頑張ろうね！」。
- 退室時の抽選: 通常の生徒退室ごとに、女性レアキャラ10%、塾長写真10%、通常退室キャラ80%。10回目に必ず出る固定周期ではなく、退室ごとのランダム抽選。
- 抽選対象外: 60秒以内の重複読取、講師の退勤、入室。重複時は状態反転や追加メール送信を行わない既存仕様を維持。
- 実装値: `RARE_EXIT_PROBABILITY = 0.10`、`PHOTO_EXIT_PROBABILITY = 0.10`。`useRareExitVariant` を先に判定し、次の10%枠を塾長写真へ割り当てる。
- 検証: Cloudflare Worker関連試験は35件すべて合格。GitHub上の正本で女性10%・塾長10%・画像参照・抽選ロジックを確認。
- Cloudflare反映: GitHub Actions経由のAPIトークン直接デプロイは認証情報未設定で失敗したが、Cloudflare Dashboard上でGitHub `main` 連携による `Trigger staging Worker deployment` がActive deploymentになっていることを確認。よって現行WorkerはGitHub連携で更新する。
- 更新方法: `student-QR/main` へ変更を反映 → Cloudflareの `step-checkin-edge-staging` → `Deployments` で最新GitHubコミット由来のActive deploymentを確認 → `/legacy-tablet` の実配信を確認する。Cloudflare APIトークンを台帳へ記録しない。
- 調査履歴: GitHub Issue #42 に、実URL反映までを完了条件とした確認内容を記録。
- 注意: Cloudflare APIキー、端末トークン、Apps Scriptの秘密情報、個人情報は台帳・公開GitHubへ記載しない。


### 2026年8月26日：重複読取30秒・入退室済み表示

- 目的: 重複受付の表示が「受付済みです」だけでは入室・退室のどちらか分からず、利用者が何度も読み直すことがあったため、状態を明示する。
- 重複判定時間: 60秒から30秒へ短縮。Cloudflare正本 `cloudflare/checkin-edge/src/domain.ts` の `DUPLICATE_WINDOW_MS = 30_000`。30秒未満は重複、ちょうど30秒以降は次の受付として扱う。
- 現行Worker軽量画面: `cloudflare/checkin-edge/src/legacy-tablet.html`。生徒の重複時は「入室済みです」または「退室済みです」。講師は「出勤済みです」または「退勤済みです」。補足文も「30秒以内の重複読取のため、記録とメール送信は追加していません」へ変更。
- 通常タブレット: `tablet_checkin.html` のローカル重複判定も30秒へ変更し、同じ状態表示へ統一。
- Apps Script正本: `student-QR/main / gas/コード.js` の `CHECKIN_DUPLICATE_WINDOW_MS = 30 * 1000` に変更。31〜59秒でCloudflareとGoogle側の判定がずれないよう統一。
- Apps Script本番: 既存プロジェクト「生徒QR」を既存デプロイIDのまま新バージョンへ更新。Google Drive上のプロジェクト更新時刻は2026-08-26 00:18頃（JST）を確認。
- 検証: Workerテストは変更後すべて成功。30秒境界の自動テストを追加し、30秒未満は重複、30秒ちょうどは新規受付になることを確認。
- Cloudflare: GitHub `main` 連携による自動デプロイ経路を継続使用。現行読取URLは https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet 。
- 既存仕様維持: 重複時は記録・通知メールを追加しない。退室レア表示（女性10%・塾長10%・通常80%）は重複時には抽選しない。
- 秘密情報: デプロイID、APIキー、端末トークン、Apps Scriptの秘密値は台帳へ記載しない。


### 2026年8月26日：重複読取40秒・表示拡大・退室済み藍色

- 重複判定時間: 30秒から40秒へ変更。Cloudflare正本 `cloudflare/checkin-edge/src/domain.ts` は `DUPLICATE_WINDOW_MS = 40_000`。40秒未満は重複、ちょうど40秒以降は次の受付として扱う。
- 重複表示: 生徒の「〇〇さん」「入室済みです／退室済みです」を従来のおよそ2倍の大きさへ変更。現行Worker軽量画面では氏名72px・状態68px、通常タブレットでは氏名80px・状態60px。
- 表示時間: 重複時は従来2.5秒から3.5秒へ延長。
- 背景色: 生徒の「退室済みです」重複表示は藍色 `#165e83`。入室済みは従来の黄色系背景を維持。
- 現行Worker軽量画面: `cloudflare/checkin-edge/src/legacy-tablet.html`。`duplicate-exit` クラスで退室済みの背景と文字色を切り替える。
- 通常タブレット: `tablet_checkin.html` も `LOCAL_DUPLICATE_WINDOW_MS = 40 * 1000`、`DUPLICATE_RESUME_MS = 3500` とし、同じ拡大表示・藍色背景へ統一。
- Apps Script正本: `student-QR/main / gas/コード.js` の `CHECKIN_DUPLICATE_WINDOW_MS = 40 * 1000` に変更。CloudflareとGoogle側の重複時間を統一。
- Apps Script本番: 既存プロジェクト「生徒QR」を既存デプロイIDのまま新バージョンへ更新。Google Drive上のプロジェクト更新時刻は2026-08-26 00:43頃（JST）を確認。
- 検証: Workerテストは変更後すべて成功。40秒境界テストを更新し、40秒未満は重複、40秒ちょうどは新規受付になることを確認。
- 既存仕様維持: 重複時は記録・通知メールを追加しない。女性レアキャラ10%・塾長10%・通常80%の退室ランダム抽選は変更なし。
- 秘密情報: デプロイID、APIキー、端末トークン、Apps Scriptの秘密値は台帳へ記載しない。

## 2026年8月26日：みかん退室レア画面・最終出現率・重複20秒

- 現行URL:
  - Amazon Fire／Cloudflare Worker: https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet
  - 通常タブレット: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin.html
  - 旧端末互換版: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin_compat.html
- 退室レア画面: 通常生徒の新しい退室受付ごとにランダム抽選し、通常80%、みかん5%、女性5%、塾長10%で表示する。入室、講師の出勤・退勤、重複受付は抽選対象外。
- みかんの完成デザイン: 深緑と金色の椅子へ足を組んで座り、片手をひじ掛けへ置き、もう片方で手を振る。王冠は付けず、頭は元イラストと同じ茎と左右の葉だけにする。
- 待機画面: みかん風キャラクターはカメラ待機中だけランダムに移動する。地上歩行、中段／上段移動、転倒、パラシュート、高所落下、左右2分割、停止後の復活を含む。QR処理中と結果表示中は非表示。
- 重複防止: `cloudflare/checkin-edge/src/domain.ts` は `DUPLICATE_WINDOW_MS = 20_000`。通常版は `LOCAL_DUPLICATE_WINDOW_MS = 20 * 1000`。20秒未満は重複、ちょうど20秒以降は次の受付として処理する。
- 重複表示: 生徒は氏名と「入室済みです／退室済みです」、講師は「出勤済みです／退勤済みです」を表示する。生徒の退室済みは藍色背景、表示時間は3.5秒。
- Google側正本・本番: `gas/コード.js` は `CHECKIN_DUPLICATE_WINDOW_MS = 20 * 1000`（GitHub main `40a0a6b5549407cb685803012536036545a024d2`）。2026年8月26日、既存Apps ScriptデプロイIDを維持して20秒仕様の新バージョンへ更新完了したことをユーザー確認。
- 反映コミット: Worker `d212ec09fe9ebcec871a76cfc78be76842d948f2`、通常版 `f5334f3e7d888b8bece65c9e3456ca89035a7c5d`、旧端末版 `e3ba566282cd130bfa7f1a1b6057a48d835d5f04`、重複20秒判定 `ce50265d72ed5b9a55160d3d60cb921d5aa9a586`、GAS GitHub正本 `40a0a6b5549407cb685803012536036545a024d2`。
- 公開確認: 3つの公開URLで `PHOTO_EXIT_PROBABILITY = 0.10`、`RARE_EXIT_PROBABILITY = 0.05`、`MASCOT_EXIT_PROBABILITY = 0.05` を確認。通常80%は残りの確率。王冠が削除され、茎と左右の葉が残っていること、重複案内が20秒であることを確認。
- Amazon Fire: APKは現行Worker URLを全画面で開くラッパー方式なので、今回の画面更新では再インストール不要。アプリを完全に閉じて開き直すと最新版を読み込む。
- 本番反映状況: Cloudflare Worker、通常版、旧端末版、GAS GitHub正本、既存Apps Scriptデプロイのすべてを20秒仕様へ統一済み。
- 過去記録との関係: 本節が現在仕様。上の30秒・40秒・女性10%等の節は変更履歴として残し、現在の運用判断には本節を使用する。


### 2026年8月27日：受付高速化・全画面の即時確認を撤去

- 対象URL:
  - Amazon Fire／現行読取: https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet
  - 通常タブレット: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin.html
  - 旧端末互換: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin_compat.html
- 表示変更: QR読取直後の「QRを読み取りました／受付を確認しています／そのまま少しお待ちください」という全画面表示は邪魔になるため撤去。カメラ映像と白い読取枠を表示したまま、画面下部に小さく「受付中です…」だけを表示する。保存結果が返った後の氏名・入室／退室・出勤／退勤結果画面は従来どおり表示する。
- 原因調査: ダミー STEP-1001・STEP-1320 の新規受付を実測。Worker内部の受付処理は74～148msまで短縮できており、初回通信全体2.96～4.00秒の大半はTLS接続開始2.73～3.76秒だった。みかん風キャラクターの描画は結果受信後に行うため、受付待ちの原因ではない。
- サーバー高速化: Apps Script書き戻し用outboxのアラーム予約をDurable Objectの受付応答後へ分離し、Workerの `ctx.waitUntil()` でバックグラウンド実行。受付応答へ `timings.edgeMs` を追加し、サーバー内部処理時間を匿名化ログで確認できるようにした。
- 接続高速化: 通常版・旧端末互換版・Amazon Fire版でWorkerへ `preconnect`（通常版・旧端末版は `dns-prefetch` も併用）。起動時、30秒ごと、画面復帰時に `/health` を非同期取得し、QR読取前から通信接続を予熱する。予熱失敗は受付を妨げない。
- 変更しない仕様: 重複受付20秒、重複時の拡大表示と背景色、退室レア通常80%・みかん5%・女性5%・塾長10%、待機中みかんの動作と出現率は変更なし。
- 正本: https://github.com/stepkobetsu-hub/student-QR の `main`。主要ファイルは `cloudflare/checkin-edge/src/index.ts`、`cloudflare/checkin-edge/src/checkin-do.ts`、`cloudflare/checkin-edge/src/legacy-tablet.html`、`tablet_checkin.html`、`tablet_checkin_compat.html`、`cloudflare/checkin-edge/tests/legacy-tablet-page.test.ts`。
- 反映: Worker応答高速化 `807cfa4`・`88fc888`、3画面の全画面表示撤去、接続予熱、再配信トリガー `cdfeb842` を `main` へ反映。
- 検証: TypeScript型検査合格。Worker自動試験36件合格。3画面のインラインJavaScript構文検査合格。3公開URLで接続予熱、30秒間隔、小さい「受付中です…」、旧全画面文言なしを確認。
- Amazon Fire: APKの再インストールは不要。アプリを完全に終了して開き直すと最新のWorker画面を読み込む。
- 過去記録との関係: 本節が現行仕様。台帳内の「QR検出直後の即時全画面確認」は撤回済みの変更履歴として扱い、現在の運用判断には使用しない。



### 2026年8月27日：5時間無操作で休止・タップ復帰

- 対象: Amazon Fire／Worker読取画面、通常タブレット画面、旧端末互換画面の3種類。
- 休止条件: 最後の画面操作またはQR読取から5時間。タップ・マウス・キー操作・QR検出のいずれかで5時間を数え直す。受付処理中または結果表示中に期限へ達した場合は、処理を中断せず休止を延期する。
- 休止動作: QR解析を停止し、カメラのMediaStreamを終了、みかん風キャラクターの動作と30秒ごとの接続予熱も停止。画面全体を黒くして「休止中／画面をタップすると再開します」を表示する。
- 復帰動作: 休止画面のタップで、接続予熱、カメラ、QR解析、待機中キャラクター、5時間タイマーを再開する。ページやアプリを探して開き直す必要はない。
- Amazon専用アプリ: バージョン1.0.3（package `jp.stepkobetsu.shuttaikun.fire`、versionCode 103）。Web画面の休止開始をJavaScript bridge `SleepControl` で受け、休止中だけ `FLAG_KEEP_SCREEN_ON` を解除する。これによりFire本体の設定時間に従って画面消灯でき、復帰時に点灯維持を戻す。bridgeを許可するWebView遷移先は現行WorkerのHTTPSホストだけに制限する。
- 更新版APK: [出退くん Fire 1.0.3をダウンロード](https://stepkobetsu-hub.github.io/step-system-registry/downloads/Shuttaikun-Fire-v1.0.3.apk)
- インストール案内: [Amazon Fireへ「出退くん」をインストール](https://stepkobetsu-hub.github.io/step-system-registry/fire-install.html)
- 更新時の注意: 1.0.2からは同じアプリとして上書き更新できる。1.0.1以前の旧アイコン版が別に残っている場合だけ、旧版をアンインストールしてから1.0.3を入れる。Web側のカメラ休止は再インストールなしでも反映されるが、休止中の画面自動消灯には1.0.3への更新が必要。
- 正本: `student-QR/tablet_checkin.html`、`student-QR/tablet_checkin_compat.html`、`student-QR/cloudflare/checkin-edge/src/legacy-tablet.html`、`step-system-registry/fire-app/build-source.sh`。
- 検証: 通常版・旧端末互換版のNode回帰試験5件合格。WorkerのTypeScript型検査と自動試験36件合格。3公開画面で5時間定数、休止画面、カメラ停止、タップ復帰、native bridge呼出を確認。Android APK 1.0.3はGitHub Actionsでビルド成功し、package・versionCode・versionName・アプリ名を検査済み。
- 変更しない仕様: 重複受付20秒、受付結果画面、退室レア出現率、待機中みかんの動作と各出現率は変更なし。


## 登録詳細：ステップ＆ゴール進捗管理

### 2026-08-22 現在状態：V3 D1直保存

- **現在の正本**: Cloudflare Worker `step-progress-api` + D1 `step-progress-db` の V3 専用テーブル。通常の進捗・目標範囲・宿題の保存と再読込は D1 を正本とする。
- **本番URL**: https://step-progress-api.stepkobetsu.workers.dev/ （URL変更なし）
- **V3正本ブランチ**: `agent/step-progress-v3-implementation`
- **主要ファイル**: `cloudflare/src/v3.ts`、`cloudflare/src/dashboard.ts`、`cloudflare/public/index.html`、`cloudflare/wrangler.v3.production.jsonc`。
- **本番Version**: `9b0443f2-5ad1-4827-8743-92f3671c9294`。
- **旧Google経由版へのロールバック候補**: `7b84a8f6-3b25-4052-ab32-f02d6af55a51`。D1全体を戻したり削除したりせず、Worker Versionを戻す。
- **保存方式**: 入力 → Cloudflare Worker → V3 D1。通常の保存成功は Google Apps Script の応答を待たない。初回ログインは既存認証との互換性を維持し、ログイン後の通常保存では V3 D1 セッションを使用する。
- **自動保存**: 進捗300ms、目標範囲350msのdebounce。必須の保存ボタンに依存しない。
- **1320実測**: 進捗707ms、目標範囲889ms、宿題1,231ms（Worker内処理）。通信込みでも各2秒未満。3項目とも保存後の再読込保持を確認。
- **最終データコピー**: 2026-08-22T04:42:35.627Z。生徒34名、進捗1,267件、目標範囲7,011件、宿題2,271件。
- **目標範囲の同一性**: `units.unit_id` が一意のため、V3では `unit_id` を中心にON/OFFを判定し、旧教材シリーズ表記の差で再読込時に戻る問題を解消。
- **GitHub Actions**: staging / cutover は完了後 `workflow_dispatch` の手動実行だけに戻し、失敗通知メールの連続発生を防止。
- **詳細**: `docs/learning-progress-v3-cutover-20260822.md`。
- **次回の障害調査**: 保存遅延・再読込戻りは、まず `/health` の `mode=d1-isolated-autosave`、V3 D1行、`getStudentDashboard` のD1読込を確認する。Google Apps Scriptの速度調査から始めない。


- ID: `learning-progress`
- 正式名称: ステップ＆ゴール進捗管理
- 旧称・参考名: フォレスタステップ進捗管理／夏休み進捗管理
- 分類: 生徒・指導管理
- 状態: Cloudflare Worker本番復旧済み（2026-08-17、共通学年の目標範囲対応）
- 利用者: 生徒、講師、管理者
- 運用担当: 管理者
- 概要: 生徒がフォレスタステップとフォレスタゴールの学習進捗、宿題、目標範囲、LCT等を入力・確認する、自主学習・講習・受験勉強用の進捗管理アプリ。通常授業用フォレスタの講師向け進捗管理は対象外。
- GitHub Pages URL: https://stepkobetsu-hub.github.io/foresta-step-progress/
- GitHub URL: https://github.com/stepkobetsu-hub/foresta-step-progress
- 現行利用者向け本番URL: https://step-progress-api.stepkobetsu.workers.dev/
- Cloudflare Worker: `step-progress-api`
- D1: `step-progress-db`（binding `DB`、database ID `028f097c-2609-4bf7-9e9b-39b565606941`）
- Worker正本ブランチ: `agent/cloudflare-progress-migration`
- Worker現行Version: `bbefb81b-9d7e-4b90-9480-b245a751cd6c`
- 同修正の直前Version: `b4eff6ac-62b8-4db7-8f74-845896a29639`
- Worker修正コミット: `a3b7ce268ff3ec81b5f75db4c8a2d63762894184`
- Cloudflare公開ワークフロー: `.github/workflows/deploy-step-progress.yml`（`main`）
- 詳細復旧記録: `docs/learning-progress-common-grade-hotfix-20260817.md`
- 本番ブランチ: `main`（従来GitHub Pages）／`agent/cloudflare-progress-migration`（現行Worker正本）
- 調査時main: `1e55b1f3193910d6df24b91613e62605fe669109`
- 正本ファイル: `index.html`、`README.md`、`package.json`、`tests/`、`apps-script/code.gs`、`apps-script/appsscript.json`、`apps-script/README.md`
- 最新版の場所: `stepkobetsu-hub/foresta-step-progress` の `main` 直下
- 通信方法: GitHub Pagesの `index.html` からApps Script WebアプリへJSON API通信。Apps Script HTML Service／iframeは不使用。
- 認証方式: アプリ独自認証。生徒用は明示的ログアウトまで維持する失効可能な共通セッション、講師・管理者用は8時間セッション。サーバー側権限確認、在籍状態確認、本人studentId一致確認を行う。Googleアカウントは不要。
- Apps Script: プロジェクト名「フォレスタステップ進捗管理【開発】」、プロジェクトID `1xu7BtCOMrB9bzWMcB_c0gcj-Df0Ql93yZp4CyPIgjWcf6EqMDSyRETIB`、編集URL https://script.google.com/home/projects/1xu7BtCOMrB9bzWMcB_c0gcj-Df0Ql93yZp4CyPIgjWcf6EqMDSyRETIB/edit、公開API version 84（2026年8月6日 01:44 JST）、既存デプロイID `AKfycbwu8lfhiH3_7m4ogHNtbgeo3ehx_VBMnt1mPXsvIlL_kMSpxFdrRD4rO_I6q_JUXIWHmg`、WebアプリURL https://script.google.com/macros/s/AKfycbwu8lfhiH3_7m4ogHNtbgeo3ehx_VBMnt1mPXsvIlL_kMSpxFdrRD4rO_I6q_JUXIWHmg/exec。実行ユーザーはデプロイ実行者（stepkobetsu@gmail.com）、アクセス設定は全員（匿名ユーザーを含む）。生徒用継続ログイン、明示的ログアウトによる失効、在籍状態確認、本人studentId照合を維持
- 保存先Spreadsheet: 「フォレスタステップ進捗管理DB【開発】」、Spreadsheet ID `1axZz8nGy15srgo2DVladaY_KQ3XXVbNrOrk3zL1GqaI`、URL https://docs.google.com/spreadsheets/d/1axZz8nGy15srgo2DVladaY_KQ3XXVbNrOrk3zL1GqaI/edit
- 使用シートと役割: `設定`（アプリ設定）、`単元マスタ`（教材・科目・単元設定）、`生徒プロフィール`（表示用プロフィール）、`標準範囲`（学年別標準範囲）、`生徒別目標`（個別目標範囲）、`学習進捗`（Point・WARM UP・TRY・LCT・学習日・周回）、`宿題`（宿題項目・本人申告・講師確認）、`セッション`（ハッシュ化トークン・期限・失効）、`操作履歴`（監査ログ）、`学年要確認`（生徒マスタ学年競合）、`エラーログ`（予期しない内部エラー）、`達成節目`（達成メッセージ・キャラクター）
- 参照マスタ: 非公開の本番生徒マスタと講師マスタ。具体的なSpreadsheet ID・シート名・列構成・認証情報は非公開の運用記録およびScript Propertiesで管理し、台帳・GitHubへ記載しない
- Apps Script正本のGitHub保存先: https://github.com/stepkobetsu-hub/foresta-step-progress/tree/main/apps-script
- バックアップ方法: デプロイ前にApps Script各ファイルとマニフェストを `apps-script/` へ保存し、取得日・元バージョン・デプロイIDを `apps-script/README.md` に記録。Script Propertiesの値と個人情報は保存しない
- 更新方法: GitHub正本とApps Script Headを同期し、開発用テスト生徒で認証・宿題・ダッシュボード・権限制御を確認後、新バージョンを作成して既存デプロイIDを更新する。新規デプロイIDは作成しない
- 現在確認済みの機能: 生徒本人による進捗入力、教科別進捗率表示、学年別進捗表示、今日の学習集計、次回の宿題、進捗入力、目標範囲管理、Point／WARM UP／TRY／Exercise管理、TRY赤×直し、Exercise、LCT入力・集計、学習日の自動記録、自動保存、宿題確認、達成率・励まし表示、スマートフォン対応、本人IDとstudentId一致によるアクセス制御、他生徒データの閲覧・更新拒否。
- セキュリティ設計（公開コード・READMEで確認）: 本人データ限定、講師・管理者権限のサーバー側処理、未ログイン・他生徒データ・権限外操作の拒否。
- 今後の改良予定: アプリ用アイコンの差し替え、スマートフォン版タブ文字の拡大、「夏期範囲」から「目標範囲」への名称整理、フォレスタゴール5教科追加、ステップ英語の暗記マーク対応、ゴール英語のMy単語帳対応、ゴール英語でLCTを非表示・集計対象外にする処理、教材別設定による表示・宿題項目の切り替え、通常授業用フォレスタの別アプリ化。
- 台帳正本への反映: 2026-07-31更新済み。公開カードの正本はGoogle Sheet「システム台帳」であり、本Markdownは構成確認・保守用の台帳文書。`getSystemRegistry` は正本Sheetを読み込む。登録前14件、登録後15件、ID `learning-progress` の重複なしを確認。
- 調査根拠: Issue #1、対象GitHub `main`、GitHub Pages公開画面、公開コード。
- 確認日: 2026-07-31


### 2026-08-22 V3 D1直保存へ本番切替

- 本番URL: https://step-progress-api.stepkobetsu.workers.dev/
- Worker: `step-progress-api`
- 本番Version: **92**／Version ID `0503b822-cc27-4bcf-b15d-4ae16f8fcaed`／traffic 100%
- V3正本ブランチ: `agent/step-progress-v3-implementation`
- 保存方針: 進捗・目標範囲・宿題の通常編集はCloudflare WorkerからD1へ直接保存し、Google Apps Scriptの応答完了を通常保存の成功条件にしない。
- D1: 既存 `step-progress-db` 内の `v3_*` 専用テーブルを使用。旧本番テーブルは削除せず、ロールバック用として維持。
- 最終データコピー: 2026-08-22 13:37:31 JST。生徒34名、進捗1,267件、目標7,011件、宿題2,271件。テストoverride・一時セッションは0件。
- 自動保存: 進捗300ms debounce、目標350ms debounce。保存ボタンを前提にしない。
- 1320スモークテスト: 進捗707ms／通信込み979ms、目標889ms／1,166ms、宿題1,231ms／1,452ms。3項目とも保存→再読込保持を確認。
- 目標範囲識別: `教科 | 教材シリーズ | 単元ID` を基本キーとし、別教材・別教科の同一／類似ID混在による再読込戻りを防止。
- 本番確認: `/health` は `ok=true`、`mode=d1-isolated-autosave`。
- staging: https://step-progress-v3-staging.stepkobetsu.workers.dev/ を比較・検証用として維持。
- ロールバック: V3直前Version 91 `7b84a8f6-3b25-4052-ab32-f02d6af55a51`、旧正本ブランチ `agent/cloudflare-progress-migration`。V3テーブルを削除せずWorkerだけ旧版へ戻せる。
- 詳細: `docs/learning-progress-v3-20260822.md`。

## 登録詳細：フォレスタ進捗管理

- ID: `foresta-progress-v2`
- 正式名称: フォレスタ進捗管理
- 分類: 学習・授業管理
- 状態: 本番
- 利用者: 生徒、講師、管理者（講師権限1以上）
- 運用担当: 管理者
- 概要: 学校授業を先取りする9月以降の通常授業用フォレスタ進捗管理。自主学習・講習用のステップ＆ゴール進捗管理とは別システム。
- GitHub Pages URL: https://stepkobetsu-hub.github.io/foresta-progress-v2/
- GitHub URL: https://github.com/stepkobetsu-hub/foresta-progress-v2
- 本番ブランチ: `main`
- Apps Script編集URL: https://script.google.com/home/projects/1-hDf82U2uQ1zVL7WBXTyXyXXJxWsJvBHeOiTLj-N0AG3NAqXZcp6wv0M/edit
- Apps ScriptプロジェクトID: `1-hDf82U2uQ1zVL7WBXTyXyXXJxWsJvBHeOiTLj-N0AG3NAqXZcp6wv0M`
- Apps Script Web API: https://script.google.com/macros/s/AKfycbz0z2FeM1jWUSs7LTzwi9N12kPoTmSTP_hRjTaf3wQlf5kX5hR_W9E37ON63L_dhbIZ/exec
- デプロイID: `AKfycbz0z2FeM1jWUSs7LTzwi9N12kPoTmSTP_hRjTaf3wQlf5kX5hR_W9E37ON63L_dhbIZ`
- Apps Script現行版: v9「管理者詳細の進行表閲覧権限を修正」
- 専用保存先: [フォレスタ進捗管理 v2 保存データ（新規構築 2026-08-15）](https://docs.google.com/spreadsheets/d/11qBwaLVgZV2bD6bb4HY7-osvs58dBEZVaZo4UYNK7ec/edit)（21シート）
- 生徒・時間割マスタ: [★生徒マスタ202606-](https://docs.google.com/spreadsheets/d/1CIJkTlYUcUkbb8jBdFc6L8D5ubTGsxwNxFv01ten-Zk/edit)（`☆マスタ`、`時間割マスタ`）
- 講師マスタ: [給与明細2026-6-](https://docs.google.com/spreadsheets/d/1L5aFDXAmfUDkBg8d7X3WqJgMhdMq5tM5sfUZ2G-M58E/edit)（`講師マスター`）
- 成績・学校日程参照API: https://script.google.com/macros/s/AKfycbypkUc0MqZ07E7pZRglNPeRM56WbCcuWaLpRzi9bVFcPklHDxaaLC7GfzG6ozTGCbEX/exec
- 学校・テスト日程登録: https://stepkobetsu-hub.github.io/seiseki-kanri/admin.html#schools
- 単元マスタ: 合計1,853件。国語232件（中1=78、中2=77、中3=77）、数学315件、英語1,306件（6教科書×3学年）。
- 進行表対象: 国語、英語、数学。定期テスト履歴・目標点は国語、数学、英語、理科、社会の5科目。
- 正本ファイル: `index.html`、`styles.css`、`app.js`、`domain.js`、`config.js`、`manifest.webmanifest`、`apps-script/Code.gs`、`apps-script/appsscript.json`、`data/japanese-units.json`、`tests/`
- 確認済みコミット: `4c3318f058d51994658b5e0a2ed26f19ead37125`
- セキュリティ: 実在ID・パスワード・セッショントークン・通知先メール・個人情報を公開台帳へ記録しない。個人端末30日、共用端末8時間、管理者は明示ログアウトまで保持。
- 検索・速報: 講師検索はひらがな・カタカナ・ローマ字に対応し、入力・教室・学年変更で自動検索。管理者画面は全在籍生徒検索から詳細を直接開く。本日の速報の選択肢は全在籍生徒を基準に、神領・大手町、中1・中2・中3、登録済み全学校を表示。
- 確認: 公開API GETとhealth、GitHub Pages、生徒／講師／管理者入口、管理者詳細から英語進行表が権限エラーなく開くこと、国語・英語・数学進行表、国語のCT非表示と専用宿題ルールを確認。ローカル自動テスト183件成功。確認時は実メール送信と実進捗書き込みを抑止。
- 引継ぎ資料: [docs/foresta-progress-v2-20260815.md](https://github.com/stepkobetsu-hub/step-system-registry/blob/main/docs/foresta-progress-v2-20260815.md)
- 確認日: 2026-08-15

### 2026-07-31 管理画面・表示高速化

- 生徒画面の教材タグに、教材・科目ごとの目標範囲単元数を表示。
- 管理者の生徒個人画面は閲覧専用で開始し、教科行右端の「管理者編集」を押した場合のみ、次回の宿題・進捗入力・目標範囲を編集可能。
- 編集ボタン付近に赤字1行で「閲覧専用です。変更する場合は、右の「管理者編集」を押してください。」と表示。
- 「全体進捗へ戻る」を設定付近に配置し、目立つ色へ変更。
- 「生徒別目標」を「生徒検索」へ改称。検索入力時は画面全体を再描画せず結果だけを更新し、連続して文字入力できるよう修正。
- 生徒検索結果を、氏名・ID・学年・校舎・個人画面ボタンの横1行表示へ変更。
- 全体進捗と生徒検索からの個人画面表示に、事前読込と共通キャッシュを追加。
- 宿題チェックに5分キャッシュと事前読込を追加。宿題の確認状態を変更した場合はキャッシュを破棄して再取得。
- 「学年要確認」は通常メニューから設定内へ移動。開いた時点で生徒マスタJ列・K列の学年不一致を自動照合し、修正は生徒マスタ側で行う。
- GitHub Pages最新コミット: `1e55b1f3193910d6df24b91613e62605fe669109`
- Apps Script本番: v47、既存デプロイID維持。今回Apps Scriptコードの変更なし。

### 2026-08-07 Cloudflare本番ログイン画面の端末選択注意表示

- Cloudflare本番URL: https://step-progress-api.stepkobetsu.workers.dev/
- Worker名: `step-progress-api`
- D1: `step-progress-db`（binding `DB`）
- 正本ブランチ: `agent/cloudflare-progress-migration`
- 変更コミット: `07fd87d39e6330027ad47e97b00efea4e8593156`（`Move device selection warning beside choices`）
- 変更ファイル: `cloudflare/public/index.html`、`cloudflare/tests/save-status.test.mjs`
- 変更内容: 生徒ログインで端末を選ばずにログインした場合の注意書きを、画面最下部の小さい表示から「自分・家族の端末」「塾のタブレット」の選択ボタン直下へ移動。警告アイコン、赤枠、淡い赤背景、太字17pxの大きい注意表示とし、端末を選択した時点で自動的に消す。生徒／講師・管理者の切替時にも残さない。
- 本番Worker Version: `72c8dafa-53e9-46c4-9048-77e8fa1b8645`（traffic 100%）
- 直前Version: `f3ac9e47-496c-4350-b3e8-1a3276e5ae05`
- 本番設定維持: `PRODUCTION_WRITE_APPROVED=true`、`BROWSER_D1_WRITE_ENABLED=true`、`TEST_WRITE_APPROVED=false`、`TEST_STUDENT_ID=1320` を変更せず維持。
- 検証: Cloudflare側テスト18件、TypeScript検査、`git diff --check` が合格。Versionプレビューと本番URLの両方で、未選択時の大きい注意書きが端末選択ボタン直下へ表示されることを実画面確認。本番 `/health` はHTTP 200、`ok=true`。
- 復旧: 問題がある場合は直前Version `f3ac9e47-496c-4350-b3e8-1a3276e5ae05` を100%へ再指定する。D1データの変更やマイグレーションは今回実施していない。
- 完全履歴bundle: `foresta-device-warning-position.bundle`、SHA-256 `064efcc4c58a17d958ab3fc4aeb338f73c5e91e6d742388c3b266f4397b10810`。

### 2026-08-07 成績管理の管理者・生徒別端末ログイン

- 講師・管理者用URL: https://stepkobetsu-hub.github.io/seiseki-kanri/admin.html
- 生徒用URL: https://stepkobetsu-hub.github.io/seiseki-kanri/juku_app.html
- 正本: `stepkobetsu-hub/seiseki-kanri` の `main`。講師・管理者用は `admin.html`、生徒用は `juku_app.html`。`index.html` はスタッフ用ポータルで、成績管理の直接入口ではない。試験は `admin-device-session.test.mjs`、`student-device-session.test.mjs`。
- 変更コミット: 管理者用 `7f53ce97f5a2363ccee808ff3e19481554c8ab4b`、生徒用 `4f24aa86622bad821234c80650af9c0d033b4de7`。
- 端末選択: 管理者用・生徒用とも、ログイン欄の直前に「自分・家族の端末」「塾のタブレット」の大きな2択を表示。未選択でログインした場合は、2択の直下へ赤枠・淡い赤背景・太字の大きな注意書きを表示する。
- 自分・家族の端末: 管理者用は講師コード、生徒用は生徒IDと、それぞれのパスワードを同一端末・同一ブラウザーへ保存する。次回は自動ログインし、本人がログアウトするまでログイン状態を維持する。明示的ログアウト時は端末区分・ログイン状態・保存したID・パスワードを削除する。
- 塾のタブレット: 管理者・生徒のIDとパスワードを永続保存しない。操作のたびに無操作時間を更新し、30分間操作がない場合は自動ログアウトする。ページ再読込後も同一タブ内では直前の操作時刻から30分を判定する。
- データ影響: ログイン画面とブラウザー側の状態管理だけを変更。成績データ、Google Sheet、GAS、Supabaseスキーマの変更なし。
- 検証: 管理者用端末別試験3件、生徒用端末別試験4件、既存共通ログイン試験3件、JavaScript構文検査、`git diff --check` が合格。管理者用・生徒用のGitHub Pages公開HTMLで新処理を確認。

### 2026-08-07 自動ログイン中のログイン画面ちらつき防止

- 成績管理: 個人端末に有効なセッションまたは保存済み認証情報がある場合、ページの初回描画前からログイン画面を隠し、認証成功後に生徒画面を直接表示する。認証できなかった場合だけログイン画面を表示する。
- 成績管理の本番コミット: `ce7143a012776ad2e76a5720a64cc713211ffdd7`。生徒用URLは https://stepkobetsu-hub.github.io/seiseki-kanri/juku_app.html 。端末別試験を含む11件とJavaScript構文検査が合格。
- 学習進捗管理: 有効な共通セッション、保存済みセッション、または保存済みスタッフログインがある場合、認証確認中はログイン画面を隠す。認証失敗または期限切れ時だけログイン画面へ戻す。
- 学習進捗管理のソースコミット: `7c17acc7053b6b802d89ed3dfe656960b178b20d`（正本ブランチ `agent/cloudflare-progress-migration`）。Cloudflare側試験6件、TypeScript検査、JavaScript構文検査、dry-runが合格。
- 公開状況: 成績管理はGitHub Pagesへ反映済み。学習進捗管理はCloudflare Workerへのアップロード待ち。既存本番Version `72c8dafa-53e9-46c4-9048-77e8fa1b8645` は変更していない。
- データ影響: 成績データ、D1データ、Google Sheet、GAS、Supabaseスキーマ、Cloudflare環境変数を変更していない。

### 2026-08-09 学習進捗グラフ70%基準・2周目以降の宿題文言

- 本番URL: https://step-progress-api.stepkobetsu.workers.dev/
- Worker名: `step-progress-api`
- D1: `step-progress-db`（binding `DB`）
- 新本番Version: `bf08686b-79d0-4187-9139-458e73c0d3d3`（traffic 100%）
- 変更前の安定Version／復旧先: `eb7d6bae-efec-4deb-88aa-33544494049c`（削除せず維持）
- グラフ仕様: 教科ごとの1本の進捗バーで、1周目100%をバー全体の70%位置、2周目を次の15%、3周目を最後の15%として表示する。70%位置には破線と「1周目ゴール」を表示する。生徒が1周目100%を現実的な到達目標として認識でき、従来の300%満点表示による心理的負担を減らす目的。
- 宿題文言: 2周目・3周目は `TRY_REDO` を「TRYの赤×なおし」、`EXERCISE_REDO`（互換上の `EXERCISE` を含む）を「エクササイズの赤×なおし」と表示する。1周目と教材固有の宿題生成規則は変更しない。
- 変更範囲: `cloudflare/public/index.html` のグラフ表示と宿題表示文言のみ。Workerの保存API、D1クエリ、宿題生成処理、認証、同期処理、Cron、D1スキーマ、D1データは変更していない。
- 本番設定維持: `/health` で `ok=true`、`productionWriteApproved=true`、`browserD1WriteEnabled=true`、`dualWriteEnabled=true` を確認。`TEST_WRITE_APPROVED=false`、`TEST_STUDENT_ID=1320` も維持。
- 検証: Versionプレビュー `bf08686b-step-progress-api.stepkobetsu.workers.dev` と本番URLでHTTP 200を確認。配信HTMLに `left:70%`、「1周目ゴール」「TRYの赤×なおし」「エクササイズの赤×なおし」および1周目70%・2周目15%・3周目15%の加重計算が含まれることを確認。本番 `/health` もHTTP 200。
- 反映手順上の注意: Cloudflare Static AssetsはWorkerのクイック編集画面に表示されないため、`wrangler versions upload` でプレビューVersionを作成し、表示・health確認後に `wrangler versions deploy <version>@100%` で本番化する。既存環境変数は `--keep-vars`、リモート差分保護は `--strict` を使用する。Windows PowerShell 5.1用スクリプトは文字化けを避けるためASCIIのみで作成する。
- 反映障害の記録: `wrangler init --from-dash` はWindows上のcreate-cloudflare処理で異常終了したため使用しない。現行Worker本体、D1 binding、assets、Cron、互換日を明示した設定でVersion uploadを行う。プレビューのPowerShell文字判定が誤停止した場合は、配信HTMLと `/health` を直接確認してから昇格する。
- Cloudflare接続の標準手順: Windows端末にNode.jsがない場合は、PowerShellで `winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements` を実行する。同じPowerShell内で直ちに続行する場合は `$env:Path += ";C:\Program Files\nodejs"` を追加する。認証は `npx --yes wrangler@4.120.0 login` を実行し、ブラウザーの「Authorization granted to Wrangler」を確認する。認証確認は `npx --yes wrangler@4.120.0 whoami`。通常ブラウザーでCloudflareへログインしただけではWrangler認証にならない。
- 認証時の判断: `Wrangler is missing some expected OAuth scopes` の警告に `websearch.run`、`agent-memory:write`、`challenge-widgets.write` だけが表示される場合、今回のWorkers Version upload/deployには不要。`Would you like Wrangler to automatically install Cloudflare skills? (Y/n)` は `n` を選ぶ。Workers Scripts、Workers Tail、D1等の必要権限が不足して実処理が403になる場合だけ `wrangler login` を再実行する。
- 次回の最短経路: 正本一式と `wrangler.jsonc` が揃った作業フォルダーで、`npx --yes wrangler@4.120.0 versions upload --no-bundle --strict --keep-vars --message "<変更内容>"` を実行する。出力されたVersion Preview URLで表示と `/health` を確認し、合格後に `npx --yes wrangler@4.120.0 versions deploy "<Version ID>@100%" --yes --config .\wrangler.jsonc --message "<反映内容>"` を実行する。問題時は同じdeployコマンドで `eb7d6bae-efec-4deb-88aa-33544494049c@100%` を指定する。
- 接続作業で避けること: OAuthコードやAPIトークンをチャット、GitHub、台帳へ貼らない。認証済みローカル端末のWrangler設定を利用する。Static Assets変更でCloudflareクイック編集画面を探し続けない。`wrangler init --from-dash` を今回のWindows環境で再試行しない。検査に失敗したVersionを確認なしで100%へ昇格しない。
- 復旧: 表示または保存に問題がある場合は、Version `eb7d6bae-efec-4deb-88aa-33544494049c` をtraffic 100%へ戻す。D1のロールバックやデータ削除は行わない。
- 反映用パッケージ: `step-progress-final-deploy.zip`、SHA-256 `109454faa1c0ce091740faa27488955e8f1427dcc4798bbc95355a852a188d34`。資格情報・OAuthトークン・個人情報は含めない。
- 確認日: 2026-08-09

### 2026-08-17 理科・国語・社会の目標範囲を復旧

- 対象: ステップ＆ゴール進捗管理（ID `learning-progress`）、Cloudflare Worker `step-progress-api`。
- 障害: フォレスタステップの理科・国語・社会で、目標範囲の選択肢が表示されず設定できない。英語・数学は表示される。以前設定した目標件数や進捗は残っていた。
- 原因: 理科・国語・社会の単元は学年 `中1～中3共通` だが、Workerの `readDashboard` SQLが空欄と本人学年だけを許可し、共通学年を除外していた。D1の目標・進捗データは消失していない。
- 修正: `u.grade` と `m.grade` の双方へ `中1～中3共通` 条件を追加。Worker修正コミット `a3b7ce268ff3ec81b5f75db4c8a2d63762894184`、正本ブランチ `agent/cloudflare-progress-migration`。
- キャッシュ: 障害中の空一覧が端末へ最大24時間残らないよう、管理者キャッシュを `fsAdminDashboard:commonGradeFix20260817:`、生徒キャッシュを `forestaProgress.viewCache:commonGradeFix20260817:` へ更新。画面デザインと保存処理は変更していない。
- 本番: 現行Version `bbefb81b-9d7e-4b90-9480-b245a751cd6c`。直前の同修正版 `b4eff6ac-62b8-4db7-8f74-845896a29639`、最初の共通単元修正版 `f7f7f491-5a6e-478e-b2b6-c011e58ba5ac`。
- 本番確認: https://step-progress-api.stepkobetsu.workers.dev/ と `/health`。`ok=true`、`productionWriteApproved=false`、`testWriteApproved=true`、`dualWriteEnabled=true` を確認。本番HTML SHA-256は `9d67371dbe8b4e155e85952cdbf626d00ba38aa2f6cc63a636ab5d6fe14a5866`。
- 検証: 共通学年の単元側・教材側条件、ダッシュボード変換、進捗集計、目標0件、保存禁止対象、TypeScript、本番Assets、healthを検査。最終Actionsで対象試験5件と全公開工程が成功。
- Cloudflare公開経路: `foresta-step-progress/.github/workflows/deploy-step-progress.yml`。GitHub Actions成功実行 https://github.com/stepkobetsu-hub/foresta-step-progress/actions/runs/32006933794 、整備コミット `9333bf31c439b1465b1c2feed6fcda827986c1f7`。
- 認証情報: GitHub Repository secret名は `CLOUDFLARE_API_TOKEN`。秘密値はGitHubファイル、台帳、チャットへ記録しない。再発行時は同名Secretの値だけを更新する。
- 復旧: 現行Versionに問題がある場合は同じ修正を含む `b4eff6ac-62b8-4db7-8f74-845896a29639` を候補にする。D1の削除・初期化・ロールバックは行わない。
- 詳細引継ぎ: `docs/learning-progress-common-grade-hotfix-20260817.md`。
- 確認日: 2026-08-17

### 2026-08-09 資産管理ポータルの継続ログイン

- 対象URL: https://stepkobetsu-hub.github.io/step-system-registry/
- ブラウザー側: ログイン成功時に講師番号、パスワード、セッショントークンを同一端末・同一ブラウザーへ保存する。次回アクセス時は、保存済みセッションを優先して確認し、無効な場合は保存済み講師番号・パスワードで自動ログインする。ログインボタンの押下は不要。
- ログアウト: 明示的に「ログアウト」を押した場合だけ、セッショントークン、講師番号、パスワードをブラウザーから削除する。通常のページ移動、再読込、ブラウザー終了では削除しない。
- Apps Script側: ランダムなセッショントークンをScript Propertiesへハッシュ化キーで保存し、CacheServiceは6時間の高速化用として併用する。API呼び出しごとに講師マスターの現在権限（2・3・4）を再確認し、権限が失効した場合は保存セッションを削除する。既存の6時間セッションは初回確認時に継続セッションへ移行する。
- 本番: Apps Script v65「資産管理ポータルのログアウトまで継続ログイン」。既存のウェブアプリURL／デプロイIDは維持。
- 復旧: 問題時は既存デプロイをv64へ戻す。追加した `zz_system_portal_auth.gs` を削除すれば、Apps Script編集状態も更新前へ戻せる。
- セキュリティ: ID・パスワードは外部送信や台帳記録をせず、利用端末のブラウザー保存領域だけに保持する。共有端末では利用後に必ずログアウトする。認証情報やセッショントークンの実値をGitHub、台帳、チャットへ記載しない。
- 検証: 資産管理ポータルのログイン保持試験を追加し、既存試験を含めて実行する。Apps Script v65の更新完了表示と、デプロイIDがv64から変わっていないことを確認済み。

## 登録詳細：全県模試受験票作成

- ID: `aichi-exam-ticket`
- 正式名称: 全県模試受験票作成
- 分類: 管理・運営
- 状態: 本番使用中
- 利用者: 管理者・スタッフ
- 運用担当: 管理者
- 概要: 愛知全県模試の年度・第1回～第6回を選択し、在籍生を検索・複数選択して、1人1枚のA4受験票を一括印刷する。
- 本番URL: https://stepkobetsu-hub.github.io/step-message-center/exam_ticket.html
- GitHub: https://github.com/stepkobetsu-hub/step-message-center
- 本番ブランチ: `main`
- 正本ファイル: `exam_ticket.html`、`exam_ticket.css`、`exam_ticket.js`、`qrcode.js`、`exam_students_2026.json`、`Code.gs`、`ExamTicket.gs`
- Apps Scriptプロジェクト名: `STEP配信システム`
- Apps ScriptプロジェクトID: `1nrEhPSvPj9qyyF6buHjut_aGOEMiHmnKZ0N53rFaBNPdkaA3sBpBgek4`
- Apps Script編集URL: https://script.google.com/home/projects/1nrEhPSvPj9qyyF6buHjut_aGOEMiHmnKZ0N53rFaBNPdkaA3sBpBgek4/edit
- Apps Script Web API: https://script.google.com/macros/s/AKfycbxIH2VtgwRi50xduXgrkYrjD0yrzNfQ5vCWt1XgOzil6LZSgXNj6MJo9jPYvOkjNHdu/exec
- 現行デプロイ: 既存デプロイIDを維持し、2026-08-19にApps Scriptバージョン58「全県模試受験票・生徒読込高速化と印刷時リスニング確認」へ更新。
- API入口: `Code.gs` の `doGet` で `action=getExamTicketStudents` と `action=getExamListeningSettings`、`doPost` で `action=saveExamListeningSettings` をルーティングする。`ExamTicket.gs` がGoogle Sheetの読込・年度別固定番号・新規割当・リスニング情報の取得／登録を処理する。
- 生徒マスタ: [★生徒マスタ202606-](https://docs.google.com/spreadsheets/d/1CIJkTlYUcUkbb8jBdFc6L8D5ubTGsxwNxFv01ten-Zk/edit)
- 使用シート: `☆マスタ`、`全県模試受験番号`、`中学校コード`、`全県模試リスニング`
- 在籍判定: `☆マスタ` B列が1の生徒。小4・小5・小6・中1・中2・中3を対象とする。
- 参照項目: 生徒コード、氏名、フリガナ、学年、H列の校舎、P列の在学学校。校舎は受験票右下へ「個別指導ステップ 神領校／大手町校」と表示する。P列の中学校名は`中学校コード`シートと毎回照合し、既存生を含む在籍中学生へ3桁コードを表示する。
- 受験番号: 中1=1001、中2=2001、中3=3001、小4=4001、小5=5001、小6=6001から開始。年度・学年別にGoogle Sheetへ固定保存する。新規生は同学年の既存最大番号より後ろで、重複しない番号を割り当てる。既存番号を詰め直さない。
- 訂正反映: `全県模試受験番号`を直接訂正した場合、「生徒情報を更新」でサーバーキャッシュを使わずGoogle Sheetから再取得する。新入塾や学年訂正も同じ更新操作で取り込む。更新ボタンは生徒選択見出し付近と一覧下部の2か所。
- 自動反映方式: 初回表示は端末保存名簿（未保存端末では`exam_students_2026.json`）を即時表示し、裏側で最新のGoogle Sheetを確認して差し替える。通常読込はApps Script側で5分間キャッシュし、「生徒情報を更新」はキャッシュを迂回する。Sheet内の訂正だけではApps Scriptの再デプロイは不要。
- 重複防止: Sheet上の年度・学年別最大番号を確認してから新規番号を割り当て、既存番号を優先する。ブラウザーに残る旧一時番号がSheetの確定番号と衝突した場合は、確定番号を予約したうえで新規生を最大番号より後ろへ再割当する。
- 年度: 学年切替は4月1日。翌年度は当年3月1日から選択でき、3月中は進級後の学年として翌年度番号を新規割当する。4月以降も同じ年度番号を継続する。
- 検索: 生徒コード・氏名・フリガナに加え、ローマ字検索へ対応。ひらがな・カタカナを同一視し、全角英字も正規化する。例：`tanaka`→たなか、`shiori`→しおり、`kanna`→かんな、`shinryou`→しんりょう。
- 印刷内容: 第1回～第6回のタイトル、塾名、塾コード4258、受験番号、3桁の中学校コード＋学校名（例：353（南城中））、氏名＋小さめの学年表記（例：山田太郎（中１））、学区「尾張」、年度、校舎名、学年別時間割、イラスト。中学生は下部を時間割2/3・リスニングQRとユーザー名／パスワード1/3で表示する。選択した全生徒を1人1枚のA4で一括印刷する。小学生の中学校コード欄は対象外として「—」を表示する。
- 時間割区分: 小学生、中1・中2、中3の3区分。生徒の学年に応じて受験票下部へ自動表示する。
- 中学校コード: `中学校コード`シートを正本とし、学校名と3桁コードを管理する。未登録校は画面に学校名・3桁入力欄・登録ボタンを表示し、登録後は同校の既存生・新入室生へ一括反映する。コードは3桁数字のみ許可する。
- リスニング情報: `全県模試リスニング`を正本とし、年度・回・学年（中1～中3）ごとにURL・ユーザー名・パスワードを保存する。情報確認は中学生の印刷ボタンを押した時だけ行う。未登録なら「今登録しますか？」と一度だけ確認し、「キャンセル」でも印刷を続け、受験票には「別紙のリスニングQRコードを参照してください。」と表示する。登録済みQRには「2026年第3回 中３」の形式で年度・回・学年を併記する。QRコードは端末内の`qrcode.js`でURLのみを画像化し、認証情報は受験票へ別記する。
- 受験回切替: 通信中に年度・回を切り替えた場合は古い応答を破棄する。登録済みの回へ移動したときは未登録ポップアップを自動で閉じ、別回の情報を誤表示しない。フロントエンドは `exam_ticket.js?v=20260819-18`／`exam_ticket.css?v=20260819-10`。
- 印刷時QR判定: APIから返った年度・回・学年別の登録結果を直接判定し、登録済みQRでは確認を出さない。印刷処理中はボタンをロックして二重実行・応答順の前後による誤判定を防ぐ。
- 訂正導線: 画面右上の「受験番号を訂正する」から `全県模試受験番号`、「中学校コードを訂正する」から `中学校コード`、「リスニング情報を訂正する」から `全県模試リスニング` シートを開く。
- 関連入口: 成績管理・スタッフ用アプリ、およびSTEP業務ホームの「管理・運営」に「全県模試受験票作成」カードを設置。
- 本番確認: 2026年度APIで在籍生90名・中学生65名を取得し、登録済み学校コードを既存中学生64名へ反映、未登録校1校を登録画面に表示、API警告0件・受験番号重複0件であることを2026-08-19に確認。フロントエンドは `exam_ticket.js?v=20260819-11`／`exam_ticket.css?v=20260819-8`。塾名・塾コード・生徒コード・中学校コードの4行を同じ高さ・同じ文字サイズに統一し、中学校コード見出しの1行固定、氏名欄の大型化・学年併記を確認。Apps Scriptはv58。生徒90名の即時表示用名簿と、QRの年度・回・学年表記も公開確認済み。
- 注意: 秘密値、パスワード、セッショントークン、生徒個人情報の実データは台帳へ記録しない。Apps Scriptバージョン54はAPI入口の反映前に作成された中間版のため、本番復旧先として使用しない。
- 確認日: 2026-08-19

## 出退くんQR作成・読取：管理者アプリPC最適化（2026-08-20）

- 対象画面: https://stepkobetsu-hub.github.io/student-QR/student_qr_register.html
- 正本: `stepkobetsu-hub/student-QR` の `main / student_qr_register.html`
- 利用前提: 管理者本人が主にPCで使用する。画面は最大幅1,280px、左側220pxの固定ナビゲーション、右側の作業パネルを基本とし、900px未満では縦並びへ戻す。
- ログイン保持: 同じ端末・同じブラウザーでは、自主的にログアウトするまでログインを保持する。保存した講師番号・パスワードは端末内で暗号化し、保存済みセッションを優先、必要時は保存情報から自動ログインする。明示的ログアウト時だけ保存情報を削除する。共有端末では必ずログアウトする。
- QR確認・対象検索:
  - 生徒コード、氏名、フリガナで検索できる。
  - ひらがな・カタカナを同一視し、ローマ字は一部入力でも検索できる。
  - 校舎、学年の複数選択、学年昇順／降順、全選択・全解除・反転に対応する。
  - 選択中の生徒を一覧で確認し、複数生徒のQRをまとめて印刷できる。
- QRカード印刷:
  - 1枚の実寸は54mm×74mm、QRは42mm。以前のカードサイズを維持する。
  - A4縦へ3列×3行、1ページ最大9枚を配置する。
  - 10枚目以降は自動的に次ページへ送る。
  - 印刷設定は倍率100%／実際のサイズを推奨し、ブラウザーの拡大縮小によるカード寸法の変化を避ける。
- 現行QRと新規発行:
  - 登録済みの場合は「現行QRが登録されています」を大きく表示し、登録済み連絡先も表示する。連絡先がなければ現行QRなしとして扱う。
  - 生徒を開いた時点で現行QRを表示し、カードへ「現行QR（現在有効）」と明記する。
  - 「現行QRの確認」から再確認でき、「現行QRを印刷する」からカード印刷できる。
  - 発行操作は「新規QR発行」と表記する。既存QRがある場合は、旧QRが使えなくなる旨と本当に変更してよいかを確認してから発行する。
  - 発行直後は「新規発行したQR（現在有効）」と表示する。
- 通知先メール:
  - 生徒コード、氏名、ひらがな、カタカナ、ローマ字の一部で検索できる。
  - QR確認とは異なり対象は1名だけを選択する。
  - 候補にはコード、氏名、フリガナ、学年、校舎を表示する。生徒コードの直接入力も残す。
  - 未入力時は「検索語を入力すると候補が表示されます」の候補ボックス自体を非表示にし、検索入力後だけ候補欄を表示する。
- 勤怠CSV:
  - 通常利用は月単位。年・月を選ぶと、その月の初日と末日を開始日・終了日へ自動入力する。
  - 開始日または終了日を個別変更すると「日付を個別指定中」と表示し、年・月欄を灰色・操作不可にする。
  - 「月単位に戻す（年・月を選び直す）」で個別日付をリセットし、年・月を再選択できる。
  - 開始日・終了日の下へ曜日を確実に表示する。例: 2026年8月1日（土）、2026年8月31日（月）。月単位・個別指定の双方で即時更新する。
  - 終了日が開始日より前にならないよう検証する。
- 確認結果: 管理者画面の回帰試験9件、JavaScript構文検査、差分確認を実施。公開変更はstudent-QR PR #31～#38で段階的に反映し、最新マージは `8d3894ec160096d435294dda3ba25c7ccbd548ac`。
- 変更履歴:
  - PR #31 `02109adf`: 継続ログイン、検索、複数QR
  - PR #32 `154e9e72`: PC中心レイアウト
  - PR #33 `ac041f9d`: QR検索UI、カード実寸・A4複数ページ印刷
  - PR #34 `daabcc65`: 現行QRと新規発行の明確化
  - PR #35 `fe04f9e8`: 現行QR自動表示・印刷、通知先メール検索
  - PR #36 `2ffc408d`: 通知先候補の未入力時非表示、月単位勤怠CSV
  - PR #37 `2ff2e8fb`: 月単位へ戻すリセット
  - PR #38 `8d3894ec`: 開始日・終了日の曜日表示
  - PR #39 `fea64cc3`: A4枠・カードの寸法へ余白と枠線を含める調整
  - PR #40 `b1b5213f`: 印刷時の非表示画面をレイアウトから除外（先頭白紙が発生したため中間版）
  - PR #41 `89b251c9`: QR用紙をbody直下の専用印刷領域へ分離し、1枚印刷の先頭・末尾白紙を最終解消
- 1枚印刷の白紙ページ修正:
  - 症状1: QRが1枚でも2ページとなり、2ページ目が白紙。
  - 症状2: 中間修正後、1ページ目が白紙で2ページ目へQRが移動。
  - 最終原因: 画面上で不可視にした検索欄・ナビゲーション等が印刷文書のレイアウト高さを残し、印刷位置・改ページへ影響していた。
  - 最終方式: `batchPrintHost` をbody直下へ設置し、印刷直前にQR用紙だけを複製。印刷中は専用領域以外のbody直下要素を完全に除外し、印刷後に専用領域を空にする。
  - 最終結果: QR 1～9枚はA4 1ページ、10枚目から次ページ。利用者による1枚印刷の正常化確認済み。
  - 左側メニュー名は「QR確認・印刷」。
- データ保護: 講師番号、パスワード、セッショントークン、通知先メール、生徒個人情報の実値は台帳・GitHub・公開説明へ記録しない。
- 詳細引継ぎ: `docs/student-qr-admin-pc-20260820.md`

## 登録詳細：生徒マスタ

- 利用者向け本番URL: https://stepkobetsu-hub.github.io/touroku/touroku.html
- GitHub正本: https://github.com/stepkobetsu-hub/touroku
- 正本ファイル: `touroku.html`
- 用途: 新入塾生の生徒・保護者情報登録。公式LINEのリッチメニューから現行利用中。
- 入力内容: 生徒氏名・フリガナ・性別・生年月日・学年・学校・保護者情報・住所・メール・電話番号など。
- 保存先: 生徒マスタ（使用シート `☆マスタ`）。Apps Scriptの詳細構成は別途確認対象。
- 確認日: 2026-09-27
- 経緯: 旧STEP統合管理ポータルおよび初期の資産台帳では利用者向けURLが「要確認」のままだったが、GitHubの `touroku` リポジトリと現行運用を照合し、本番入口を確定した。

## 資産管理ポータル自体の更新

- 画面: `index.html`
- アイコン: `images/system-portal/`
- 台帳文書: `SYSTEM_REGISTRY.md`
- 認証API: `seiseki-kanri` のApps Script。権限2・3・4、API呼び出しごとのセッショントークン再確認を維持する。
- 更新方法: このリポジトリの `main` に反映し、GitHub Pagesの公開結果をPC／スマートフォン幅で確認する。

### カードの利用者・用途を色とアイコンで分類（2026-09-14）

- 各カードのタイトル直下に「使う人」と「種類」の2組の分類バッジを表示する。
- 「使う人」の初期項目は、講師・生徒・スタッフ・管理者・その他。1枚のカードに複数指定できる。
- 「種類」の初期項目は、請求・経理／講師／生徒・成績／受付・事務／広告宣伝／その他。
- 既存カードは名称・概要・従来の利用者情報から初期分類する。各カードの「編集」から後で変更できる。
- 「編集・設定」内の「分類項目の設定」から、両方の分類について新しい項目の追加、名称・アイコン・色の変更、不要項目の削除ができる。
- カード別分類と分類項目設定は、既存の共有設定APIを使って全端末へ共有する。
- 分類バッジはタイトル横の狭い領域ではなくカード幅全体の独立行に配置し、「使う人」と「種類」を原則横1行、幅が足りない場合だけ次行へ折り返して表示する。
- 検索欄、従来分類、状態、調査状況で絞り込んだ後も、分類バッジとカード編集ボタンを含む最新のカード表示を維持する。
- 更新直後の公開台帳と、遅れて取得した全端末共有設定でカード件数・内容が途中から切り替わらないようにする。端末に共有設定がない初回だけ確定まで読込表示にし、保存済み設定がある端末では即時表示する。バックグラウンド取得した新版は端末へ保存し、閲覧中のカードを差し替えず次回表示から反映する。初回の共有設定取得はカード・日常利用・詳細編集で共用し、重複通信を行わない。
- 「請求システム」カードには、共有編集内容にかかわらず「請求作成（学費計算・請求データ作成）を開く」を表示し、請求管理Apps Scriptの既存本番URLへ接続する。請求書PDF作成・配信の `#invoices` とは別の入口として維持する。
- 台帳の認証サーバーが404・一時停止・セッション失効になっても、保存済み認証情報または台帳キャッシュがある端末ではカード画面を閉じない。ログイン画面へ強制的に戻し、保存済みID・パスワードを削除するのは利用者が「ログアウト」を押した場合だけとする。
- 公開画面の正本は32カードに固定する。重複していた「プリント書き込み消去・再印刷」「フォレスタ進捗管理」は各1枚にする。「エントリーシート読み取り」は「受付カード・エントリーシート読み取り」へ、「STEP請求書PDF作成・配信システム」は「請求システム」へ、「時間割マスタ入力」は「講師予定・夏休み出勤登録」へ統合する。「STEP統合管理ポータル」は旧入口として「STEP業務ホーム」の詳細に残す。STEP塾生アプリは独立した実用アプリのためカードを維持する。

### 請求書作成・配信：PDFライブラリ遅延読込（2026-09-03）

- 対象: https://stepkobetsu-hub.github.io/invoice-pdf/#invoices
- 変更: 通常の一覧表示では `html2canvas` と `jsPDF`（合計約563KB）を読み込まない。請求書または領収書のPDFを初めて作成するときだけ2ライブラリを並行読込し、2回目以降は読み込み済みのものを再利用する。
- 正本: `stepkobetsu-hub/invoice-pdf` の `main`、PR [#30](https://github.com/stepkobetsu-hub/invoice-pdf/pull/30)、merge commit `c167d71715d70fe917d40a665edba4c1c40bdf64`。
- 確認結果: 請求書PDF、領収書、保存・送信、遅延読込の自動テストに合格。公開初期画面で両ライブラリが読み込まれていないことを確認済み。
- 運用上の注意: 最初のPDF作成時だけライブラリ取得時間が加わる。2回目以降のPDF作成では再取得しない。


### 講師名札印刷 管理情報（2026-09-12確認）

- 本番：[講師名札印刷](https://step-name-badge.mintcocoajasmine.chatgpt.site/)（既存URL・所有者限定公開を維持）。
- 公開版：Sites v13、2026-09-12 19:51 JST。Sites管理Git main `475516266645d4521c758826cc62c56368a88964`。専用GitHub正本なし。
- 正本ファイル：`app/page.tsx`、`app/api/teachers/route.ts`、`app/remembered-login.ts`、`app/globals.css`。
- 元データ：講師マスターA:D・Q。固定32名の名簿を廃止し、7xxx・在籍=1を4分ごと／手動で自動取得。返却情報はコード・氏名・よみ・QRの4項目。
- 認証：所有者限定＋既存スタッフ権限2・3・4。初回保持設定後はセッション期限切れ時の再認証を自動化し、明示ログアウトで保存情報を削除。利用者端末での初回設定と期限切れ後の動作は確認待ち。
- 姓名表示：氏名B列・よみC列の空白を区切りに使用。判別材料がなければフルネーム表示。7092の姓名区切りを修正して苗字表示を確認。
- 印刷：既存の二つ折り寸法・左右同一表示・上端10mm空白・戻り導線・大きい印刷ボタンを維持。検索変更時は旧選択とQRを解除し、未準備時の印刷を禁止。更新中も検索・準備済み名札の印刷を継続。
- 確認：7090・7091・7092の表示、7089の回帰、7091の5方式検索、QR画像照合、7090印刷プレビューの利用者確認。
- 残件：保持初回設定／実期限切れ後の再認証、7091個別印刷プレビュー、新名札の実機読取。旧未確認の7064・7066のQ列も未再確認。
- [Issue #47の詳細記録](docs/student-qr-teacher-badge-sync-20260912.md)。2026-08-31の印刷レイアウト改善と利用者による実印刷確認は従来履歴として維持。

### 出退くんQR：未到着通知の誤カウント・画面／メール判定不一致修正（2026-09-10）

- 障害: STEP配信システムの「まだお見えになっておりません」は通知先メールアドレスごとに入退室ログ2へ1行ずつ記録される。通知先が2件の場合の2行を入退室2回として誤集計し、その後のQR読取で入室・退室の偶奇が反転することがあった。
- 構造上の原因: QR画面はCloudflare Durable Object、正式ログ・保護者メールはApps Scriptがそれぞれ独立に入室／退室を判定していたため、画面とメールが食い違う余地があった。
- 修正: Apps Scriptの当日回数は `送信元システム=QR_ATTENDANCE` の正式なQR入退室行だけを対象とし、未到着通知などSTEP配信の行を除外する。日次状態キャッシュは `CHECKIN_DAY_V3` へ更新し、旧誤集計キャッシュを再利用しない。
- 判定一本化: Cloudflare受付で確定した `attendanceType`（生徒は入室／退室、講師は出勤／退勤）をApps Script書き戻しへ渡し、既存のEdge連携トークンを検証できた場合だけ正式ログ・メール種別として採用する。直接GAS経路では従来の正式QRログによる判定を維持する。
- Apps Script本番: 現行プロジェクト `1ZFzVbJM15igFE7InsX1fu-FlNrYUY45vviozJP0k1uVXy_HvmGfseZ22`、バージョン87（2026-09-10 19:23 JST）。既存デプロイID `AKfycbw8L36Fj8SKtvNHQBi41FMqAPvDLGAdu1bbLxvd-78A8dFUOkWGnYRE-8PRNq7QZOl70w` とURLを維持。
- Cloudflare本番: `step-checkin-edge-staging` のGitHub Workers Builds成功。GitHub main commit `9a428de3a650f65350ce9e9d93561633f2d0728c`、Worker Version ID `21ecdbbd-37cf-42e3-b555-c2d6375cfa0d`。
- 検証: Cloudflare対象テスト36/36、TypeScript検査、GAS構文検査、未到着除外・判定引継ぎの追加テストに合格。GitHub check `Workers Builds: step-checkin-edge-staging` の成功を確認。
- 当日ログ: 2026-09-10の未到着通知2行は、同一生徒について2つの通知先へ送った記録であり、2回の入退室ではない。既存ログは履歴保全のため書き換えず、修正後の判定から除外する。

### 出退くんQR：大吉・塾長レア画面（2026-09-10）

- 対象: 通常の生徒退室。講師の退勤、20秒以内の重複受付、入室では表示しない。
- 新規演出: 塾長の顔を使った「大吉」のおみくじ風画面。紅白・金・富士山・日の出の背景へ、生徒名・「退室しました」・「今日もよく頑張りました！ 大吉です！」・現在ポイントを重ねて表示する。
- 抽選確率: 大吉・塾長2%。既存の塾長写真10%、女性レア5%、みかん様5%は維持し、通常の退室キャラクターを80%から78%へ変更。合計100%。
- 対応画面: Fire／Cloudflare Worker版 `cloudflare/checkin-edge/src/legacy-tablet.html` と通常タブレット版 `tablet_checkin.html`。
- 画像正本: `assets/checkin/goodbye-director-daikichi.webp`（1536×1024、約212KB）。
- 本番反映: student-QR main commit `5c15360039778eec9cd98ed8d1dda7cb8b0be77b`。Cloudflare Workers Builds成功、Worker Version ID `b90a269e-0ebc-4201-8840-a68dfce3a446`。GitHub Pages公開成功。
- 検証: 2%定数、退室限定、講師・重複除外、両画面の画像・クラス・メッセージを対象テスト3件で確認し全件合格。


### 出退くんQR：講師QR登録と名札連携（2026-09-12）

- QR登録画面が参照するApps Script「BREVO_API_KEY」をv25→v26へ更新（19:20 JST）。既存デプロイID・URLを維持。入退室通知側の「生徒QR」v87とは別で、通知側は今回変更していない。
- 7xxxは講師マスターQ列へ保存・発行。既存Q値を発行で上書きせず、空欄のみロック付き発行。講師不在時に生徒へフォールバックしない。生徒AZ列処理は維持。
- スタッフ認証付きgetTeacherBadgeRosterを追加し、在籍講師を名札Sites v13へ自動連携。登録API本番コードをstudent-QR main commit `85d4d703f915bd8d032457ad00b35d1b598bb39b`のgas/コード.jsと同期。
- 7090のテストQRは本番使用前に正規値へ移行。7091・7088・7089の既存QRは維持。個別QR識別値・パスワードは公開台帳に掲載しない。
- 状態：本番反映・表示確認済。9月12日はテスト、9月13日から運用予定。ログイン保持設定と7091印刷などの確認待ちは[詳細記録](docs/student-qr-teacher-badge-sync-20260912.md)に記載。


### 講師初期登録アプリ（2026-09-12）

- 台帳「講師ポータル」の日常利用欄へ[講師初期登録アプリ](https://stepkobetsu-hub.github.io/teacher-portal/registration.html)を追加。
- 講師本人の初期登録・後日の口座などの追加入力／修正、QRによる登録コード自動入力に対応。
- 既存講師は講師番号＋AJ列のパスワードでログイン。AJ列は変更しない。AJ空欄の新規登録者は専用パスワードを使用し、4文字以上で設定する。
- 生年月日を氏名・フリガナの直後へ移動、住所欄の補足削除、銀行入力より上に銀行コード・支店コード検索ボタンを追加。
- 登録API「BREVO_API_KEY」v28。teacher-portal `98aa9479989bed921bcf1f24e5ccdc3299e51790`、student-QR `58c1712f87a743f540d37589d8a30ee703e5f166`。既存URL維持。
- 既存講師2名の本番ログイン成功・ログアウトを確認。講師情報の変更なし。新規の実講師登録・更新は本人確認待ち。
- [機能・認証・検証の詳細](docs/teacher-initial-registration-20260912.md)。

### 講師本人のパスワード変更（2026-09-12・API v29）

現在の講師番号・パスワードでログインし、登録コードなしで新しいパスワードへ変更可能。本人確認後に講師マスターAJ列だけを更新し、他の講師アプリでも共通利用する。登録アプリの既存セッションを無効化。実在講師のパスワードを変更するテストは行わず、自動テストで更新・拒否・先頭0・旧認証無効化を確認。詳細は[講師初期登録アプリ](docs/teacher-initial-registration-20260912.md)参照。

### 登録情報変更画面の操作整理（2026-09-12）

- 上部の「パスワード変更」タブを削除。上部は「はじめての登録」「登録情報を変更」の2タブ。
- パスワード変更はログイン後の画面内で行う。現在のパスワードで本人確認し、登録コードなしで本人のAJ列へ新しいパスワードを保存する。他の講師アプリも以後は新しいパスワードを使用。
- 右上のログアウトの右に「登録せずに閉じる」を追加。「保存して閉じる」は追加しない。
- 「登録せずに閉じる」は未保存の入力を破棄し、登録セッションからログアウトして終了する。ブラウザの制限でタブを閉じられない場合は講師ポータルへ戻る。プロフィール保存APIは呼び出さない。
- 通常保存は「変更内容を確認する」から確認画面へ進み保存する。
- 公開画面で2タブ・ボタン位置・未保存終了後のポータル遷移を確認。保存を呼ばないこととログアウト通信失敗時の終了も自動テストで確認。
- 最新画面：teacher-portal `6ea66891961f99745ae6c3750848b557ccbad69f`。APIはBREVO_API_KEY v29のまま。実在講師のデータ・パスワードを検証のために変更していない。
### 講師登録・変更／講師QR通知の運用更新（2026-09-13）

- 対象画面：[講師登録・変更](https://stepkobetsu-hub.github.io/teacher-portal/registration.html)。画面名を「講師初期登録」から「講師登録・変更」へ変更し、説明を「初期登録・追加入力・変更・パスワード変更など」に統一。
- 保存完了後は「保存しました」と表示し、「閉じる」「編集する」を選択できる。保存結果が分かりにくく、再度確認ボタンを押したくなる問題を解消。
- 初期登録ではパスワード入力を廃止し、生年月日の月日4桁（例：5月6日→0506）を初期パスワードとして講師マスターAJ列へ自動保存。本人は後日変更可能。
- パスワード変更は現在・新しいパスワードを伏字で入力し、右端の目ボタンで表示／非表示を切替可能。
- 新規講師のQ列には講師番号から `STEP-講師番号` を自動作成し、別のQR作成操作を不要化。登録コード発行時の「対象の講師番号」入力欄は削除。
- マイナンバーは未登録者の後日追加入力を許可するが、一度登録された値は講師本人の画面から変更不可。「マイナンバーの変更は、管理者に連絡してください」と案内し、変更は管理者が講師マスターを直接操作する。
- 講師マスターのE列（郵便番号）を `000-0000`、O列（マイナンバー）を `0000-0000-0000` の文字列表示へ統一。先頭0を保持する。
- 初期登録・追加入力・登録情報変更・パスワード変更では、変更前／変更後が分かる管理者通知を `mintcocoajasmine@gmail.com` と `admin@educrest.jp` へ送信する。登録API「BREVO_API_KEY」v34。Brevoを優先し、失敗時はMailAppへフォールバック。通知失敗を黙って成功扱いにしない。
- 公開確認：teacher-portalのタイトル・説明・パスワード表示切替を確認。登録APIは既存デプロイID／URLを維持してv34へ更新。
- 講師QR通知の確認：7001は従来どおり送信成功。7093はBrevo送信成功・Gmail受信済みで、同じ件名のメールがGmailの同一スレッドへまとめられて見つけにくくなっていた。7095はテスト時に `gamil.com` の誤記へ送信された履歴があり、P列訂正後に到着を利用者確認済み。
- 注意：7093は講師番号とQ列の値が不一致（Q列が `STEP-7094`）のため、将来の重複防止として `STEP-7093` への修正が必要。講師メール検索結果は最大6時間キャッシュされる現行仕様のため、メール訂正直後は旧宛先を参照する可能性がある。

### 講師本人への登録・変更確認メール（2026-09-13）

- 講師登録・変更アプリで初期登録・追加入力・登録情報変更・パスワード変更が完了した際、管理者2アドレスへの監査通知に加え、講師マスターP列に登録されている講師本人へ確認メールを個別送信する。
- 本人向け件名は「【STEP】登録・変更内容の確認」。操作種別・受付日時・変更前／変更後を記載し、心当たりがない場合は管理者へ連絡するよう案内する。
- パスワードとマイナンバーは本人向けメールへ実値を記載せず、変更・登録状態だけを通知する。その他の住所・連絡先・銀行情報などは変更前／変更後を記載する。
- 管理者メールと本人メールは分離して送信し、管理者のメールアドレスを本人向けメールの宛先欄へ表示しない。同一アドレスが重複する場合は二重送信しない。
- 送信はBrevoを優先し、失敗時はMailAppへフォールバックする。登録API「BREVO_API_KEY」v35として既存デプロイID／URLを維持して本番公開。
- GitHub正本：student-QR `gas/コード.js` commit `f23584b70ae98cf0568a79d874b930d3dd3ea546`。実在講師へのテストメールは送信せず、次回の登録・変更から適用する。


### 確認メール追加送信先の設定（2026-09-14）

- 対象画面：[講師登録・変更](https://stepkobetsu-hub.github.io/teacher-portal/registration.html)。
- 「教室スタッフ：登録コードの発行」の枠内ではなく、その枠の直下に小さな「確認メール送信先の設定」ボタンを設置。公開画面で幅165px・高さ34pxの控えめな表示と、設定画面の開閉を確認。
- 講師本人以外の追加送信先を1件以上3件以下で確認・変更できる。初期設定は `mintcocoajasmine@gmail.com` と `admin@educrest.jp` の2件。
- 初期登録・追加入力・登録情報変更・パスワード変更の確認メールは、講師本人と、設定されている追加送信先1～3件へ送信する。同一アドレスは重複送信しない。
- 追加送信先の表示・保存には権限2・3・4のスタッフID・パスワードによる認証が必要。未認証画面へ登録済みアドレスを表示しない。
- 登録API「BREVO_API_KEY」v36を既存デプロイID／URLのまま本番公開。画面正本：teacher-portal main `6adf822422b81850b04a7ccfae00dee0ee373f11`。
- 自動試験は全件合格し、本番データを書き換えない試験で確認。GitHub Pages公開画面でボタン位置・大きさ・設定パネル開閉・アプリ由来のエラーなしを確認済み。

### 講師ダミー番号7093～7096の完全削除（2026-09-13）

- 対象: 「給与明細2026-6-」の「講師マスター」
- シート上のダミーデータ: 96～98行（7093・7095・7096）を行ごと削除。7094は事前に削除済み。
- Apps Script内部: TR_V1_ACCOUNT_7093～7096、各番号に紐づく使用済み登録コード、ログインセッションを削除。
- 採番: TR_V1_SEQUENCEを7096から7092へ戻した。
- 確認結果: 95行目の7092が最終登録者、96～99行は空欄。次回の新規講師登録は7093を発行する。
- 復旧: シート行はGoogle Sheetsの版履歴から戻せる可能性があるが、削除したApps Scriptプロパティは通常の画面操作では復旧できない。

### 講師登録・変更：管理者承認とダミー整理（2026-09-24）

- 公開画面: https://stepkobetsu-hub.github.io/teacher-portal/registration.html 。正本は [teacher-portal](https://github.com/stepkobetsu-hub/teacher-portal) の `registration.html`、`registration.js`、`gas/TeacherApprovalExtension.gs`。既存Apps Script「BREVO_API_KEY」の `コード.gs` がAPIを振り分け、既存デプロイをv39へ更新（URL維持）。
- 初回登録は氏名、フリガナ、生年月日、メールアドレスだけを申請。登録コード発行・入力、同意チェックは初回画面から外した。確認画面は「この内容で送信する」。初期パスワードの案内は「登録情報を変更」のログイン用パスワード欄の下へ移した。住所・銀行口座・マイナンバーは「登録情報の追加・変更」で後から入力する。
- 申請は「給与明細2026-6-」の非表示タブ「講師登録申請」に一時保存。管理者通知先はアプリの「確認メール送信先の設定」を参照する。メール内リンクから管理者権限2のスタッフIDで申請を確認し、承認した時だけ「講師マスター」に登録する。
- 承認時はA列を採番し、B列に氏名、C列にフリガナ、D列に在籍の1、L列に生年月日、P列にメールアドレス、Q列に`STEP-講師番号`、AJ列に生年月日の月日4桁を設定。Q/AJ列は後から上書き可能。
- 申請履歴の生年月日がGoogle SheetsでDate型になると承認時に「生年月日を確認してください」となる不具合を修正。既存申請も承認できるよう日付を正規化し、承認画面・新規通知メールの表示を`yyyy/MM/dd`にした。申請中の再送時は既存メールの承認リンクを案内する。
- ダミー7094・7095を整理。7094は講師マスターに存在せず、7095の行を削除。両番号の承認済み申請履歴と登録API内の関連プロパティ8件を削除し、`TR_V1_SEQUENCE`を7093へ戻した。実データ末尾は7093。次回の新規採番は7094になる設計だが、削除後の実登録は未実施。
- テスト: 承認申請の自動テストで日付型の再読込・権限確認・D/Q/AJ入力・再実行を確認。公開ページで初回画面と変更ログイン画面の文言を確認。ダミー削除後、講師マスターと申請履歴を再読込して確認。送信済みメールはこのデータ削除の対象外。


## 2026年9月27日：生徒・講師QRコード管理 Ver.2

- 新しい管理入口: https://stepkobetsu-hub.github.io/student-QR/student_qr_manager_v2.html
- 生徒用QR: https://stepkobetsu-hub.github.io/student-QR/student_qr_create.html
  - 表示名を「生徒用QR発行・変更」へ変更。
  - 「通知先メールの変更・追加」ボタンから既存の通知先メール管理へ直接移動。
- 講師用QR: https://stepkobetsu-hub.github.io/student-QR/teacher_qr_create.html
  - 表示名を「講師用QR発行・変更」へ変更。
  - 既存の名札発行機能は維持。
- Ver.2入口から「入退くんQR取込」「勤怠CSV出力」を除外。
- ポイント機能は独立アプリ「ポイント付与」として運用: https://stepkobetsu-hub.github.io/student-QR/points_manager.html
- GitHub正本: stepkobetsu-hub/student-QR main
- GitHub Pagesのデプロイ成功を確認。


## 2026年9月27日：QR管理Ver.2・生徒登録自動設定・ポイント付与独立化

### 出退くんQR作成・読取
- 管理入口を `https://stepkobetsu-hub.github.io/student-QR/student_qr_manager_v2.html` に変更。
- Ver.2の入口は「生徒用QR」「講師用QR」の2カード。
- 生徒側の正式名称は「生徒用QR発行・変更」。
  - URL: https://stepkobetsu-hub.github.io/student-QR/student_qr_create.html
  - 左メニュー順: `QR管理トップ → 生徒用QR発行・変更 → 生徒用QRまとめて印刷 → 通知先メール変更・追加`
  - 通知先メール変更・追加は使用頻度が低いため、生徒用QR発行・変更画面の下部に小さいボタンとして配置。
- 複数生徒QRの一括印刷は「生徒用QRまとめて印刷」へ名称変更。
  - URL: https://stepkobetsu-hub.github.io/student-QR/student_qr_register.html#check
  - 生徒コード・氏名・フリガナ・ローマ字検索、校舎・学年絞り込み、複数選択、選択QRの一括印刷を維持。
  - `student_qr_register.html` を単独で開いた場合も、このまとめて印刷画面を既定表示する。
- 通知先メール画面:
  - URL: https://stepkobetsu-hub.github.io/student-QR/student_qr_register.html#email
  - 表示名を「通知先メール変更・追加」に統一。
- 講師側の正式名称は「講師用QR発行・変更」。
  - URL: https://stepkobetsu-hub.github.io/student-QR/teacher_qr_create.html
  - 名札発行機能は維持。
- Ver.2の通常メニューから「入退くんQR取込」「ポイント付与」「勤怠CSV出力」を削除。
- 旧「入退くんQR取込」画面は互換処理のためHTML内に残すが、通常利用画面には表示しない。
- QR読取の現行本番入口は `https://step-checkin-edge-staging.stepkobetsu.workers.dev/legacy-tablet`。
- 旧・予備導線は詳細情報として保管:
  - 予備タブレット: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin.html
  - 旧端末互換: https://stepkobetsu-hub.github.io/student-QR/tablet_checkin_compat.html
  - Amazon Fireインストール旧導線: https://stepkobetsu-hub.github.io/step-system-registry/fire-install.html
  - Amazon Fire APK旧導線: https://stepkobetsu-hub.github.io/step-system-registry/downloads/Shuttaikun-Fire-v1.0.3.apk

### 生徒登録時の自動設定
- 生徒・保護者登録フォーム: https://stepkobetsu-hub.github.io/touroku/touroku.html
- GitHub正本: https://github.com/stepkobetsu-hub/touroku
- 保存先: `★生徒マスタ202606-` の `☆マスタ`。
- 本番Apps Script: 既存デプロイID／URLを維持したまま **バージョン45** へ更新済み。
- GitHub最終修正: `30401d1440a98b71e6876c4b30432e00b686377e`。
- 登録フォームのSTEP1「生徒情報」の先頭に必須の「通塾教室」を追加。選択肢は `神領 / 大手 / その他`。確認画面にも表示し、POSTデータへ含める。
- 新規登録時の自動設定:
  - A列: A列の有効な数値の最大値 + 1。採番から書込み完了まで `LockService` で排他制御する。
  - B列: `1`。
  - C列: 登録日。
  - D列: 従来のタイムスタンプを維持。
  - H列: フォームで選択した通塾教室。
  - I列: 生年月日。
  - J列: I列の生年月日を参照する学年自動計算式。**年度基準日は4月1日**。値ではなく数式を各新規行へ設定し、年度が変わると自動的に進級する。
  - K列: フォームで選択した学年を従来どおり保存。
  - L列（PASS）: フリガナをローマ字化した先頭4文字を通常値で保存。例 `ヤマダタロウ → yama`、`ハットリトウマ → hatt`。登録後は手動変更可能。
  - P～Z列: 従来の学校・保護者・住所・連絡先保存を維持。
  - AZ列（QRデータ）: `STEP-` + A列の生徒番号。例 `STEP-1333`。登録後は手動変更可能。
- 生年月日POSTは `yyyy/mm/dd` と `yyyy-mm-dd` の両方をGAS側で受け付ける。
- 本番確認:
  - テスト生年月日 `2015/4/2`。
  - H列=`大手`、J列=`小5`、K列=`小5`、L列=`hatt`、AZ列=`STEP-1334`。
  - J列数式はテスト行339の `I339` を参照し、4月1日基準であることを確認。
  - GAS URL、フォームURLともHTTP 200を確認。
- テスト用ダミー行338・339は完全削除済み。テスト番号1333・1334も削除されたため、現在の最大値1332を基準に、次回の実登録は **1333** から採番される。

### ポイント付与
- QR管理から切り離し、独立カード・独立アプリとして資産台帳へ登録。
- 本番URL: https://stepkobetsu-hub.github.io/student-QR/points_manager.html
- GitHub正本: `stepkobetsu-hub/student-QR`
- 主要ファイル: `points_manager.html`、`gas/PointManager.js`、`gas/コード.js`
- 保存先: `入退室ログ２` の `ポイント履歴`、監査は `ポイント操作ログ`。
- 機能:
  - 特別ポイント付与
  - ポイント使用
  - 生徒別・全体履歴
  - 基本設定（有効/無効、付与タイミング、1日あたりの制限、必要滞在時間、付与ポイント数）
- 現在確認した基本設定例: `退室時 / 1日1回まで / 必要滞在10分 / 1ポイント`。
  - 入室だけで退室QRを読まずに帰宅した日は0ポイント。
  - 翌日は新しい入室から開始し、前日の未退室状態を翌日に持ち越してポイント付与しない。
  - 以前の試験結果: `入室のみ0 / 9分0 / 11分+1 / 同日再来+0`。
- 成績管理管理者画面 `https://stepkobetsu-hub.github.io/seiseki-kanri/admin.html` の左メニュー下部に「⭐ ポイント付与」を追加し、このアプリへリンク。
- 成績管理管理者画面の左メニューは、縦間隔を少し縮め、文字を少し大きく調整。


## 2026年9月27日：出退くんQR・不達メール管理・LINE通知・STEP配信導線の最終整備

### 発端と調査結果
- 入退室ログ2の2916行目で、入室メールがBrevoには受け付けられたものの、Yahoo側で `421 temporarily deferred` となる一時エラーを確認した。
- 従来の画面表示「送信成功」はBrevoの受付成功を意味し、保護者側サーバーへの配信完了とは別であることを確認。以後は「送信受付」と「配信完了」を区別して扱う。
- 旧状態では「ログ」シートは一時エラーへ更新されても、「不達メール管理」シートへの記録・管理者通知まで連動しないケースがあり、未達管理が実運用上十分に機能していなかった。

### 本番修正
- Apps Script「生徒QR」を **v90** へ更新。既存デプロイID／既存WebアプリURLは維持。
- GitHub正本は `stepkobetsu-hub/student-QR` main。2026-09-27時点の最終コミットは `7561055488b2d6f2f078505326257eb5f358ec4b`。
- Webhookで `deferred / soft_bounce / error / hard_bounce / blocked / invalid_email / spam` 等を不達管理へ記録し、管理者メール通知を行う。
- QRの入室・退室判定ロジックは変更していない。

### 公式LINE未達通知
- 既存の「LINE講師連絡システム」送信経路を再利用し、公式LINEから管理者へ即時通知する仕組みを追加。
- 既定通知先は **7001 加瀬俊介**。
- LINEアクセストークンを二重管理せず、既存Supabase Edge Function `line-teacher-api` と既存スタッフセッションを利用。
- 同一不達イベントの重複LINE通知を防止し、「LINE通知済み」「LINE通知日時」「LINE通知結果」を不達管理データに記録。
- 本番ダミー `deferred` 試験で、不達メール管理への記録・管理者メール送信・7001へのLINE送信結果「成功 1件」を確認。
- LINE受信端末の画面そのものは自動環境から確認できないため、API成功応答までをシステム側の確認範囲とする。

### 復旧済みの自動判定
- 一時エラー後に、同一生徒・同一送信元で後続の `delivered / 配信完了` が確認できた場合、「その後配信成功」と緑色で表示する。
- 復旧済みは上部の未確認件数・赤い警告件数から除外し、エラー履歴自体は削除せず保持する。
- 判定はメールアドレスだけでなく、生徒番号または生徒名＋送信元システムを照合し、兄弟で同じ保護者メールを使う場合の誤復旧を防止。
- 本番確認：横地康太郎、伊藤天音、山本瑛介はいずれも後続QR読取・配信完了を確認し「その後配信成功」扱い。未確認件数は0件。
- 検証用 `delivery-line-verification@example.invalid` は完全削除せずアーカイブし、通常一覧から除外。
- 関連テスト15件すべて成功。

### 不達メール管理UI
- 「報告メール設定」は色なしの通常ボタン。
- 「LINE通知設定」も色なしの通常ボタン。
- 「全送信ログを見る」の左側へ、少し小さめの色付き「STEP送信システム」ボタンを追加。
- LINE通知設定ダイアログの「閉じる」が効かなかった原因は、壊れたインライン `onclick` 記述。インライン処理を廃止し、専用ID＋イベントリスナーで `dialog.close()` を実行する方式へ変更（commit `75610554`）。

### STEP配信システムとの相互導線
- STEP配信システム `https://stepkobetsu-hub.github.io/step-message-center/` のヘッダーに「不達メール管理」ボタンを追加。
- 配置は「LINE講師連絡システムへ」の左側。
- 白背景・青枠・青文字・丸角で、「送信ログ確認」と同系統のボタンデザイン。
- CSSキャッシュ更新値を変更し、旧CSSが残ってリンク文字のまま表示される問題を解消。
- step-message-center最終反映コミット：`fd8d7de7cc2e24010fab2fc1856ce71ccda4d7cc`。
- 不達メール管理側からは「全送信ログを見る」の左側に色付き「STEP送信システム」ボタンを配置し、相互移動を容易にした。

### 運用上の基準
- 「送信受付」はBrevoが受け付けた状態であり、保護者側受信サーバーへの到達を保証しない。
- 「配信完了」は受信サーバーまで届いた状態を示すが、迷惑メール振り分けや実際の閲覧までは保証しない。
- 新規未達はメール＋公式LINEで管理者へ通知し、後続正常配信が確認できた一時エラーは自動的に警告対象から外す。
- 秘密値（Brevo APIキー、LINEチャネルアクセストークン、セッショントークン、パスワード）は台帳・GitHubへ記録しない。


## 経理アプリ：2026-09-27本番反映記録

- 2026年9月27日：本番Apps Script v31（2026-09-27-invoice-vendor-settings）。既存デプロイを更新し、利用者向け /exec URLを維持。
- 初回はGoogleメールアドレスではなく管理者ID・パスワードでログイン。講師マスターA列=ID、AJ列=パスワード、AK列>=2をサーバー側で確認。ログアウトボタンあり。日数経過による期限切れは設けず、ブラウザーごとにセッションを保持（ブラウザーデータ削除等では再ログイン）。各データAPIで権限を再確認。
- Webアプリ入口はGoogleアカウントに依存せず表示し、業務データはアプリ内認証後のみ利用可能。実行者とGmail接続用アカウントを分離し、接続アカウント所有の毎分トリガー processInvoiceJobs_ でGmail検索・PDF読取・保存を処理。元データの共有は個別共有を維持。
- カテゴリ入力を既存12カテゴリの通常selectへ変更。「その他」の文字を削除せず選択可能。新規追加・既存編集・保存を確認。
- 「請求書を探す」を大きな緑色の専用バナーで表示。経理向けの電卓・円マークのファビコンに変更。
- 取引先と対象月でGmail検索→日付・金額読取→YYYYMMDD_取引先名_金額.pdfの保存前確認→Google Driveへ元PDF保存→リンク表示。標準保存先はCamScannerで変更可能。同名・同内容は既存リンクを返し、異なる内容の同名ファイルは上書きしない。
- エクシード（Misocaの原本PDF）・イージア（メール添付PDF）は検索・読取・Drive実保存・リンク表示を確認。イージアの重複保存防止、見つからない場合の表示、保存先設定も確認。
- 「＋ 取引先の追加・設定」で任意のPDF添付業者を追加・編集・削除可能。送信元メールアドレス／ドメイン、件名、日付・金額の見出しを設定。標準2社は保護。設定はアプリ利用者間で共有し、追加だけなら再デプロイ不要。
- 伊神切手社を本番設定に追加。送信元 onlineshop@igami.co.jp、件名「商品発送に関するお知らせ」、日付見出し「発行日」、金額見出し「支払合計金額」。添付は領収書のため日付は支払期限ではなく発行日を採用。2026年8月分の検索・自動読取・CamScannerへの保存名確認まで成功。確認時点で保存確定ボタンは押しておらず、実保存は未実施。
- カスタム取引先CRUD・送信元照合・検索条件検証・曖昧値の扱い・設定変更後の候補保持、既存請求書処理、管理者認証の回帰テストを実施。請求書検索は毎分処理のため通常1〜数分。外部サイトへのリンクだけの新規業者は個別対応が必要。
- GitHub反映：Code.gs 85217f6e496df2d5b640f50be184a88306010558、Index.html 4f444faf720eb7855f41e3429d4737fe59a789fc、README 411c28a5172711203659467bfee78514d20fd3e3。伊神切手社の追加はv31の本番設定変更。パスワード・トークン・請求書本文・実取引金額はこの公開台帳に記載しない。


## 2026-10-01 過去問提出・Androidスキャナー変更履歴の統合

「スマホ学校名読み取込み修正」と本チャットの全変更を[詳細台帳](https://github.com/stepkobetsu-hub/step-system-registry/blob/main/docs/past-exam-scanner-history-20261001.md)へ蓄積。学校一覧の再試行・キャッシュ回避・前回一覧保持・DB未取得時送信停止、Web撮影/PDF方式の試行とDrive PDF選択、Android ML Kit移行、登録完了の大型緑表示・確認ポップアップ、専用ランチャーアイコン、最下部の枠付き「過去問DBへ」、不要なホーム画面追加ボタンの削除、固定署名Secrets保存・上書き更新構成・非公開復元バックアップ・配布URL/QRの維持を記録。

最新は0.2.1 / versionCode 6（PR #40）。固定署名の0.2.0（PR #39）から更新し、差分保存へ対応。既存のSupabase高速DB移行記録を維持。[正式APK](https://github.com/stepkobetsu-hub/seiseki-kanri/releases/download/past-exam-scanner-latest/STEP-PastExam-Scanner.apk)／[Web提出](https://stepkobetsu-hub.github.io/seiseki-kanri/past_exam_upload.html)／[過去問DB](https://stepkobetsu-hub.github.io/seiseki-kanri/past_exam_db.html)。ビルド・テスト・Lint・署名照合・APK公開成功、実機でのスキャン/実登録/上書き更新は未検証。旧debug署名版からの移行だけ再インストール、その後は同一キーとpackage ID・増加するversionCodeで更新する。秘密鍵・パスワードは公開台帳へ記載しない。


## 2026-10-01 iPhone・Android共通Web版とダウンロードQR

過去問保管DBの登録入口に[STEP過去問スキャナー Web版1.0.1](https://stepkobetsu-hub.github.io/seiseki-kanri/past-exam-web/)を追加。利用者はiPhone配布方式としてWeb版を選択、Androidでも使えるよう指定。iPhoneはファイルアプリ、AndroidはGoogle Driveで書類スキャン・トリミングしたPDFを保存し、Web版で選択して登録する。Safari/Chromeからホーム画面へ追加できる構成。Android専用APK0.2.1はML Kitによるアプリ内スキャン・補正・PDF・登録を維持。

[2種類のQR・インストール案内](https://stepkobetsu-hub.github.io/seiseki-kanri/past_exam_scanner_install.html)：Androidは固定正式APKのダウンロード、iPhoneは共通Web版の起動・ホーム画面追加。Androidも案内からWeb版を開ける。両QRはデコードして固定URLの一致を確認。PNG版を利用者へ提供。

[仕様・更新・検証・制限](https://github.com/stepkobetsu-hub/seiseki-kanri/blob/main/past-exam-web/README.md)。Web版は変更セルのみsavePatch・競合拒否・fileId保持と再試行・DB再読込確認・緑の登録完了表示・枠付きDBリンクに対応。既存接続設定を共有し保存先/認証値は変更しない。Service Workerなし・ネット接続必須。10件の登録関連テスト・構文/差分・QR読取を確認。実機スキャン・ホーム画面追加・PDF選択・実アップロード/DB登録は未検証。既存のDrive権限エラーへの修正とは別作業。これまでの[スキャナー変更履歴](docs/past-exam-scanner-history-20261001.md)も維持。

## 過去問DB 高速化・登録障害の復旧（2026-10-01）

- 画面は https://stepkobetsu-hub.github.io/seiseki-kanri/past_exam_db.html のまま。APK配布URLも変更なし。
- 登録情報はSupabase、PDF／画像は既存Drive。旧Sheetは移行前バックアップで通常保存とは自動同期しない。
- GAS v130更新時の実行者とPDFフォルダ所有者の不一致による「アクセスが拒否されました」を、所有者 stepkobetsu@gmail.com で同じデプロイをv131に更新して修復。外部DB通信権限も承認済み。共有権限は拡大していない。
- 08:28 JSTに既存公開API経由のPDFアップロード、1セルの差分保存、登録内容の再読込、確認用データの後片付けがすべて成功。実機スキャン操作は未検証。
- 今回の権限修復だけならAPK再インストールは不要。登録を再試行する。
- 接続確認は Apps Script の verifyPastExamFastConnection。承認画面が複数Googleアカウントの同時ログインで開けない場合は、Chromeシークレットで所有者だけにログインして実行する。
- 所有者・保存先・API・APK・ソース・詳細作業記録のリンクは「過去問保管DB」カードの詳細へ記載。


## 2026-10-01 講師給与計算・出力アプリ：重複整理と確認案内（GAS v63）

- **確認日**：2026年10月1日
- **Apps Script プロジェクトURL**：https://script.google.com/home/projects/1kDea6Mg9dhPLFiFjRJ9ynNyYTTG5YOgW7mg0mHXX9V3fecZjLxe3c9Tn/edit
- **GitHubドキュメントURL**：https://github.com/stepkobetsu-hub/teacher-portal/blob/main/docs/payroll-gas.md
- **作業メモ**：2026-10-01：②完成版作成の重複を整理。本番v61でA/B/C/T/U/V/W一致は先頭のみ保持、続いて同じ講師A・日付C・コマ数Wも先頭のみ保持。黄色背景・R列判定背景・P列数式を削除後の行番号に合わせて補正。AB.xlsxのAは320件→221件、重複99件を整理。A189行は保持（Bでの手動削除が誤りだったため）。v62で内容確認案内、v63で作成成功後に点滅開始する条件・年月欄拡大・前月初期表示を反映。既存URL・デプロイID維持。詳細仕様・保存ソースはGitHubドキュメントを参照。
- **仕様メモ**：重複原因：processGoogleForm_が同日のフォーム回答を全件読み、alignRows_が勤怠とフォームの多い方の件数分を並べるため、同内容の回答が繰り返されると勤怠空欄の追加行が発生。出力前に上記条件で整理し元の回答・打刻は変更しない。②の作成成功後、内容を確認がオレンジ色で点滅し「内容を確認してください。」を表示。押すと停止、再作成で再開。確認待ちはブラウザ内保存（端末間共有なし）。年月選択は幅180px・高さ56px・文字21px。起動時は前月を選択（2026年10月→2026年9月、1月→前年12月）。
- **確認根拠**：本番Apps Script v63。重複整理221行・99行の完了表示を確認。点滅開始条件・クリック停止・再作成・年月の年越しをコード検証。本番画面で2026年9月初期表示と年月欄拡大を確認。
- **ソース保存場所**：teacher-portal/gas/PayrollCompletedDedup.gs（重複整理補助関数）、teacher-portal/gas/PayrollAppScreen.html（画面コード）。GAS給与処理本体は上記Apps Scriptプロジェクト。

- 本番URL：https://script.google.com/macros/s/AKfycbxCpmgFEPaEl7EykKO1MrXDCQqg_-ww8AgfVLa6WSpD6sYuUj4pG07DwI0KizIUI7Z9/exec?app=payroll
- 正本Sheet：https://docs.google.com/spreadsheets/d/1L5aFDXAmfUDkBg8d7X3WqJgMhdMq5tM5sfUZ2G-M58E/edit
- 第2段階の一致条件は日付・コマ数だけでなく講師番号も含める。異なる講師の行を混同して削除しない。


### 受付カード・エントリーシートの起動リンク訂正（2026-10-04）

- 受付カードの起動URLに保存先Google Sheetを登録していた誤りを訂正。受付カード読み取りは https://juku-card-system.onrender.com/ を開く。
- エントリーシート読み取りは https://stepkobetsu-hub.github.io/seiseki-kanri/entry_import.html を開く。２つの独立カードに分離し、各起動ボタンにアプリ名を明記する。過去の32カード統合方針のうち、この２アプリの集約は撤回。
- Renderのソースリポジトリ・更新手順・読み取り実処理は未確認。今回の変更は台帳の名称・リンク・分類の訂正。

## 請求関連カードの分離（2026-10-04）

- 「請求システム」：学費計算・請求データ作成のApps Script本番URLを開く。同カードに「料金特別調整を開く」（`?page=adjustments`）を残す。
- 「請求書作成システム」：`https://stepkobetsu-hub.github.io/invoice-pdf/#invoices` を開く。PDF作成・配信・閲覧状況・不達連携の詳細情報はこのカードにまとめる。
- 旧キャッシュの統合カードも2カードへ展開し、それぞれの詳細情報を保持。共有された日常利用リンク設定でも両システムの入口を混在させない。
- 独立したカードIDは `billing` と `step-invoice-pdf`。請求関連の2カードを隣り合わせに表示し、検索でもそれぞれを選べる。


## 2026-10-04 講師給与計算・出力アプリ：ゆうちょBIZ CSV統一（GAS v67）

- 登録CSVと振込CSVでカナ氏名の空白除去が異なっていた問題を修正。アプリ版・Google Sheet拡張メニューの登録CSVと振込CSVを共通変換へ接続し、空白なしの半角カナに統一。
- 漢字氏名・金融機関漢字名は全角化、漢字氏名の空白は全角。登録13列の生成・文字コード・桁数検査を共通化。
- アプリ「講師登録」に、ゆうちょBIZでは「全銀ファイル」ではなく「CSVファイル」を選択する注意書きを追加（黄色枠・CSVファイル赤字）。
- 本番v67、既存URL・デプロイID維持。38項目合格と本番9月分28件の生成完了を確認。銀行側の再取込受付は未確認。
- 個別給与・口座・CSV実体は公開せず、修正版CSVは利用者へ非公開提供。
- 正本GAS・対象関数・両入口の経路・v65〜v67履歴・保守手順：[詳細記録](docs/payroll-yuucho-csv-20261004.md)。


## 反応リスト（2026-10-07 自動連絡先登録）

- **利用者**：塾長・管理者
- **利用者向けURL**：https://docs.google.com/spreadsheets/d/18VKKfPZ_AE-j-mz995Aru0KLLsWsFdoizBXH9PTYyaA/edit
- **Google Sheet URL**：https://docs.google.com/spreadsheets/d/18VKKfPZ_AE-j-mz995Aru0KLLsWsFdoizBXH9PTYyaA/edit
- **入力フォームURL**：https://stepkobetsu-hub.github.io/step-form/contact_form.html
- **Apps Script編集URL**：https://script.google.com/u/0/home/projects/1sEY10HLN9Wux9dgpH7WvK7h6dC8wsXm4nKEHv7r-CTiZlgj75alvxgUj/edit
- **GitHubドキュメントURL**：https://github.com/stepkobetsu-hub/step-system-registry/blob/main/SYSTEM_REGISTRY.md
- **概要**：お問い合わせを記録する反応リスト。追加・氏名や電話番号等の変更を1分間隔で確認し、Google連絡先へ自動登録・更新します。通常は「連絡先登録」ボタンを押す必要はありません。
- **保存基盤**：Google Sheet＋Google Apps Script＋People API（Google連絡先）
- **Google Sheet名**：反応リスト
- **正式Spreadsheet名**：反応リスト
- **使用シート名**：お問い合わせ
- **保存先Spreadsheet ID**：18VKKfPZ_AE-j-mz995Aru0KLLsWsFdoizBXH9PTYyaA
- **Apps ScriptプロジェクトID**：1sEY10HLN9Wux9dgpH7WvK7h6dC8wsXm4nKEHv7r-CTiZlgj75alvxgUj
- **Apps Script概要**：問い合わせ受付・反応リスト保存・自動返信・管理者通知・週次確認・Google連絡先の手動登録と自動登録
- **正本ファイル**：Apps Script「問い合わせ.gs」（Google連絡先の自動登録処理）。問い合わせ画面は step-form/contact_form.html。
- **最新版の場所**：https://script.google.com/u/0/home/projects/1sEY10HLN9Wux9dgpH7WvK7h6dC8wsXm4nKEHv7r-CTiZlgj75alvxgUj/edit
- **関連カード**：お問い合わせ管理／生徒マスタ
- **連携メモ**：お問い合わせフォーム → 反応リストの「お問い合わせ」シート → Google連絡先／同じ電話番号の既存連絡先は重複追加せず更新／生徒管理の表示名（優先度200）は反応リスト（優先度100）から上書きしない
- **確認日**：2026年10月7日
- **仕様メモ**：1分ごとに追加・変更の有無を確認。処理済み内容と同じなら連絡先への登録・更新を実行しない。変更判定は受付日時・名前・フリガナ・正規化した電話番号。氏名・受付日時・電話番号が不足または不正なら「未登録：データ不足」と表示し、修正後に再確認する。エラー行は次回再試行。同じ電話番号の複数行は最下行を最新版として扱う。初期設定時の既存行は一括登録せず記録済みとして扱う。手動登録メニューは維持。メールアドレス・住所だけの変更は自動連絡先更新の判定対象ではない。
- **連絡先運用**：表示名は「（反）お名前yyyy-MM-dd」。今回の自動処理で登録・更新するのは表示名と電話番号。氏名はG列、フリガナH列、電話番号J列、受付日時A列、処理結果O列という現行保存処理の列位置を使用する。
- **更新方法**：Apps Scriptの「問い合わせ.gs」を保存すると、Headを実行する時間トリガーへ反映される。自動実行関数はsyncAutomaticInquiryContacts、設定は時間主導型・分ベースのタイマー・1分おき。停止はこのトリガーだけを削除／無効化する。フォームの受信処理を変更するときは既存Webアプリデプロイを更新する。今回の自動登録追加ではフォームURLと既存Webアプリデプロイを変更していない。
- **作業メモ**：2026-10-07：registerContactsの本体をregisterContactsManual_へ移し、手動・自動の共通ロックを追加。syncAutomaticInquiryContactsと内容の指紋による処理済み管理を追加。setupAutomaticInquiryContactsで既存行を初期記録し、1分おきの時間トリガーを設定。設定再実行で初期記録を上書きしない。Googleの既存権限で初期設定成功。フォーム保存処理・自動返信・管理者通知・既存dailyCheckトリガー2件は維持。
- **確認根拠**：Apps Script保存内容を照合。2026-10-07 06:08:47 JSTの初期設定が完了。トリガー編集画面でHead・syncAutomaticInquiryContacts・分ベース・1分おきを確認。06:12:38 JSTの時間主導型実行は4.041秒で完了。ローカルの模擬検証で初期記録・重複防止・並べ替え・更新・生徒名保護・再試行・不足修正・電話番号正規化・手動登録を確認。
- **確認済み事項**：反応リスト・フォーム・Apps Scriptの対応／自動登録コード保存／1分おきの時間トリガー／初回の定期実行が正常終了／電話番号での重複防止・生徒管理名の保護（模擬検証）
- **未確認項目**：設定後の新しい実問い合わせによるGoogle連絡先の作成・更新結果
- **確認状況**：本番の自動実行設定と正常終了を確認済み。新しい実問い合わせ1件での作成・更新は未確認。

保守上の注意：処理済みの内容はScript PropertiesのSTEP_AUTO_CONTACT_V1_で管理する。既存キーを不用意に削除すると再処理されるため、記録を消して再設定しない。トリガー所有者は設定を行ったGoogleアカウント。問い合わせ元の個人情報・電話番号実体・認証情報は公開台帳に掲載しない。

## STEP広報窓口（2026-10-07 登録）

- 本番入口：https://step-publicity-desk.mintcocoajasmine.chatgpt.site
- 台帳カード：[STEP広報窓口](https://stepkobetsu-hub.github.io/step-system-registry/#system-step-publicity-desk)
- [仕様・運用・保守記録](docs/step-publicity-desk-20261007.md)に、窓口の使い方、媒体ごとの掲載範囲、週次タスク、保存先、修正・確認方法を記録。
- 毎週月曜08:00（日本時間）に既存タスク「STEPの週間発信準備」を実行。次回は2026-10-12。新しい週次タスクは追加していない。
- Blogger広告宣伝・塾生告知、および個別指導神領のGoogleビジネスは予約公開の設定済み。Instagram・Facebookは新しい週次投稿の下書きまで。大手とプログラミング教室のGoogleプロフィールは未接続、Wixの独立TOPICS欄は週次の直接編集を自動化していない。
- 本番APIの保存・再読込・重複防止を確認。最初の週次実行、スマートフォン実機、専用MCPツール経由の呼出しは未確認。

### STEP広報窓口：ホーム画面アイコン（2026-10-07、公開版3）

- Android／ショートカット用PNG（192・512）、maskable PNG（512）、iPhone用Apple touch PNG（180）、ICOを追加し、ページとmanifestから指定。
- 同じ本番URLへ公開版3を反映。画像寸法・manifestの参照・型チェック・ビルド・公開完了を確認。携帯実機の表示は未確認。
- 既存のショートカットは削除してから追加し直すと新しい画像を取得できる。インストール可否・ホーム画面の画像キャッシュは各ブラウザ／端末に依存。
- [仕様・保守記録](docs/step-publicity-desk-20261007.md)を更新。窓口の利用者・掲載設定・週次タスク・保存データの設定は維持。

### STEP広報窓口：教室の良い事・行事予定の報告（2026-10-07、公開版4）

- 面談メモの上部に「良い事や行事予定」ボタンを追加。[報告画面](https://stepkobetsu-hub.github.io/seiseki-kanri/classroom_reports.html)へ移動して、同じ講師ログインで送信する。
- 自分の過去の報告を下部で確認・編集。権限4の塾長は全員分を確認・編集できる。共通の操作・校舎の権限も確認。
- 新規・編集を広報窓口の話題とお知らせへ取り込む。開いている間は30秒更新、閉じている場合は次回起動または週次準備で取り込む。
- 保存正本はSupabase step_publicity_reports、新規Edge Functionはstep-publicity-report-runtime-v1。公開APIロールのアクセスなし、共通講師認証・本人／塾長の編集条件を確認する。
- [報告画面・APIの仕様と保守記録](https://github.com/stepkobetsu-hub/seiseki-kanri/blob/main/docs/classroom-reports-20261007.md)。広報窓口は公開版4、本番の読み取り連携connectedを確認済み。実際の講師の初回送信は未確認。


### STEP広報窓口：ログインとベル通知（2026-10-07、公開版5）

同じ本番URLに共通講師番号・パスワードでログイン。サーバーで毎回共通権限3以上を確認し、手動ログアウトまで維持する。ログアウト時は窓口のセッションをサーバー側で失効。ベルは通知一覧を開き、画面に表示した通知を既読保存。未読件数は講師番号ごとに保存する。既存の教室報告・週次タスク・媒体設定・URL・アイコンを保持。

ログイン画面に他の権限3・4スタッフが到達できる配信設定としたが、記録と操作APIは認証必須。AI用APIも所有者またはSite限定サービス認証を確認する。Drizzle生成の追加3テーブル（セッション、試行制限、個人別既読）。型チェック・ビルド・8項目の模擬検証と、本番の未ログイン拒否・所有者MCP/サービス読み取りを確認。実講師IDによる初回ログインとスマートフォン実機は未確認。詳細は[運用・保守記録](docs/step-publicity-desk-20261007.md)。


### STEP広報窓口：7001のログイン確認経路（2026-10-07、公開版6）

成功した共通ログインの発行セッションを保存し、直後の旧認証先への再照会を防止。窓口の入室は現在の中央権限3以上で判定。13件の模擬検証、型チェック・ビルド・公開版6と共通認証v19の反映を確認。7001の実ログインは再確認待ち。[保守記録](docs/step-publicity-desk-20261007.md)。


### STEP広報窓口：初回認証の応答待ち（2026-10-07、公開版7）

7002の実ログイン成功を利用者確認。7001・7002とも講師マスターAK列は権限4。7001の画像・ログはstaffLoginの応答待ち45秒での中断だったため、初回ログインのみ待機上限90秒と確認中の案内を追加。窓口10件の模擬検証・型チェック・ビルド成功。7001の修正後再試行は未確認。[保守記録](docs/step-publicity-desk-20261007.md)。

### STEP広報窓口・面談メモ：報告削除とホーム画面対応（2026-10-07、公開版8）

7001もログインできたことを利用者が確認。良い事や行事予定ボタンをオレンジ色と★印で強調。報告の本人／権限4・中央delete権限・校舎・版を照合する確認付き削除を追加。API v2で元の件名・本文を消去、窓口版8で題材・旧通知・既読を除外し、古い報告の再出現を防止。すでに外部に公開した記事や生成済みレポートの自動削除は行わない。

面談メモ専用のmanifest、青地のメモ・鉛筆PNGアイコン（192・512・maskable・Apple touch）、ホーム画面追加ボタンを追加。Service Workerは面談メモページのみ、静的アイコンだけをキャッシュ。バックエンド16件・実取り込み関数とSQLite3件・型チェック・ビルド・公開成功。本番の試験報告は追加・削除していない。スマートフォン実機のインストールは未確認。[保守記録](docs/step-publicity-desk-20261007.md)。

### STEP広報窓口：面談メモへ戻るボタン（2026-10-07、公開版9）

上部の氏名表示（加瀬俊介など）のすぐ左に「面談メモへ」を追加。既存の面談メモURLへ同じタブで移動。スマホでもボタン名を表示。型チェック・Workerビルド・公開版9成功を確認。


### STEP広報窓口・良い事や行事予定：写真・PDF添付（2026-10-07、公開版10）

「この内容をホームページ・SNSなどの発信に使ってよい」のチェック欄と一覧の結果表示を撤去。写真（JPEG・PNG・GIF・WebP・HEIC）／PDFを最大5点・各10MB添付可能。一覧から別タブで開き、編集時に追加・取り外しができる。広報窓口のお知らせ・送った話題にも添付リンクを表示。

非公開Storage step-publicity-report-filesとRLS有効のstep_publicity_report_filesを追加。報告API v3は共通講師・中央権限・報告本人／権限4を確認。窓口の閲覧経路も権限3以上またはAI更新認証を確認。短期署名URLを都度発行し、公開文書やD1に保存しない。再送の二重保存、他人の添付利用を防ぎ、報告削除時は該当ファイルも除去。既存の週次・媒体設定を維持。バックエンド／UI25件、取り込み4件、型チェック・ビルド・公開版10成功。[保守記録](docs/step-publicity-desk-20261007.md)。

### STEP広報窓口・面談メモ：AIへの制作依頼（2026-10-07、公開版11）

2026-10-07：公開版11。面談メモの「良い事や行事予定」をグラデーション・下側の影・押し込む動作付きボタンへ変更。報告一覧と窓口のお知らせ・履歴に「AIへ転送」、元の報告・添付表示、加瀬先生の制作リクエスト欄を追加。現在の権限3以上で保存し、報告の版番号を照合、再送の重複を防止。元の編集をAIの参照へ反映し、削除時は関連依頼・通知を除去。週次タスクへ転送依頼の優先確認と要望反映・結果保存を追加。転送／取り込み9件、認証10件、報告UI4件、型チェック・Workerビルド・公開成功を確認。

実際の教室報告の読み取りと最新版参照を所有者MCPで確認。外部媒体へは制作依頼だけで即時公開せず、既存の週次準備と媒体ごとの公開設定に従う。[保守記録](docs/step-publicity-desk-20261007.md)。

### 生徒情報検索：志望校・テスト成績・通知表の新規表示（2026-10-09 JST）

- 対象：[生徒情報検索](https://stepkobetsu-hub.github.io/seiseki-kanri/student_directory.html)。[本番コミット 30da064](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/30da06431b6c355fd99c7e143ea67039b2666ae1)。GitHub Pages build/deploy成功。
- 利用者指示：10月8日時点の台帳を基準に追加。参照版は [6cffbe9](https://github.com/stepkobetsu-hub/step-system-registry/blob/6cffbe9ca6ef6a75f6a9c51b10a6b33ea77ac838/SYSTEM_REGISTRY.md)。同版には成績管理のSupabase正本・管理者Runtimeと生徒情報検索の構成はあるが、検索画面内の3項目表示追加の記録は確認できなかったため、新規に実装。
- 実装：`student_directory.html` 内の `DirectoryAcademic`。撤去済みの `assets/js/directory-records-v2.js` を再接続せず、新しい読み取り専用表示を追加。
- 取得先：Supabase `wisedgcgwaebtkprdhth` の `seiseki-admin-runtime-v1`。既存職員セッションで選択生徒の `getWish` / `getStudentScores` / `getReports` を並列読取。Google Sheetミラーは成績の取得元に使わない。
- 表示：基本情報の下に志望校、テスト成績、通知表。志望校は未登録なら枠ごと非表示。9教科、5科・9科合計、テスト順位、年度・回／学期を新しい順で表示。各項目の再取得ボタンと通信エラーを表示。
- 取得制御：1項目15秒のタイムアウト、同一生徒・同一セッションの取得を共有（60秒）、選択切替・検索再開・ログアウト時は読取を中止。応答の生徒番号が一致しない場合は表示しない。
- 検証：新表示の9シナリオ試験、JavaScript構文検査、差分チェック成功。本番で実生徒2名のテスト・通知表、および志望校登録あり／なし、詳細画面再描画後の保持を確認。既存の `seiseki-runtime-contract.test.mjs` は6件成功。管理者端末セッション試験の文字列照合1件は元のadmin.htmlでも不一致（今回の変更対象外）。

### 生徒情報検索：成績管理と同じ横並び表・面談メモ（2026-10-10）

- 対象：`seiseki-kanri/student_directory.html`。[本番コミット d8894b1](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/d8894b179f8428dd4435529a117e526c1c5ed615)。GitHub Pages build/deploy成功。
- テスト成績10列（年度・回次、国社数理英、5科計・順位、9科計・順位）と通知表12列（年度・学期、9教科、5科計・9科計）を、成績管理のデータ一覧と同じ1つの横並び22列表へ変更。テストは年度・回次昇順、通知表は年度・学期降順。当該年度の中学学年も表示。通知表評定の色を成績管理に合わせ、スマホは横スクロール可能。
- その直下に選択生徒の面談・メモを追加。既存の `getMeetingMemos` を同じ職員セッション・生徒番号で読取。日付・相手・担当者・本文を新しい順で最新5件表示し、改行を保持。「この生徒にメモを追加」から生徒指定付きの面談メモアプリへ接続。6件以上は同アプリへの確認案内。メモ未登録時は枠ごと非表示。
- 既存の15秒タイムアウト、60秒読取共有、学生番号一致検証、切替・ログアウト時の中止を面談メモにも適用。テストと通知表は別々に取得・再取得でき、一方のエラーが他方を隠さない。
- 検証：JavaScript構文・差分検査、22列・列見出し・並び順・合計・メモの改行と配置・未登録非表示・取得共有・失敗再取得・ID不一致・切替中止の試験成功。本番で利用者添付画像と同じ生徒の横並び成績表と10月8日の面談メモを照合。

### 生徒情報検索：編集ポップアップ上部操作・パスワードL列（2026-10-10）

- 対象：`student_directory.html`。[変更コミット203f1c4](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/203f1c4e7867a3adbc2cf091b05a0c88e625a954)。
- 編集ポップアップ右上に「変更を確認」「キャンセル」を追加。下部操作と同じ確認・保存／閉じる処理を使用し、上部はスクロール中も固定。保存中は上下両方の確認ボタンを無効化。
- パスワード表示・編集を「パスワード（L列）」へ統一。L列の現在値を読み、`changes.L` で原本へ保存。AW列の成績パス表示・編集項目を削除。編集対象外の列を保存データから除外し、AW列はこの画面から変更しない。
- 既存GASの保存処理は送信列記号を実際の列番号に変換するため、サーバー側の追加変更は不要。実生徒のパスワードを試験目的で書き換えず、保存APIを模した試験でL列の変更前後、AW列除外、確認文の値非表示、上下ボタンの同時無効化・復帰を検証。JavaScript構文・差分検査成功。


## 生徒情報検索：志望校表示を成績管理システムに統一（2026-10-10）

- 対象: `seiseki-kanri/student_directory.html` の新規追加済み志望校カード。成績管理システム `admin.html` の `cmpWishCard` と添付画像を参照し、表示を揃えた。
- 公立1〜3、私立1〜3の順に学校名／学科を一行ずつ表示。公立区分は紫、私立区分はオレンジ。淡い紫〜クリームの背景、更新日、推薦・一般の青いバッジ、合否（合格は緑・その他は赤）、進学先の赤い枠を統一。
- 未登録の志望枠・合否「-」は表示せず、志望校がない場合はカード全体を非表示。再取得時は更新日をクリアし、前の値を残さない。
- データ取得・権限・生徒番号照合は既存の `getWish` 読み取り経路を維持。成績・通知表・面談メモ・マスタ編集・L列保存には変更なし。
- 反映コミット: `2250a69584f9f0cbca1451ee9f08f24cf10cb30d`。JavaScript構文と差分チェック、既存表示モック（22列・面談メモ・生徒切替・空欄・再取得）、runtime契約テスト6件が成功。
- 本番Pages公開成功。添付画像と同じ生徒で5枠、更新日2026-10-09、推薦／一般バッジ、背景と区分色を確認済み。


## 生徒情報検索：パスワード表示切替・データ一覧の入塾日（2026-10-10）

- 対象: `seiseki-kanri/student_directory.html`。生徒マスタ編集の「パスワード（L列）」の右に表示／非表示ボタンを追加。初期表示・ポップアップを再度開いたときは伏字。切替は入力の表示形式のみ変更し、値とL列保存先は維持。ボタンは保存を実行しない。
- 「📋 データ一覧」タイトルの右に、上部の生徒名横と同じ「入塾日: YYYY-MM-DD（通塾期間）」を小さな表示で追加。共通の `loadDirectoryAdmission` と `calcEnrollmentDuration`、既存の入塾日キャッシュ・共有リクエストを使用。生徒切替時の接続・生徒番号確認を維持。狭い画面ではタイトル部分を折り返す。
- コミット: `0b16294cba22dace2ebc8b05d4a2e218f49baf77`。JavaScript構文・差分チェック成功。既存編集モックで表示／非表示切替、値維持、L列保存・AW列除外を確認。成績・通知表・面談・切替の表示モックも成功。
- 本番Pages公開成功。生徒1257で上部とデータ一覧の「入塾日: 2025-07-15（1年2ヶ月通塾）」一致、表示ボタンでtext、非表示ボタンでpasswordに戻ることを確認。実データの変更・保存は実施していない。


## 生徒情報検索：成績管理リンク名称・志望校欄への追加（2026-10-10）

- 対象: `seiseki-kanri/student_directory.html`。ユーザー指定の文言「成績管理ステムへ」に既存の「この生徒の成績・志望校をみる」リンクを統一。
- 志望校カード右上の「再取得」の左側にも同じリンクを追加。選択中の生徒番号を `admin.html?studentId=...&v=20261009-selection-verified#compare` に渡し、別タブで開く。既存のプレビュー・下部リンクも生徒指定を維持。
- 志望校なしの場合は既存どおりカード全体を非表示。狭い画面では操作部分を折り返し、右寄せを維持。
- 反映コミット: `5b96e32b61910b21bab1dac1a2d8f3bcbb1c12cf`。構文・差分チェックと既存表示モック成功。本番Pages公開成功、実画面で名称、再取得の左側の配置、生徒1257指定URL、下部との2箇所表示を確認。


## 生徒情報検索：データ一覧・通塾時間割の操作リンク（2026-10-10）

- 対象: `seiseki-kanri/student_directory.html`。データ一覧の「テスト成績を再取得」の左に「📊 成績管理システムへ」を追加。既存の志望校・下部リンクも今回指定の「システム」表記に統一。選択生徒番号を成績管理の比較画面に渡し、別タブで開く。
- 下部の「時間割の変更はシートへ」を「時間割マスタへ」に変更。「通塾時間割」の見出し右端にも小さめの同じリンクを追加。双方とも既存の時間割マスタURL（`SHEET`）を保持し別タブで開く。
- データ一覧ヘッダーは狭い画面で折返し、操作群を右寄せ。通塾時間割は見出し・リンクを左右配置。
- コミット: `796ab0054ea8cf2a6bbb787ab6e5805d7aff0b72`。構文・差分チェック、既存の成績・通知表・面談表示モック成功。Pages本番公開成功。生徒1257でデータ一覧リンクの順序・生徒指定、通塾時間割の右端配置、時間割マスタ2箇所の同一リンクを確認。


## 生徒情報検索：保存時の権限4ログイン・端末保持（2026-10-10）

- ユーザー承認に基づき、閲覧用ログイン（権限2以上）とは別に、アプリ内の生徒マスタ保存に権限4のID・パスワードを要求。編集内容の確認後、初回保存時に専用ログインを開く。
- 対象: `student_directory.html` の `mirrorApi('saveStudentDirectory')`。ポップアップ編集と口座振替M/Nのチェック変更の両方に共通適用。変更内容はログイン待ちの間保持し、キャンセル時は保存せず、チェック変更は元に戻す。
- 権限4でログイン・共通権限検証・既存persist処理が成功したセッショントークンだけを `stepDirectoryEditorTokenV1` に保持。パスワードは保持しない。同じブラウザーの端末ではログアウトまで再利用。閲覧用セッションは置換しない。
- 上部に「編集用ログアウト」を認証後のみ表示。編集用だけの解除に対応。通常の「ログアウト」は両方を解除。認証・権限エラーの場合は編集用保持を解除し、次回保存時に再ログインを求める。保存待ち中の生徒切替は保存を中止。
- サーバー: `seiseki-admin-runtime-v1` の `requireActionPermission` で `saveStudentDirectory` に権限4を要求。共通権限判定後のサーバー認証結果を使い、権限2・3の保存を403/DIRECTORY_EDITOR_REQUIREDで拒否。通常閲覧・成績・通知表・面談等の権限は維持。
- コミット: サーバー `09964b6e1e9a28935392dc768a4afa7ecc81044a`、契約テスト `ba6d5ceed2e2516436757706cc5c1aa32c79383a`、画面 `623deba418122e814612c7c2590f04892c60def9`。
- Supabase関数version25（verify_jwt=falseは既存の独自セッション認証を維持）を本番反映し、取得した本番ソースが新規ガードを含むリポジトリと一致。共通権限bridge enabled=trueを読み取り確認。
- 検証: サーバー契約5件（権限2・3保存拒否、権限4通過、キャッシュと共通権限、ログイン失敗など）が成功。ローカルTypeScript依存がないためNodeの型除去で同じテストソースを実行。編集用ログインモックで初回表示・保持再利用・ログアウト・キャンセル・権限2拒否・降格拒否・パスワード消去を確認。既存成績表示・L列編集モックとruntime契約6件も成功。
- Pages本番公開成功。実ブラウザーで非パスワード項目の未保存ドラフトから専用ログイン表示とキャンセルを確認。実ID・パスワードの入力や実マスタへの書込みは行っていない。
- 範囲: このアプリのSupabase保存経路への制限。GAS直接APIのデプロイ・Googleシートの共有設定は本変更では変更していない。生徒マスタ・時間割マスタへのリンクは引き続きGoogle共有権限に従う。


## 生徒情報検索：変更確認の大型ダイアログ（2026-10-10）

- 対象: `student_directory.html`。ブラウザー標準の小さなconfirmを、幅最大1000px・画面幅96%・高さ最大92vhの専用確認画面に置換。生徒名・番号・変更項目数を上部に表示し、各項目の変更前／変更後を左右に比較。変更後は緑背景・太字で強調。
- 内容は文字を大きくし長文を折返す。項目多数の場合はスクロールし、上部見出しと下部の大きな操作ボタンを固定。「戻って修正」は入力を保ったまま編集画面へ戻り、「この内容で保存」は既存の権限4保存用ログインに進む。スマホは項目名の下で変更前後を2列表示。
- ポップアップ編集と口座振替M/Nのチェック変更に共通適用。パスワードL列は変更前後の値を表示しない。Esc・ログアウトは確認を中止し、生徒切替時には保存を中止。確認中の二重実行を抑止。
- コミット: `3a621638e56f100ea701dc3d5e81acccb3e29723`。構文・差分、L列保存モック、既存成績表示・編集用認証モック成功。Pages公開成功。
- 本番で生徒1257の学年変更ドラフト（中3→中2）を使い、大きな比較表示、戻って修正、確認後の権限4ログイン画面を確認。実保存は行わず全てキャンセルし、マスタは変更していない。


## 生徒情報検索：変更確認の項目高さを縮小（2026-10-10）

- 対象: `student_directory.html` の変更確認ダイアログ。各項目の上下余白と値の枠の余白を縮小し、「変更前／変更後」を値の横に表示。大きな値の文字サイズは維持し、長文の折返しも維持。見出しと操作ボタン周辺の余白も調整。スマホにも同様の縮小を適用。
- CSSのみの変更。確認・認証・保存の処理は変更していない。コミット: `ea63f4326b92e1ce8f7e0a2eb7a1f87053f0073e`。差分チェック成功、Pages run `37979323371` 公開成功。
- 本番ブラウザーで生徒1257の学年・口座振替提出・口座振替有効の3項目を未保存ドラフトで確認。1項目の高さ61px、ダイアログ全体約402pxで、3項目と操作ボタンがスクロールなしで表示された。実保存せずキャンセルし、マスタは変更していない。


## 生徒情報検索：変更前後の間に矢印（2026-10-10）

- `student_directory.html` の変更確認画面で、各項目の変更前と変更後の枠の間に太字の「→」を追加。PC・スマホとも左右の枠の中央に専用列で配置し、項目の高さと値の文字サイズを維持。装飾矢印は読み上げ対象から除外。
- コミット: `874ec9d0414806ed789ae5aa1c51e333ffece0b9`。保存・認証の処理は変更なし。差分チェック成功。


## 生徒情報検索：エントリーシート固有情報の追加表示（2026-10-10）

- 生徒情報検索 `student_directory.html` の下部、編集・マスタリンクの上にコンパクトな「入塾時情報」を追加。既存 `getEntrySheetData` をログインセッション付きで読み取り。通常の保存項目と `ocrMemo` の `AI_JSON:` 読取データの両方に対応。
- 部活動、ニックネーム、通塾方法、現在／過去の習い事・塾、ご家庭の要望、シートのメモ、家族情報を表示。既存画面と重複する氏名・連絡先・入塾日・成績・通知表・志望校・署名欄は再掲しない。家族情報は既存の本人・保護者氏名を省き、補足情報のない重複行と空列を省く。空欄は表示しない。
- PCは短項目を2列、長文は幅いっぱいに折返し。スマホは1列。60秒の同一生徒・セッション読取キャッシュ、20秒タイムアウト、再取得、番号照合、切替／ログアウト後の遅延応答の表示防止。閲覧専用で取込・編集・転記は行わない。
- コミット: `633fa1c7efe6609203fd90d87ca5db5e85ca69b2`、空家族列の省略 `c38a772d377005c499bad240bbe0e5fe8c7a9fdf`。構文・差分チェック、AI優先／通常データ／重複除外／空列／未登録の表示モック成功。
- 本番の1321で陸上部、自転車、現在の体操、過去のダンス・スイミング、メモと家族情報の表示を確認。メモは既存OCRの読み取り結果をそのまま表示（文字の訂正・原本の再読み取りは本変更の対象外）。実マスタデータへの書込みは行っていない。


## 生徒情報検索：エントリーシート未登録の強調表示（2026-10-10）

- 下部の入塾時情報で、保存済みエントリーシートの項目キーが存在しない場合（データなし／生徒マスタ情報のみ）に「エントリーシート未登録」を黄色背景・枠付き・太字で表示。
- シートの登録はあるが追加項目が空欄の場合は既存の空欄案内を維持し、未登録と誤判定しない。通信エラーも未登録扱いにしない。保存・認証・取込処理は変更なし。
- コミット: `ee6794f4f4a65cbebf7de61211ba21d6ddac89cb`。差分チェック、未登録／マスタのみ／登録済み空欄／通常・AIデータの表示モック成功。

## 生徒情報検索：家族情報5項目・エントリー成績の未登録分だけ補完（2026-10-10）

- 入塾時情報の家族表を「氏名・続柄・職業・勤務先／学校・学年」の5列で表示。保護者も氏名を表示し、未記入セルは「－」。1311の家族勤務先・学校・学年、1322の職業・学年を本番で確認。
- 新アクション `importMissingEntryGrades` は認証・中央権限確認後、指定生徒の保存済みエントリーシートをサーバーで取得して処理。クライアントから渡す任意の成績は受け付けない。
- テストは生徒＋年度＋回次、通知表は生徒＋年度＋学期で照合。Supabaseまたは旧GASに同じ期間の行があれば、空欄科目があっても行全体を保持。旧データ取得に失敗した場合は追加しない。
- 未登録期間だけSupabaseへINSERT。ユニーク制約と `resolution=ignore-duplicates` で同時保存時も上書きを防止。既存行のUPDATE／DELETEは行わず、旧GASの成績アップサートには流さない。原本シート・AI転記済みフラグは変更しない。
- 年度は明示値または紙の学年と現在学年から特定できる場合に限る。回次・学期を配列順から補わない。値や期間が不明・不正・重複した行は警告し追加を見送る。
- 成績管理画面・エントリー取込画面で保存後に未登録分を補完。生徒情報検索で表示した際も補完し、追加された成績を即時再取得。取込時に管理ログインがなければ原本保存を維持して検索画面での補完を案内。エントリー取込の別作業による「次の生徒」追加も保持。
- 本番確認：1321はテスト1件（国72・社56・数62・理55・英59、5科304）追加、既存通知表は保持。1322はテスト1件・通知表1件追加。1311は家族4名の5列表示を確認、成績データなし。
- 処理前（2026-10-10 06:51:29.61344 UTC）から存在した全テスト・通知表行のJSONハッシュを処理後に照合して完全一致。既存成績の上書きなしを確認。
- 回帰検証：年度・回次・評定検証、既存Supabase／GAS行の保護、同時INSERT競合、旧GAS読取失敗時の無書込を自動確認。フロント3ファイル構文確認、ランタイム契約テスト6件成功。
- 実装コミット：helper `4733c65d1e2c029dfdf136f56cc9eb7ac9f330ea`、runtime `51d7ec65413f7fcb238834b551b5523256b19a7e`、検索画面 `4199ffaa714fb8cd2c6f486b756e181a0503ce68`、管理画面 `9bac3dad0d8271710aabdac5bf1483b91de6d408`、エントリー取込 `9998a65f9f50229c32a1f8238e57c7a47de7af16`、回帰テスト `1df95a1893215ab5aefb263a0f91aafdb51f70db`。
- Edge Function `seiseki-admin-runtime-v1` v26を配備しソース一致を確認。GitHub Pages run `38032643120` 成功、本番検索画面で動作確認済み。権限・RLS・スキーマ変更なし。

## 生徒情報検索：メモ0件の追加入口・入塾時情報の編集（2026-10-10）

- 面談メモ0件の場合もテスト・通知表の直下に面談・メモ枠を表示。「面談メモはまだ登録されていません」と緑色の大きな「この生徒にメモを追加」リンクを表示し、選択中の生徒番号で面談メモアプリを別タブで開く。取得エラーは0件と扱わずエラー表示を維持。
- 入塾時情報に「入塾時情報を編集」を追加。部活動、ニックネーム、通塾方法、現在／過去の習い事・塾、ご家庭の要望、シートのメモと家族の氏名・続柄・職業・勤務先／学校・学年を編集。家族行の追加・削除とキャンセルに対応。
- 保存は既存の端末保持型・権限4の編集用ログインを再利用。中央権限とサーバー側でも権限4を確認し、権限1〜3では保存不可。生徒切替／ログアウト時の接続確認、二重送信防止、エラー時の入力保持を維持。
- 修正内容は既存Supabaseプロジェクト `wisedgcgwaebtkprdhth` の `public.student_entry_info_edits`（生徒UUID主キー、原本のsource_version、修正JSON、revision、更新時刻）へ保存。原本Google Sheet・画像・成績・通知表・生徒マスタをこの保存処理では変更しない。台帳の成績管理DBと同じ基盤であり別プロジェクトは作らない。
- サーバーがGASの原本と修正を合成する `getEntrySheetData` を追加し、生徒情報検索と成績管理画面の両方で利用。AIの成績・保護者情報・署名・原本URLを保持し、入塾情報と家族・メモだけを合成。エントリー原本を再取込して内容／更新時刻が変わった場合は古い修正を適用せず新原本を優先。
- 保存前に原本バージョンとrevisionを比較。初回INSERTは競合無視、既存行はrevision条件付きPATCHで同時編集の古い内容による上書きを防止。取得できない場合は保存せず、成績補完経路は既存のまま。
- テーブルはRLS有効、PUBLIC／anon／authenticatedの権限なし、service_roleのSELECT／INSERT／UPDATEだけ許可。security advisorの「RLS有効・ポリシーなし」はサーバー専用テーブルとして意図した拒否設定。ブラウザにサービスキーを置かない。
- マイグレーション：`supabase/migrations/20261010082900_entry_info_edits.sql`。機能実装：`entry-info-edit.ts`、runtime `index.ts`／`permission-bridge.ts`、`student_directory.html`、`admin.html`。回帰：`tests/entry-info-edit.test.cjs`。
- テスト：入力制限、成績・通知表・保護者・原本画像保持、原本変更／revision競合拒否、初回INSERT競合拒否、権限1〜3拒否／4許可を自動確認。既存の成績補完回帰とruntime契約6件、フロント構文検査も成功。DB内ロールバック試験で古いrevisionの更新0件を確認し、試験データを永続化しない。
- 本番：Edge Function v27配備、5ファイルのソース一致確認。検索画面コミット `9cc7e4a9a86efb4c27a0b5ca0f2ec0187914a4a5`、管理画面 `f0c122c0eede16da75196299895b60d72e200551`、runtime `0c4cea39dce7b46986c93e466f04d14f40327857`。Pages run `38038357935` 成功。回帰強化 `2065fd1721e6294bb62639b3121093fd00acaef3`。
- 舘くん1311でメモ0件の追加ボタン、登録家族4行入り編集画面、保存用権限4ログインの表示を確認。ログインをキャンセルして元の入力を保持することも確認。実生徒の情報を書き換える保存試験は行わず、保存処理は自動試験・DB内ロールバック試験で検証。

## 生徒情報検索：面談メモを隠す／表示する（2026-10-10）

- 面談メモが1件以上の場合、再取得ボタンのすぐ横に「面談メモを隠す」を表示。押すと日時・相手・担当・内容と追加件数案内を含むメモ本文領域を非表示にし、ボタンを「面談メモを表示する」へ切替。復帰すると同じメモ内容を再表示。
- 同じページ内では再取得中・取得後、別生徒への切替後も非表示の選択を維持する。ページ再読込時は初期の表示状態へ戻る。保存済みメモの削除・編集、権限変更は行わない。
- メモ0件では切替ボタンを表示せず、先に追加した「この生徒にメモを追加」と未登録案内を維持。狭い画面では操作ボタンを折り返す。
- 実装：`seiseki-kanri/student_directory.html`。コミット `16bfdb493917fdf5af30b46c41e702db4641ca42`、Pages run `38045031650` 成功。
- 本番1154で非表示、非表示のまま再取得、復帰（メモ1件）、再度非表示を確認。1321のメモ0件では切替ボタンなし・追加ボタンありを確認。JavaScript構文と既存の入塾時情報表示回帰成功。

## 生徒情報検索：新規1332・1333の検索反映修正（2026-10-10）

- 原因：マスタ定期同期の `putDirectoryDetails` が詳細テーブルだけを更新し、生徒検索・成績管理の一覧に使う `students` の氏名・学年・在籍情報を更新していなかった。1332・1333の詳細は最新だが一覧は古い別の氏名・在籍状態のまま。加えて検索画面で原本一覧取得後に遅いDB一覧が返ると、最新候補を古い候補で置き換える読込競合があった。
- マスタの検証済みスナップショット受信・手動同期・マスタ保存の共通処理で、`students` のstudent_code・氏名・かな・校舎・学年・学校・在籍状態・source_updated_atも更新。50件ずつ部分列アップサートし、既存UUID・入塾日・成績／通知表／志望校などを変更しない。スナップショットの検証に失敗した場合は一覧にも書かない。
- 生徒情報検索に `masterIndexRequest` を追加し、同じ読込の原本一覧が成功した後に返ったDB一覧を採用しない。端末キャッシュと高速DB表示は維持し、原本失敗時はDBの候補を利用。
- 1332・1333は既に取得済みの原本詳細から検索用公開項目を補正。在籍true、正しい氏名・かな・小4／小2を確認。マスタやパスワード・成績を直接書き換える処理ではない。
- 回帰：`student-directory-index-sync.test.cjs`。遅れて返る古いDB一覧が最新原本を置き換えないこと、検証済み詳細から検索メタデータを更新すること、UUID・入塾日・パスワードを更新列に含めないこと、不正な詳細では無書込を確認。JS構文、既存成績補完・入塾情報編集回帰、runtime契約6件成功。
- runtimeコミット `7dabd161585a04881224911e72deb555a2d894f8`、回帰テスト `abe14ba786c1ec140751eb4f91ae122e401eb1dc`、画面 `5a4f7e22644c4669e67e1de28e38a18263349b60`。Edge Function v28、5ファイルのソース完全一致確認。Pages run `38047132397` 成功。
- 本番最新版の読込競合対策の配信を確認し、生徒番号1332／1333で各1件、同じ姓の氏名検索で2件を確認。個人の住所・連絡先・パスワードなどは台帳に記載しない。

## 生徒情報検索：面談メモ切替ボタンの色（2026-10-10）

- 「面談メモを隠す」を白文字・太字の濃いオレンジ、非表示時の「面談メモを表示する」を青に変更。ホバー色とキーボードフォーカスの輪郭も追加。再取得横の位置・非表示動作は維持。
- 実装：`student_directory.html`、コミット `1d076bb8d731c540e65ae9caf8eed2076bec949a`。Pages run `38047568283` 成功。本番で計算済みの色と非表示／復帰切替を確認。

## 成績管理：生徒検索リンク先のログイン停止修正（2026-10-10）

- 生徒情報検索の「成績管理システムへ」から進めない原因は、`admin.html` 冒頭に出力切詰め警告、JavaScriptの在籍検索〜Supabase行変換部分に切詰め文字列が混入していたこと。構文エラーにより端末選択・保存済みスタッフセッション復帰・生徒指定の初期表示が実行されなかった。
- 混入警告を除去し、欠けた関数区間だけを構文検証済みの内容で補修。その他の画面・入塾時情報・認証方式は維持。各成績リンクの版を `20261010-admin-login-fixed` へ更新。
- adminコミット `d846c0ffa68c3337321c903fb4acaa5e2dcab97d`、検索リンク `a084f04f5dd91d48b4e60bc0b6655cd57b2b5cb5`。全インラインスクリプトのNode構文検証成功、切詰めマーカーなし。Pages run `38047950921` 成功。
- 本番で検索画面の最下部リンク先を確認。リンク先で保存済みスタッフログインの復帰、指定生徒の選択、成績×通知表画面の表示を確認。生徒データの書込・認証権限の変更は行わない。

- 追加確認で初回のバックグラウンド再照合がキャッシュを消した後、成績表は残るが生徒名・入塾日が未選択表示に変わる競合を発見。成績×通知表の `reloadData` で選択を再準備し、一覧も取得し直してから同じ生徒の表示を維持。コミット `6a9de9d30c2fbc6857bcc23b38cb87fd48d7a796`。全インライン構文検証、VMでキャッシュクリア→同じ生徒の選択→一覧取得→個人成績取得の回帰確認成功。

- 最終Pages run `38048124087` 成功。修正版の本番で保存済みログインと指定生徒の氏名を表示して開始することを再確認。

## 生徒情報検索：再訪時に面談メモを表示へ戻す（2026-10-11）

- 「面談メモを隠す」で非表示にしたまま離れ、再びページを開いたときは表示状態へ戻す。通常の新規読込に加え、ブラウザ履歴のページ復元（bfcache）でも `pageshow` で非表示フラグと本文hiddenを解除し、ボタン文言・aria-expandedを表示状態へ揃える。
- 同じページを利用中の再取得・生徒切替では従来どおり非表示選択を維持し、単なるタブ切替では解除しない。メモ0件の切替ボタン非表示は維持。
- 実装：`student_directory.html`、コミット `e88fe740e045fac7a179256af102ace249bd7e85`。Pages run `38122807236` 成功。インラインJS構文確認、VMでpersisted pageshow後のフラグ・本文・ボタン・ariaの復帰を確認。本番HTMLに復帰処理が配信されていることを確認。ブラウザは未ログイン状態のため実生徒メモでの履歴往復は行っていない。


## 2026-10-11 請求画面の分離・確認操作の修正

- 請求システムの日常利用・料金特別調整のリンクを `https://step-billing.mintcocoajasmine.chatgpt.site`（調整画面は `?page=adjustments`）へ訂正。高速版は現在、所有者限定で公開。公開範囲は拡張していない。
- 画面は静的Site、閲覧モデルは非公開Supabase。請求計算・保存・CSV等の出力は既存Apps Scriptを維持。既存GASのURLは保守・従来画面として残す。
- ④エラーチェックが③と同じ請求作成を呼んでいた不具合を修正し、作成済みエラーの表示へ変更。③完了時にエラー一覧・請求確認データを受け取り、④・⑤の連続操作で再取得しない。
- 従来GAS画面と高速版を同じ動作にする。料金・対象・計算式を変更しない。閲覧権限のない利用者には確認データを返さない。
- 検証：確認ボタンからの再作成なし、作成1回・結果読み取り各1回、権限拒否、キャッシュ・世代管理の自動検証。実ログインでの所要秒数は未測定。

## 生徒情報検索：時間割マスタ入力アプリへの2か所リンク（2026-10-11）

- 通塾時間割の見出し右側と最下部の「時間割マスタへ」を「時間割マスタアプリへ」に変更。Googleシートgid829117795へのリンクから、台帳とスタッフ用アプリに記録されている時間割マスタ入力Webアプリへ変更。いずれも別タブ・noopenerを維持。
- 共通定数 `TIMETABLE_APP` のURL：`https://script.google.com/macros/s/AKfycbyB2DdfN6Xdz0mq0vDs37sqNxtbTz5Mh085zdDB5HvVFIfOK1JjfbVCC6oQZ9j0NCeA/exec`。対応Apps Scriptは生徒名簿 `16AP-Q7ySiFZJe5NC4uFbD5ymZjXOjQwS6XfUYnkldE95vDvRHrYLdr45`。生徒マスタ本体のリンク・保存認証・Google共有権限は変更しない。
- 実装 `student_directory.html`、コミット `2f4d1d8a18f662d0bd0ef5e3b5dcc91e0b1f13d0`、Pages run `38130841111` 成功。JS構文検証、2か所の文言と共通URLを確認。本番配信ソースの両リンクを確認し、移動先の時間割マスタ入力画面・生徒一覧・更新／シート表示ボタンが正常に表示されることを確認。生徒検索側は未ログインのため実生徒の2ボタン押下は行っていない。

## 生徒情報検索→時間割マスタ入力：選択生徒の自動検索（2026-10-11）

- 生徒検索の通塾時間割ヘッダー・最下部の2リンクとも、選択生徒の番号を `?studentId=` で時間割入力Webアプリへ渡す。
- Apps Script `16AP-Q7ySiFZJe5NC4uFbD5ymZjXOjQwS6XfUYnkldE95vDvRHrYLdr45` の現行 `時間割入力Web4.html` の初回bootstrap完了後、`google.script.url.getLocation` で番号を取得。1〜10桁数字だけ採用し、一覧のコードと一致を確認。検索欄へ番号を入れ、一覧を絞り、当該生徒を選択して `loadStudent` で編集内容を表示。指定なしは従来動作、不在はエラー案内。自動保存・権限変更は行わない。
- 時間割入力の既存デプロイ `AKfycbyB2DdfN6Xdz0mq0vDs37sqNxtbTz5Mh085zdDB5HvVFIfOK1JjfbVCC6oQZ9j0NCeA` をバージョン47（2026-10-11 19:22 JST）へ更新。既存公開URL・アクセス中のユーザー実行・Googleアカウント制限を維持。他のデプロイは更新しない。
- 検索画面コミット `a4829ce277df7658199e85f0a3040006e3eaec90`、Pages run `38131721905` 成功。GAS HTMLの構文と正常・不正・不在番号の選択分岐をVM確認。本番リンクの両 `studentId` を確認し、1332指定URLで検索欄1332／候補1件／選択1332／当該生徒名・学年・時間割編集内容・入力可能を確認。保存操作は行わない。


### 2026-10-11 時間割マスタアプリ：6曜日横一列・科目色分け・検索欄上部
- 対象：生徒名簿 GAS `16AP-Q7ySiFZJe5NC4uFbD5ymZjXOjQwS6XfUYnkldE95vDvRHrYLdr45` の `時間割入力Web4.html`。既存時間割アプリの同じデプロイ ID をバージョン48（19:35 JST）へ更新。
- 検索入力と生徒選択を左サイドバーから上部へ移動。生徒選択は件数付き選択肢を備えるコンパクトなプルダウンに変更。
- 月〜土を6列の一列で表示。狭い画面でも曜日を折り返さず、時間割部分を横スクロール可能にする。
- 科目入力済みの欄の背景・左枠・選択欄を色分けし、選択変更にも即時追従。英語青、数学/算数紫、国語赤、理科緑、社会橙、その他水色。空欄は無色。
- studentId による自動検索・選択は維持。保存処理・対象列・アクセス設定を変更せず、検証では保存を実行していない。
- 検証：全インラインJavaScript構文確認。公開版1330で6曜日の同一Y座標、英語/数学の背景色、上部検索・選択と自動読み込みを確認。英語→空欄→英語で色の解除・復帰を確認。


### 2026-10-11 時間割マスタアプリ：検索を左へ戻す・プロ時間帯表記
- 利用者の再指定により、`時間割入力Web4.html` の検索入力と生徒一覧を左側250pxのサイドバーへ戻した。生徒一覧は縦方向のリストに戻し、保存操作の位置もサイドバー幅に合わせた。
- 月〜土6曜日の横一列・入力済み科目の色分け・studentId自動検索選択を維持。
- 表示上の `17:35-18:25` を `17:35-18:25（プロ）` に変更。保存データやシート見出しは変更せず、その他の時間帯は既存表記を維持。
- 同じ時間割アプリのデプロイIDをバージョン49（2026-10-11 19:41 JST）へ更新。アクセス権設定・バックエンド保存処理は変更なし。
- 検証：JavaScript構文確認、公開版1330の自動選択、左側サイドバー幅250px、6曜日同一Y座標、月〜金のプロ表記と科目色を確認。生徒データ保存は実行していない。


### 2026-10-11 時間割マスタアプリ：プロ行と通常授業3枠の間隔
- `時間割入力Web4.html` の各曜日の最後の枠（プロ枠）の上に14pxの余白と区切り線を設け、通常授業3枠と視覚的に分離。土曜の最終枠も同じ位置で区切り、6列の並びを維持。
- 変更はCSS1ルールのみ。科目色分け・左側検索・自動生徒選択・保存処理は維持。シートや生徒データは書き換えていない。
- 同一デプロイIDをバージョン50（2026-10-11 20:04 JST）へ更新。
- 公開版で読み込み完了後の表示と全6曜日の3枠目/最終枠間14pxを確認。


### 2026-10-11 プロ枠分離の訂正（v51）
- v50の同一囲み内余白では通常3枠目が大きく見えるとの利用者指摘を受け訂正。
- `時間割入力Web4.html` の描画を変更し、曜日見出し＋通常3枠を `.day-main` の囲みに収め、最後のプロ枠を兄弟要素 `.program-slot` の独立した囲みにした。二つの囲みの外側に14pxの隙間を配置。旧最後行の余白ルールは除去。
- 公開版v51（2026-10-11 20:08 JST）で全6列の通常3行が各67pxで等しいこと、通常授業囲みとプロ囲み間14px、別々の角丸枠が実際に見えることを確認。インラインJS構文確認済み。生徒保存は実行せず。

## 成績管理・生徒情報検索：生徒名簿の操作と印刷（2026-10-12）

- 生徒名簿：[管理画面の生徒一覧](https://stepkobetsu-hub.github.io/seiseki-kanri/admin.html#students)。
- 検索画面：[生徒情報検索](https://stepkobetsu-hub.github.io/seiseki-kanri/student_directory.html)。検索欄と「最新情報を取得」の行の右端に、リストの線画アイコン付き「生徒名簿」ボタンを追加。同じタブで上記の生徒一覧へ移動。
- 印刷・同期：高さ48px・最小幅116pxの同じ大きさに統一。印刷は濃い青のグラデーション、同期は淡い青。いずれも線画アイコン付き。在籍生／退塾生の選択の右へ配置。
- 表示名称：左メニューと画面見出しは「生徒一覧・印刷」。追加コミット [431b54a](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/431b54aa15f2623c0d86ba07248e6b257edc43b1)、Pages run 38258884832。
- 全校舎：学年・個別の2行にまたがる左側へ配置。全学校は個別学年「高3」の右側。
- 初期状態：学年ボタンは全て未選択で、表示は「未選択（全員）」。未選択は学年の絞り込みなしとして扱い、そのまま印刷すると全学年が対象。「高校生」は高1～高3だけを選択して印刷する。小学生・中学生・個別学年も同様。クリアすると未選択へ戻る。
- ほかの条件：校舎、在籍生／退塾生、学校、氏名等の検索、並び順を引き続き反映。初期の在籍区分は在籍生で、退塾予定者を含む。未選択だから退塾済みまで自動的に含める仕様ではない。
- 印刷表記：退塾予定者の氏名は「氏名（※）」とし、表の下の欄外に「（※）は退塾予定者です。」を掲載。実際の退塾済みは従来の「（退塾）」表記を維持。画面の退塾予定バッジは維持。
- 正本：`stepkobetsu-hub/seiseki-kanri` の `main`、`admin.html` と `student_directory.html`。今回の変更は画面と印刷のみ。

| 反映 | 本番コミット | Pages run |
|---|---|---|
| 操作ボタン配置と生徒名簿リンク | [fa9b4cc](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/fa9b4cc255e56ed809bf983642e10ded3ac79653) | 38255010135 |
| ボタンデザイン・退塾予定者の印刷表記 | [942b522](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/942b522e4ce6215ecb92cc440a4b75da01e7081f) | 38256642600 |
| 学年未選択からの絞り込み | [0e87f85](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/0e87f854594711949098c2ca40fabf897df95c99) | 38257120539 |
| 校舎選択を2行の左側へ移動（最終版） | [ea9ec04](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/ea9ec04fcc3f394bb72cc1c0d8535c8715990b3c) | 38257994063 |

- 確認：各Pages build／deploy成功と、公開HTMLの変更内容一致。インラインJavaScript構文、印刷生成時の在籍・退塾予定・退塾済みの表記、氏名のHTMLエスケープ、欄外注記の配置を確認。学年未選択→全学年、高校生→高校だけ、クリア→全学年、個別学年の分岐も確認。最終レイアウト変更では既存JavaScriptが変わっていないことを照合。
- 今回の検証では、生徒データの書き換え・本番同期実行・実プリンターへの印刷は行っていない。


## 2026-10-13 時間割アプリ新規作成

- 本番URL: https://stepkobetsu-hub.github.io/seiseki-kanri/timetable.html 。スタッフ用アプリに「時間割」カードを追加。権限1～4、ログアウトまで共通セッション保持、最後に選択した教室を記憶。
- 2～5週間の未作成の日だけを追加生成。既存日の振替・欠席・担当変更・メッセージは上書きしない。生徒マスタ時間割は既存の高速DB同期を利用し、講師配置は別の曜日別基本配置。添付から93件を取り込み、一致しない授業は担当未定として明示。
- 日付・時間・担当・班・科目・欠席等を編集。通常2名、プロ10名、特訓・土曜特訓・監督の区分を設置。時間の重複を検知し、振替の両日を原子的に保存。版競合があれば上書きを拒否。
- 日々の案内はA4横、日付・曜日・日本時間の出力時刻・改訂番号を大きく表示。講師ポータルQR、生徒向け・講師向けメッセージ。印刷時は授業なしの時間帯を省略する。
- 特訓部屋の実送信履歴を3分ごとに連携（画面を閉じても動作）。予約は配信後に登録。未作成日への先行イベント保存、履歴ID＋生徒IDで重複防止。氏名が一意に照合できない場合は自動推測しない。配信フロントの送信成功後にも確認を開始。
- Backend: learning-progress Supabase / step-timetable-runtime-v1、RLS・一般クライアントアクセス禁止、サーバー共通セッション検証。source: seiseki-kanri の timetable.* / supabase/step_timetable*.sql / supabase/functions/step-timetable-runtime-v1。詳細: https://github.com/stepkobetsu-hub/seiseki-kanri/blob/main/docs/timetable.md
- Commit: https://github.com/stepkobetsu-hub/seiseki-kanri/commit/2f09438607874c36a1a624eac9e7e74a672b6fea 。配信連携: https://github.com/stepkobetsu-hub/step-message-center/commit/7ff2982b022a1473b0900dd4adc87daeebee29df
- 確認: ドメインテスト5件、両校現マスタ1週間の生成・講師割当検証、SQL生成上書き防止・版競合・特訓先行登録・重複防止、未認証401、権限1の読込200、実送信特訓1件の取込と再実行0件。初回Pages build/deploy成功、公開HTML200。実ブラウザーの画面と実プリンターの印刷は未確認。


## 経理ログイン管理：Apps Script編集先（2026-10-27追記）

- 台帳カード名：仕訳・経理：URL管理（旧称：経理ログイン管理）
- Apps Script編集URL：https://script.google.com/u/0/home/projects/1icAh38Pk7hdINs3CucB6uwyEy_uFighmfcqOOhkvvQZbh0ohkdAuTxSt/edit
- Apps ScriptプロジェクトID：`1icAh38Pk7hdINs3CucB6uwyEy_uFighmfcqOOhkvvQZbh0ohkdAuTxSt`
- 利用URL： https://script.google.com/macros/s/AKfycbzPMsfBR4XkOqqQJrt-JCc-ALjI7Pha2XEq80DVtyd3-OCBRwdMbuDUq_vmL57yMhql7A/exec
- ソース保管先：`accounting-login-app/Code.gs`、`accounting-login-app/Index.html`。本番を変更する前に編集プロジェクトの現行ソースとの一致を確認する。
- 編集URLの根拠：2026-10-27に利用者が提示。台帳の「修正する」に編集リンクを追加。
- 2026-10-27、同じデプロイID・利用URLを維持したままApps Script v46へ更新。実行履歴では初期データ取得に約6.3～11.6秒かかっており、中央権限確認経路と管理者シート照合の重複が主なボトルネックだった。
- ログインと初期データ取得を1回の呼出しへ統合し、中央権限確認と管理者レコード照合の重複を除去。成功した権限確認は60秒、パスワードを含まない初期データは120秒だけキャッシュし、同時アクセス時の重複取得を抑制した。
- 保存・並べ替え・パスワード消去・削除では初期データキャッシュを即時無効化。ログアウト時はセッションと権限キャッシュを無効化する。パスワードはキャッシュせず、中央権限確認、トークン形式検証、セッション存在確認、権限コード検証を維持する。
- デプロイ後、利用者がログインの高速化を確認。WebアプリのURLとアクセス設定は変更していない。
- 2026-10-27、Apps Script v49へ更新。Google Sheetは管理・正本・バックアップとして残し、日常表示用44件をSupabase `accounting_app_snapshot` の単一スナップショットへ移行。通常再表示はブラウザからEdge Function `accounting-data-runtime-v1` へ認証済みセッションで直接一括取得する。
- 追加・変更・削除・並べ替えはGoogle Sheetを先に保存してからSupabaseへ同期する。Supabase同期に失敗してもSheet保存を失敗扱いにせず、要再同期フラグを残し、次のApps Script取得時にSheetから全件再同期する。
- アプリ内パスワード本体、ログインパスワード、認証セッションの保存先は従来どおりApps Script側。Supabaseへ保存するのは表示項目だけで、パスワード有無は認証確認応答から動的に付与する。DBはRLSを有効化し、anon／authenticatedを明示拒否、service_roleはSELECT／INSERT／UPDATEだけ許可する。
- v47でログイン済み画面44件の表示とEdge Function読込1.382秒（直前2.802秒）を確認。v49で直接取得画面の構文・起動、未認証401、44件・機密キーなし、RLS拒否ポリシーを確認。WebアプリURLとデプロイIDは変更していない。
- 2026-10-27時点の現行本番はApps Script v49。GitHubの `accounting-login-app/Code.gs` と `Index.html` は現行Apps Scriptとの差分確認後に同期する。

### 面談メモ：写真・PDF添付を公開（2026-11-03）

- 面談アプリと管理画面「面談」の本文下に添付欄を追加。写真・PDFを最大5点・各10MBまで登録し、生徒情報検索と各面談一覧で本文下にアイコンとファイル名を並べる変更を公開済み。
- サーバー側はSupabase `seiseki-admin-runtime-v1` v32として反映済み。`meeting_memos.attachments`、非公開 `meeting_memo_files`、非公開Storage bucket `step-meeting-files` を追加。既存講師セッション・共通面談権限・校舎・生徒とメモの対応を確認する。
- ファイルの実形式・サイズ・SHA-256を検証。閲覧URLは5分有効。保存前・取り外し後・メモ削除後のファイルは閲覧APIから取得不可。既存画面が本文だけ保存する際は添付を保持する。
- 保存・再試行・再取得・旧編集の添付保持・取り外し・別生徒/別メモ拒否・認証・画面編集の追加テスト4件、Deno型検査、3画面のインラインJavaScript構文検査成功。
- 2026-11-03、本人から本番公開と台帳更新の承認を受領。画面変更をmainへ反映（commit `ab8b961316215afcff641d4123e1e33340bf7acb`、[PR #51](https://github.com/stepkobetsu-hub/seiseki-kanri/pull/51)）。
- 取り外しはメモとの関連解除。ファイル自体の即時物理削除は行わない。メール送信の既存動作を維持しファイルそのものはメール添付しない。

### 面談添付画像の回転・拡大ビューア（2026-11-03）

- 添付画像をブラウザーへ直接表示する方式から、同じ画面のダイアログ表示へ変更。左右90度回転、拡大縮小、100％、画面に合わせる、拡大後のドラッグ移動、ホイール・２本指拡大を追加。
- 原本は変更しない。PDFはダイアログ内の標準PDFツールバーで操作。非対応画像は「元のファイルを開く」へ案内。
- `assets/js/meeting-files.js`、`assets/css/meeting-files.css`、3画面の参照バージョンを更新（commit `dfcf0b4be28e8329f4bfffd7d564b24cfaee179c`）。認証・校舎権限・短期署名URLを維持。
- 保存・関連確認の既存4テストに加え、画像フィット・回転時の寸法・拡大縮小・ドラッグ・閉じる操作を追加し、合計5テスト成功。


## 2026-11-18 過去問スキャナー・保管DBの年度表示（4月自動更新）

- 対象：Android専用「過去問スキャナー」APK、iPhone・Android共通の[Web版](https://stepkobetsu-hub.github.io/seiseki-kanri/past-exam-web/)、[過去問保管DB](https://stepkobetsu-hub.github.io/seiseki-kanri/past_exam_db.html)。
- 変更内容：年度の誤選択を防ぐため、2026年11月時点の直近3年を **2026（今年度）／2025（昨年度）／2024（おととし）** と表示。括弧内を赤字にする。DBの選択中（濃紺）タブは視認性を保つため明るい赤を使用。Webの標準selectでは選択肢内の部分色分けができないため、選択中の相対年度を独立した赤い補足としても表示。
- 年度の基準：毎年 **4月1日** で自動切り替え。2027年4月1日以降は **2027（今年度）／2026（昨年度）／2025（おととし）**。年度ラベルは表示のみ。保存する年度値、DBキー、生成PDF名は従来どおり4桁の数字を維持。
- GitHub修正：DB [a5ec0b8](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/a5ec0b8548fcc3da06a19c91657453a5c5b32252)、Android [45cfb05e](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/45cfb05e6acf60948e918284132f20bbb2990e9b)、Web [10c2da5e](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/10c2da5e9a8e380775014d1790ee792865af6196)、[ddc66e66](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/ddc66e660e7bf12e42e2b67f9736000f750b1824)、[69618139](https://github.com/stepkobetsu-hub/seiseki-kanri/commit/696181399b45f3b3221dffbc699e086b2b17e5b6)。
- 確認状況：GitHub mainのソース修正・コード再確認済み。Web公開実画面での表示、Android固定署名APKのビルド・最新配布への反映と端末での上書き・実機表示は未確認。**APKが新しく配布され利用端末で更新されるまでは、Android専用アプリには反映されない可能性がある**。既存のAPK配布・署名・QR導線は変更しない。


## メガポン／メガポンTV：Androidキャストアプリの開発・配布記録（2026-11-28）

既存のメガポン（保存用Web版・ブラウザ拡張）のカードへ、Android用「メガポンTV」の案内を統合。保存用のリンクは維持し、テレビ再生用APKと使い方を追加した。

| 項目 | 内容 |
| --- | --- |
| アプリ名 | メガポンTV（MEGAの動画をテレビで見る） |
| 最新版 | v0.4.1／versionCode 5／2026-11-28／専用アイコン入り |
| パッケージ | jp.megapon.cast |
| APK | [Megapon-TV-v0.4.1.apk](https://chatgpt.com/library?file_id=libfile_fde3_f-0ed792be57dc81918b117518a65a2f15_dfba575dab948191af48fcf49ad0757a&account_id=personal) |
| インストール・操作案内 | [メガポンTV案内](https://stepkobetsu-hub.github.io/step-system-registry/megapon-tv-install.html) |
| 接続先 | https://megapon-web-7d4k.onrender.com |
| ソース | https://github.com/stepkobetsu-hub/megapon （非公開） |
| Render | https://dashboard.render.com/web/srv-dc55kps9v7es7399c120 （My Workspace） |
| 利用端末 | Android：Xiaomi 15T Pro。テレビ側：Google TV Streamer |
| 保存元 | メガポンの履歴に依存せず、MEGA内の対象動画を参照。PCやMEGA公式アプリなどから保存した動画も対象 |
| キャスト | Google Cast。スマホと受信機を同じWi-Fiへ接続。Fire TVは未対応 |
| 再生操作 | 動画選択、フォルダー選択、検索、再生・一時停止・30秒早送り／戻し。次の選択時に前の動画を停止して準備・再生へ進む処理を実装 |
| プレビュー | サムネイル・再生時間を順次取得。MEGA属性がなければサーバー内の部分取得で補い、取得できない項目は未取得表示 |
| ログイン | 認証後はID・パスワード欄を非表示。期限付きセッションをAndroid Keystoreで暗号化保持。パスワードは保存しない |
| ログアウト | 大きなボタンを廃止。右上の小さな「⋮」メニュー内へ移動し、実行確認を追加 |
| 再生履歴 | 実際の再生中を確認した動画を新しい順に表示。画像・時間・再生日時付き。同じ動画は重複させず先頭へ移動。端末内最大100件。v0.4.0以降から記録 |
| アイコン | 紺背景、白いテレビ、赤い再生マーク、水色のキャスト記号。Androidの丸型などのホーム画面表示に対応 |
| 更新方法 | 同一署名の上書き更新を確認。v0.3.0以降の保存済みログイン、v0.4.0以降の再生履歴を保持。アンインストールすると端末内履歴等は消えるがMEGAの動画は消えない |
| 仕様上の制約 | 初版対象はMP4・M4V・WebM。コーデック等で再生できない場合あり。再生用コピーを準備するため開始に待ち時間があり、MEGA転送量と一時ディスクを消費。サーバー休止・再起動や一時URLの期限で再生が止まる場合あり |
| 確認状況 | Python21件、Android単体テスト10件、APKビルド・lint成功。生成APKのアイコン収録・同一署名での更新互換性を確認。ユーザー画面でv0.3.0の動画94件・サムネイル・時間表示を確認。再生開始と切替の改善はテレビ実機での確認継続。完了確認と混同しない |
| APKサイズ | 6,964,401 bytes |
| SHA-256 | 81dd26599b5af17298cc854baeb7724e965bd7c545c0463e94520612157afdd1 |

### 変更履歴

- v0.1.0：AndroidのMEGA動画一覧、Google TV Streamerへのキャスト、基本再生操作。
- v0.2.0：手動削除なしの切替・連打抑止・接続待ち後の自動継続を実装。端末側の旧版利用の可能性が残り、改善確認を継続。
- v0.3.0：版番号の表示、ログイン欄の非表示と保持、サムネイル・日本語の再生時間、停止応答待ち、版と段階だけの診断記録を追加。
- v0.4.0：ログアウトを右上メニュー内へ移動し確認を追加。最近再生した動画の履歴ページ、再生日時・重複排除・端末内保存を追加。
- v0.4.1：専用アイコンを含む更新用APKを生成し配布。元画像をアプリに組み込み、上書き更新用署名を確認。

ログイン情報・MEGAのパスワード・セッショントークンは台帳に記録しない。保存用メガポンの既存Web版・拡張機能1.3.0の案内は変更しない。


## 2026-11-30 メガポン：拡張1.3.2と本体のサイト設定導線・Render復旧

- ブラウザ拡張の転送画面：「メガポンを開く」を「動画に戻る」に変更。元タブが残っていれば表示し、閉じた場合は保存元のHTTPS動画ページを開く。「MEGAを開く」で既存保存先 https://mega.nz/fm/KpBG1Z7T を開く。
- 本体 https://megapon-web-7d4k.onrender.com/ に「保存ボタンを表示するサイトの設定」を追加。拡張1.3.2の導入後、Brave Nightlyで本体を再読み込みして使用。設定画面の「動画ページのURL」→「このサイトに表示する」で登録。
- 配布ZIP：https://chatgpt.com/library?file_id=libfile_fde3_f-4a83c45706ac8191af021c789070c14a_dfba575dab948191af48fcf49ad0757a&account_id=personal 。同じChatGPTアカウントで取得。1.3.1からの変更を含む。スマホに読み込み済みの拡張は自動更新されない。
- 本体側実装commit：8431cfa70d7cc70f46b9c6631517c5b38c450fe0。
- RenderでGitHubソースの認証切断によりclone失敗（失敗deploy dep-dc6j8ji9lscs738i5lb0）。所有者がSettings→Build→Sourceから同じリポジトリmegapon・main・Dockerを選び直してDeploy。
- 復旧後deploy dep-dc6jbde7bikc73el58g0 がlive。本番HTMLを直接取得し設定ボタンのID・日本語ラベルを確認。
- 検証：JavaScript構文、元タブ復帰・閉じた場合のフォールバック・HTTPS以外拒否の模擬確認、設定起動メッセージの正規origin許可・他originと子フレーム拒否を確認。スマホ実機で設定画面への遷移は未確認。
- 権限の追加要求はせず、既存のメガポン本体origin内でのみ連携。パスワード・トークンは台帳に記載しない。
- TV版APK v0.4.1は別配布のまま。ループ再生は未実装で継続課題。

## STEP KKT（かかって）

- ID: `step-kkt`
- 分類: 生徒・指導管理／本番（2026-12-20）
- 統合トップ: https://step-kanji.mintcocoajasmine.chatgpt.site/
- 教材: 漢字・計算・英単語（小学生・中学生向け）
- 生徒用入口: https://stepkobetsu-hub.github.io/step-hub/
- スタッフ用入口: https://stepkobetsu-hub.github.io/seiseki-kanri/
- 入口は一般公開し、学習記録・先生用画面はSTEPの認証で保護する。認証情報は台帳に記載しない。
- 管理・公開基盤: ChatGPT Sites。システム台帳（Google Sheet）のIDと統合トップURLを正本として、同一アプリを重複登録しない。
