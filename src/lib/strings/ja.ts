// Japonské texty (ja) pro Base.astro, JoinPage.astro a PartaInvitePage.astro.
// Názvy obrazovek a tlačítek podle aplikace (pawprint-mobile src/locales/ja.ts, smecka/ja.ts, pesdoma/ja.ts).
// `switchHref` doplňuje Base.astro. Zástupky [as] [gp] [code] [first] [path] [open] nahrazují komponenty.

export const base = {
  howItWorks: 'しくみ', about: 'このアプリについて', blog: 'ブログ',
  privacy: 'プライバシーポリシー', terms: '利用規約', support: 'サポート', contact: 'お問い合わせ',
  switchLabel: 'EN',
  howHref: '/ja/#how-it-works', aboutHref: '/ja/about/', blogHref: null, homeHref: '/ja/',
  privacyHref: '/ja/privacy/', termsHref: '/ja/terms/', supportHref: '/ja/support/', joinHref: '/ja/join/',
  ogLocale: 'ja_JP',
  announcePre: '📱 Trypupが', announcePost: 'で使えるようになりました！フォローはこちら：', announceBoth: 'iPhoneとAndroid',
  announceNew: '新機能：もう犬を飼っている人のための「うちの犬」モード。', announceLink: 'できることを見る',
  cookieText: 'Trypupをよりよくするため、Cookieを使ってアクセス状況を計測しています（Google Analytics）。計測は、同意いただいた場合にだけ行います。同意はフッターの「Cookie」リンクからいつでも変更できます。',
  cookieAccept: '同意する', cookieReject: '拒否する', cookieSettings: 'Cookie',
  cookieTextShort: '同意いただいた場合にだけ、Google AnalyticsのCookieでアクセス状況を計測します。',
};

// path = nav.profile → nav.friends → friends.join, first = onboarding.intro.haveCode (src/locales/ja.ts).
export const join = {
  title: 'trypup 🐾 招待',
  description: 'Trypupで、一緒に犬のお世話をしましょう。',
  h1: '🐾 「一緒にお世話」への招待',
  meta: 'Trypupで一緒に犬のお世話をしようと誘われています。',
  codeLabel: '招待コード', copy: '📋 コードをコピー', copied: '✓ コピーしました',
  openApp: 'Trypupアプリで開く',
  noApp: 'アプリをまだお持ちでない場合は、[as]App Store[/as]または[gp]Google Play[/gp]からダウンロードしてください。そのあとこのページに戻るか、アプリでコード[code]を入力してください。Trypupは初めてですか？最初の画面で「[first]」をタップしてください。もうアプリに犬がいますか？[path]の順に進んでください。「うちの犬」モードをお使いの場合は、先に「設定」の「Trypupの使い方」で「お試し犬」に切り替えてください。',
  fallback: 'Trypupがまだインストールされていないようです。上のコードをコピーし、[as]App Store[/as]または[gp]Google Play[/gp]からアプリをダウンロードして、最初の画面で「[first]」をタップしてください。',
  noCode: 'このリンクには有効なコードがありません。新しい招待をもらってください。',
  path: 'プロフィール → 一緒にお世話 → 参加',
  first: '一緒にお世話のコードがあります',
  inAppIos: 'アプリが開きませんでしたか？LINEやMessenger内のブラウザなど、一部のブラウザはアプリの起動をブロックします。画面上部の ⋯ または ↗ をタップし、「Safariで開く」か「ブラウザで開く」を選んでから、「[open]」をタップしてください。Trypupを直接開いて、コードを入力することもできます。',
  inAppAndroid: 'アプリが開きませんでしたか？LINEやMessenger内のブラウザなど、一部のブラウザはアプリの起動をブロックします。画面上部の ⋮ をタップし、「Chromeで開く」か「ブラウザで開く」を選んでから、「[open]」をタップしてください。Trypupを直接開いて、コードを入力することもできます。',
};

// manual: smecka.tab („仲間“) a smecka.pack.join („コードで参加“) v src/locales/smecka/ja.ts.
export const crew = {
  title: '犬の散歩仲間への招待 – Trypup',
  description: 'Trypupの仲間グループに参加しましょう。犬の散歩を共有し、みんなで週の目標を目指します。',
  h1: '犬の散歩仲間への招待',
  meta: 'Trypupの仲間グループに招待されました。メンバーは犬の散歩を共有し、肉球で応援し合いながら、みんなで週の目標を目指します。',
  codeLabel: 'グループコード',
  openApp: 'Trypupアプリで開く',
  noApp: 'アプリをまだお持ちでない場合は、[as]App Store[/as]または[gp]Google Play[/gp]からダウンロードして、設定を済ませてください。そのあとこのページに戻り、もう一度「[open]」をタップしてください。',
  fallback: 'Trypupがまだインストールされていないようです。[as]App Store[/as]または[gp]Google Play[/gp]からダウンロードして、設定を済ませてください。そのあとこのページに戻り、もう一度「[open]」をタップしてください。',
  manual: 'または、アプリの「仲間」タブを開いてログインし、「コードで参加」をタップしてグループコードを入力してください。',
  desktop: '仲間機能は、スマホ用のTrypupアプリで使えます。[as]App Store[/as]または[gp]Google Play[/gp]からアプリをダウンロードして設定を済ませ、スマホで招待を開いてください。',
  goHint: 'アプリが開きませんでしたか？まだお持ちでない場合は、[as]App Store[/as]からダウンロードして設定を済ませ、招待のリンクをもう一度タップしてください。',
  noCode: 'このリンクには有効なグループコードがありません。新しいリンクをもらってください。',
  age: '仲間機能は16歳以上が対象です。Trypupのアカウントが必要です。',
  inAppIos: 'アプリが開きませんでしたか？LINEやMessenger内のブラウザなど、一部のブラウザはアプリの起動をブロックします。画面上部の ⋯ または ↗ をタップし、「Safariで開く」か「ブラウザで開く」を選んでから、「[open]」をタップしてください。',
  inAppAndroid: 'アプリが開きませんでしたか？LINEやMessenger内のブラウザなど、一部のブラウザはアプリの起動をブロックします。画面上部の ⋮ をタップし、「Chromeで開く」か「ブラウザで開く」を選んでから、「[open]」をタップしてください。',
};
