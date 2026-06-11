"use client";
import { useState, useEffect, useRef } from "react";

// ============================================================
// TYPES
// ============================================================
type Screen = "diverge" | "validate" | "result";
type Technique =
  | "scamper"
  | "reversal"
  | "scope"
  | "analogy"
  | "association"
  | "constraint";

interface Card {
  id: number;
  front: string;
  back: string;
  emoji?: string;
}

interface ValidationStep {
  id: number;
  label: string;
  description: string;
  prompt: (idea: string) => string;
}

// ============================================================
// CARD DATA
// ============================================================
const SCAMPER_CARDS: Card[] = [
  {
    id: 1,
    emoji: "🔀",
    front: "S — Substitute\n代替する",
    back: "何かを別のもので置き換えるとしたら？\n材料・人・プロセス・場所を入れ替えてみよう。",
  },
  {
    id: 2,
    emoji: "🔗",
    front: "C — Combine\n組み合わせる",
    back: "別の何かと合体させるとしたら？\n機能・目的・アイデアを融合させてみよう。",
  },
  {
    id: 3,
    emoji: "🔧",
    front: "A — Adapt\n適応させる",
    back: "他のどんなアイデアから着想できる？\n過去の成功パターンを今のコンテキストに移植しよう。",
  },
  {
    id: 4,
    emoji: "🔭",
    front: "M — Modify / Magnify\n変形・拡大する",
    back: "もっと大きく、強く、高く、速くしたら？\n何かを誇張・変形してみよう。",
  },
  {
    id: 5,
    emoji: "🎯",
    front: "P — Put to other uses\n別用途に使う",
    back: "全く別の場面で使うとしたら？\n元の目的を外して転用してみよう。",
  },
  {
    id: 6,
    emoji: "✂️",
    front: "E — Eliminate\n削除する",
    back: "何を取り除いたら面白くなる？\n要素を引き算して本質を浮かびあがらせよう。",
  },
  {
    id: 7,
    emoji: "↔️",
    front: "R — Reverse / Rearrange\n逆転・並び替え",
    back: "順番を逆にしたら？上下・前後を入れ替えたら？\n構造そのものを反転させてみよう。",
  },
];

const REVERSAL_CARDS: Card[] = [
  { id: 1, emoji: "🙃", front: "「絶対に必要」を疑う", back: "そのアイデアで「当たり前」とされている前提を1つ選んで、それがなかったら何が変わる？" },
  { id: 2, emoji: "🚫", front: "ユーザーを排除する", back: "そのサービス・製品からユーザーを完全に取り除いたら？誰のためでもなかったら？" },
  { id: 3, emoji: "💸", front: "無料を有料に、有料を無料に", back: "収益モデルを真逆にしたら何が起きる？逆転した世界のビジネスモデルは？" },
  { id: 4, emoji: "🌙", front: "昼夜を逆転させる", back: "そのアイデアが夜しか機能しない世界では？時間の前提を逆にしてみよう。" },
  { id: 5, emoji: "🤝", front: "供給者と受益者を入れ替える", back: "サービスを提供する側と受け取る側が入れ替わったら何が生まれる？" },
  { id: 6, emoji: "📉", front: "失敗を目的にする", back: "わざと失敗するように設計したら？失敗から逆算して成功を再定義しよう。" },
  { id: 7, emoji: "🏗️", front: "インフラを取り除く", back: "そのアイデアを支える基盤インフラが消えたら、代わりに何で成立させる？" },
  { id: 8, emoji: "🔇", front: "コミュニケーションをなくす", back: "ユーザーとの接点を全部削除したら？沈黙のサービスはどんな形？" },
  { id: 9, emoji: "⏳", front: "時間を逆行させる", back: "プロセスを後ろから始めたら？結果から入力に向かって設計するとどうなる？" },
  { id: 10, emoji: "🌍", front: "グローバルをローカルに", back: "全世界向けを半径500m限定に絞ったら何が変わる？スケールの前提を逆にしよう。" },
  { id: 11, emoji: "🧩", front: "強みを弱みに変える", back: "そのアイデアの最大の強みが逆に足かせになる状況は？弱みから強みを再発見しよう。" },
  { id: 12, emoji: "🎭", front: "専門家を素人に", back: "専門的なサービスを完全な素人が提供したら？逆に素人が専門家を教えたら？" },
  { id: 13, emoji: "📦", front: "デジタルをアナログに", back: "デジタルで完結しているものを全部アナログ化したらどうなる？" },
  { id: 14, emoji: "🔁", front: "一度きりを無限ループに", back: "使い捨ての体験を無限に繰り返す構造にしたら？サイクルの前提を壊そう。" },
  { id: 15, emoji: "🎲", front: "確実性をランダムに", back: "予測可能な部分をランダム性で置き換えたら何が面白くなる？" },
];

const SCOPE_CARDS: Card[] = [
  { id: 1, emoji: "🔍", front: "1機能に絞る", back: "そのアイデアの機能を全部捨てて、たった1つだけ残すとしたら何を残す？" },
  { id: 2, emoji: "🌐", front: "10倍スケールで考える", back: "ユーザー数・市場規模・使用頻度が10倍になった世界では、何が根本的に変わる？" },
  { id: 3, emoji: "👤", front: "ペルソナを1人に固定する", back: "世界中の特定の1人だけのために作り直すとしたら？その人は誰で何を必要とする？" },
  { id: 4, emoji: "⏱️", front: "使用時間を1分に制限する", back: "1分以内に完結するサービスとして再設計したら？時間制約が生む本質は何？" },
  { id: 5, emoji: "🌱", front: "最初の1ステップだけ作る", back: "ユーザーが最初に踏む1ステップだけに全リソースを集中したら何が変わる？" },
  { id: 6, emoji: "🗺️", front: "地域を1つの街に絞る", back: "全国・全世界展開を捨てて、1つの街だけで完璧に機能するデザインにしたら？" },
  { id: 7, emoji: "📅", front: "期間を1週間に限定する", back: "永続サービスを1週間限定に変えたら？期限が生む緊張感や熱量はどう変わる？" },
  { id: 8, emoji: "💰", front: "予算を1/100にする", back: "現在の想定予算を100分の1にしたら何が残る？極限のリソース制約が生む発明は？" },
  { id: 9, emoji: "🔧", front: "チームを1人にする", back: "1人だけで実現できるバージョンとは？規模を人に絞ったとき本質は何か？" },
  { id: 10, emoji: "📱", front: "1画面だけで完結させる", back: "アプリ・サービスを1つの画面・1枚の紙だけで完結させるとしたらどんなデザイン？" },
  { id: 11, emoji: "🎯", front: "KPIを1つに絞る", back: "成功指標を1つだけ選ぶとしたら何？その指標だけに最適化した世界はどんな形？" },
  { id: 12, emoji: "🔬", front: "ミクロに分解する", back: "そのアイデアの最小単位は何？それを顕微鏡レベルで見ると何が見えてくる？" },
  { id: 13, emoji: "🌌", front: "マクロに拡張する", back: "都市・国・地球・宇宙スケールに拡張したらどんな問題が解ける・生まれる？" },
  { id: 14, emoji: "🎪", front: "コアバリューだけに戻る", back: "機能・UI・ビジネスモデルを全部剥ぎ取ったとき、残るコアバリューは何？" },
  { id: 15, emoji: "🧪", front: "MVP以前のMVPを作る", back: "MVPよりさらに小さい「仮説を検証できる最小単位」を定義するとしたら何？" },
];

const ANALOGY_CARDS: Card[] = [
  { id: 1, emoji: "🍣", front: "寿司職人の流儀を借りる", back: "20年かけて技を磨く職人の哲学をそのアイデアに適用したら？修行・暗黙知・のれん分けをどう使う？" },
  { id: 2, emoji: "🌿", front: "菌糸ネットワークから学ぶ", back: "森の地下で木々を繋ぐ菌糸の仕組みをそのアイデアに応用したら？分散・共生・栄養循環の視点で。" },
  { id: 3, emoji: "🎮", front: "ゲームデザインの法則を使う", back: "フィードバックループ・レベルデザイン・報酬設計をそのアイデアに組み込んだら何が変わる？" },
  { id: 4, emoji: "🧬", front: "進化生物学の戦略を借りる", back: "突然変異・自然選択・適応放散のメカニズムをプロダクト設計に取り込んだら？" },
  { id: 5, emoji: "🎭", front: "演劇の舞台設計から学ぶ", back: "舞台・照明・脚本・観客の緊張感をそのアイデアのUX設計に置き換えたら？" },
  { id: 6, emoji: "🏙️", front: "都市計画の原則を適用する", back: "ゾーニング・動線・公共空間・インフラのコンセプトをプロダクトに転用したら？" },
  { id: 7, emoji: "🌊", front: "波の物理学を使う", back: "振幅・周波数・共鳴・干渉というフレームでそのアイデアのダイナミクスを設計したら？" },
  { id: 8, emoji: "🍳", front: "料理のレシピ哲学から借りる", back: "仕込み・火加減・盛り付け・食べ頃というプロセス観をプロダクト開発に適用したら？" },
  { id: 9, emoji: "🧲", front: "磁力の引力・斥力で考える", back: "引き寄せる力と反発する力のバランスで、そのアイデアのユーザー動力学を設計したら？" },
  { id: 10, emoji: "🦠", front: "ウイルスの伝播戦略を使う", back: "ホスト依存・変異・感染力という観点でそのアイデアのバイラリティを設計したら？" },
  { id: 11, emoji: "🎼", front: "オーケストラの指揮から学ぶ", back: "異なる楽器を同期させる指揮者の技をプロジェクト・チーム設計に応用したら？" },
  { id: 12, emoji: "🏛️", front: "建築の構造原理を借りる", back: "基礎・柱・梁・外壁というアーキテクチャ概念でプロダクトを再設計したら？" },
  { id: 13, emoji: "🌋", front: "地殻変動のダイナミクスを使う", back: "プレート移動・断層・噴火という圧力蓄積と解放のモデルでイノベーションを捉えたら？" },
  { id: 14, emoji: "🕸️", front: "クモの巣の設計思想を使う", back: "最小の材料で最大の強度を生むクモの巣の幾何学をプロダクト設計に転用したら？" },
  { id: 15, emoji: "🚂", front: "鉄道ネットワークから学ぶ", back: "路線・乗り換え・定時運行・需要予測というフレームでそのアイデアの流通を設計したら？" },
];

const ASSOCIATION_CARDS: Card[] = [
  { id: 1, emoji: "☁️", front: "雲", back: "「雲」から連想できるアイデアとの接点を探そう。形が変わる・軽い・水を運ぶ・見上げる..." },
  { id: 2, emoji: "🔑", front: "鍵", back: "「鍵」から連想を広げよう。開ける・閉じる・信頼・秘密・アクセス権..." },
  { id: 3, emoji: "🌀", front: "渦", back: "「渦」の性質をアイデアに接続しよう。引き込む・中心・回転・エネルギー収束..." },
  { id: 4, emoji: "🪞", front: "鏡", back: "「鏡」から発想しよう。反射・対称・自己認識・歪み・虚像..." },
  { id: 5, emoji: "🌉", front: "橋", back: "「橋」で連想を繋げよう。渡す・距離を縮める・中間点・支える..." },
  { id: 6, emoji: "🧵", front: "糸", back: "「糸」から広げよう。繋ぐ・細い・絡まる・織る・解ける・縫い合わせる..." },
  { id: 7, emoji: "🌡️", front: "温度", back: "「温度」を使おう。熱くなる・冷める・伝わる・測る・変化のきっかけ..." },
  { id: 8, emoji: "🗝️", front: "扉", back: "「扉」から考えよう。入口・出口・境界・閾値・向こう側..." },
  { id: 9, emoji: "⚓", front: "錨", back: "「錨」で発想しよう。固定する・重み・安定・深さ・解き放つ..." },
  { id: 10, emoji: "🌱", front: "種", back: "「種」から連想しよう。小さく始まる・眠り続ける・条件が揃うと芽吹く・遺伝..." },
  { id: 11, emoji: "🎪", front: "サーカス", back: "「サーカス」で考えよう。驚き・危険と安全・訓練・見世物・一座..." },
  { id: 12, emoji: "🔋", front: "電池", back: "「電池」で発想しよう。充電・放電・容量・残量・エネルギー供給..." },
  { id: 13, emoji: "🗺️", front: "地図", back: "「地図」から広げよう。現在地・目的地・道なき道・縮尺・凡例..." },
  { id: 14, emoji: "🧊", front: "氷", back: "「氷」を使おう。固める・溶かす・透明・蓄冷・形を変える境界..." },
  { id: 15, emoji: "🕰️", front: "時計", back: "「時計」で考えよう。刻む・周期・遅れと進み・巻き戻し・時間を可視化..." },
  { id: 16, emoji: "🌺", front: "花", back: "「花」から連想しよう。咲く・散る・香り・受粉・季節・一瞬の美..." },
  { id: 17, emoji: "🔭", front: "望遠鏡", back: "「望遠鏡」で広げよう。遠くを見る・焦点を合わせる・視野が狭まる・距離..." },
  { id: 18, emoji: "🎻", front: "弦", back: "「弦」から発想しよう。張り・共鳴・弾く・緩む・音を生む振動..." },
  { id: 19, emoji: "🌊", front: "波", back: "「波」を使おう。繰り返す・寄せては引く・伝播・干渉・大きさが変わる..." },
  { id: 20, emoji: "🧩", front: "パズルのピース", back: "「ピース」で考えよう。はまる・欠ける・全体像・ユニーク形状・完成..." },
  { id: 21, emoji: "🪐", front: "軌道", back: "「軌道」から広げよう。周回・引力・逸脱・楕円・一定のリズム..." },
  { id: 22, emoji: "🎯", front: "的", back: "「的」で発想しよう。狙う・ずれる・中心・外縁・スコア..." },
  { id: 23, emoji: "🦋", front: "変態", back: "「変態（メタモルフォーシス）」を使おう。形を変える・臨界点・蛹の時間・飛翔..." },
  { id: 24, emoji: "🏔️", front: "頂上", back: "「頂上」から考えよう。登る・見渡す・孤独・達成・下山の始まり..." },
  { id: 25, emoji: "🎲", front: "サイコロ", back: "「サイコロ」で広げよう。偶然・確率・全面が均等・転がる・選択..." },
  { id: 26, emoji: "💧", front: "水滴", back: "「水滴」から連想しよう。集まる・流れる・蒸発・浸透・形が変わる..." },
  { id: 27, emoji: "🧲", front: "磁石", back: "「磁石」を使おう。引き寄せる・反発・見えない力・両極・極性..." },
  { id: 28, emoji: "🌿", front: "根っこ", back: "「根っこ」で発想しよう。見えない・支える・栄養を吸う・広がる・絡まる..." },
  { id: 29, emoji: "🎠", front: "回転木馬", back: "「回転木馬」から考えよう。繰り返す旅・見かけの動き・乗り降り・音楽..." },
  { id: 30, emoji: "🗿", front: "石", back: "「石」で広げよう。重い・不動・研磨・投げる・積み重ねる・時間..." },
  { id: 31, emoji: "🌙", front: "月", back: "「月」から連想しよう。満ち欠け・引力・夜・反射・見え方が変わる周期..." },
  { id: 32, emoji: "🔬", front: "顕微鏡", back: "「顕微鏡」を使おう。ミクロを見る・普段見えないものが見える・スケールを変える..." },
  { id: 33, emoji: "🎋", front: "竹", back: "「竹」で発想しよう。しなやかに曲がる・中空・急成長・束ねると強い..." },
];

const CONSTRAINT_CARDS: Card[] = [
  { id: 1, emoji: "⏰", front: "24時間以内にリリース", back: "今日中に使えるバージョンを作るとしたら何を作る？完璧より完成を選ぶとしたら？" },
  { id: 2, emoji: "🔇", front: "言葉を使わない", back: "テキスト・音声・言語を一切使わずに、そのアイデアを伝える・機能させるとしたら？" },
  { id: 3, emoji: "💴", front: "予算1万円で実現する", back: "1万円以内で最初のバージョンを作るとしたら何ができる？お金ゼロで価値を生む方法は？" },
  { id: 4, emoji: "🤝", front: "1人のユーザーしかいない", back: "世界にユーザーが1人しかいない状態で成立するサービスとしたら何を作る？" },
  { id: 5, emoji: "⚡", front: "5秒で理解させる", back: "ユーザーが5秒以内に「これは自分に必要だ」と感じるには何が必要？" },
  { id: 6, emoji: "📵", front: "スマホなしで使える", back: "デジタルデバイスを持っていない人が使えるバージョンを設計したら？" },
  { id: 7, emoji: "🌐", front: "ネットなしで動く", back: "完全オフライン・インターネット不要で価値を届けるとしたらどんな設計？" },
  { id: 8, emoji: "🔕", front: "通知・広告を一切使わない", back: "プッシュ通知も広告もリテンション施策も禁止の中でユーザーに戻ってきてもらうには？" },
  { id: 9, emoji: "🤐", front: "マーケティングゼロ", back: "広告・PRなしで100人のファンを作るとしたら？プロダクト自体が口コミを生む設計とは？" },
  { id: 10, emoji: "🌱", front: "サーバーを持たない", back: "バックエンド・クラウド・データベースを持たずに動くサービスとしたら何が作れる？" },
  { id: 11, emoji: "🎯", front: "機能は1つだけ", back: "たった1つの機能しか持てないとしたら何を選ぶ？最小機能で最大価値を生む設計は？" },
  { id: 12, emoji: "👁️", front: "画面を見せない", back: "視覚的UIを持たずにそのアイデアを届けるとしたら？音・触覚・空間で体験を作るとしたら？" },
  { id: 13, emoji: "🔒", front: "データを保存しない", back: "ユーザーデータを1バイトも保存しない設計でそのサービスを作るとしたら？" },
  { id: 14, emoji: "⏳", front: "使われるのは年1回だけ", back: "年に1回だけ使われる体験として設計したら？希少性・儀式性をどう活かす？" },
  { id: 15, emoji: "🧑‍🤝‍🧑", front: "1人で使えない", back: "必ず2人以上が関わらないと成立しない設計にしたら？依存・共同が生む価値とは？" },
];

// ============================================================
// VALIDATION STEPS
// ============================================================
const VALIDATION_STEPS: ValidationStep[] = [
  {
    id: 1,
    label: "🔥 熱量チェック",
    description: "このアイデアへの自分の熱量を問い直す",
    prompt: (idea) => `あなたはスタートアップコーチです。以下のアイデアについて、創業者の熱量・動機・持続可能性の観点から深く問いかけてください。

アイデア：${idea}

以下の観点で5〜7個の鋭い質問を生成してください：
- なぜこのアイデアに取り組むのか（Why You？）
- 10年後も続けられるか
- 失敗しても後悔しないか
- このアイデアにしか解けない理由はあるか

質問は日本語で、それぞれ2〜3行の補足説明付きで出力してください。`,
  },
  {
    id: 2,
    label: "👥 顧客仮説",
    description: "誰がなぜ使うかを鮮明にする",
    prompt: (idea) => `あなたはUXリサーチャーです。以下のアイデアについて、顧客仮説を深掘りしてください。

アイデア：${idea}

以下の観点で分析してください：
1. 最もアーリーアダプターになりそうなペルソナを3つ描く（名前・職業・状況・ペイン）
2. 各ペルソナが「これを使いたい」と思う瞬間（ジョブToBeDone）
3. 既存の代替手段と比べて何が決定的に違うか
4. 最初にインタビューすべき人を見つけるための方法

日本語で、具体的かつ鮮明に出力してください。`,
  },
  {
    id: 3,
    label: "💥 最悪シナリオ",
    description: "リスクと致命傷を先読みする",
    prompt: (idea) => `あなたは経験豊富なベンチャーキャピタリストです。以下のアイデアについて、投資家目線でリスクを洗い出してください。

アイデア：${idea}

以下の観点でシビアに分析してください：
1. このアイデアが絶対に失敗する3つのシナリオ
2. 市場・技術・規制・競合の観点での致命的リスク
3. 「これができなければ意味がない」クリティカルアサンプション
4. 最初の6ヶ月で死ぬとしたら何が原因か
5. 逆に、これらリスクを乗り越えた先にある大きなチャンス

日本語で、辛口かつ建設的に出力してください。`,
  },
  {
    id: 4,
    label: "🧪 最速検証",
    description: "明日から動けるMVP設計",
    prompt: (idea) => `あなたはリーンスタートアップの専門家です。以下のアイデアについて、最速で検証できる方法を設計してください。

アイデア：${idea}

以下を具体的に設計してください：
1. このアイデアの核心的仮説（検証すべきこと）を1文で
2. 最小コスト・最短時間で仮説を検証するMVP or プロトタイプ案（3つ）
3. 各MVPの具体的な実装ステップ（今日・今週・来月）
4. 「検証成功」の判断基準（どんな数字・反応があれば前進するか）
5. 最初の10人のユーザーを獲得する具体的な方法

日本語で、明日から動ける粒度で出力してください。`,
  },
  {
    id: 5,
    label: "💰 マネタイズ",
    description: "お金の流れを設計する",
    prompt: (idea) => `あなたはビジネスモデルの専門家です。以下のアイデアについて、収益化の可能性を探ってください。

アイデア：${idea}

以下を分析してください：
1. 考えられるマネタイズモデルを5つ（サブスク・従量課金・フリーミアム・B2B・広告など）
2. 各モデルの強み・弱み・向いているフェーズ
3. 最初の売上を立てるまでのシナリオ（誰に・何を・いくらで）
4. 単価を10倍にできる価値提案の可能性
5. 長期的に最も強いビジネスモデルはどれか、その理由

日本語で、現実的かつ野心的に出力してください。`,
  },
  {
    id: 6,
    label: "🌊 競合分析",
    description: "市場と競合の地形図を描く",
    prompt: (idea) => `あなたは市場調査のエキスパートです。以下のアイデアについて、競合・市場分析を行ってください。

アイデア：${idea}

以下を分析してください：
1. 直接競合・間接競合・代替手段を洗い出す
2. 既存プレイヤーが解決できていない「空白地帯」はどこか
3. このアイデアが持つべき「独自の参入障壁」（真似されにくい強み）
4. 市場のタイミング：なぜ今このアイデアが成立するのか
5. 5年後にこのスペースで強者になるための差別化ポイント

日本語で、戦略的思考で出力してください。`,
  },
];

// ============================================================
// TECHNIQUE CONFIG
// ============================================================
const TECHNIQUES: {
  id: Technique;
  label: string;
  emoji: string;
  description: string;
  cards: Card[];
}[] = [
  { id: "scamper", label: "SCAMPER", emoji: "🔀", description: "7つの変換レンズでアイデアを改造する", cards: SCAMPER_CARDS },
  { id: "reversal", label: "前提逆転", emoji: "🙃", description: "「当たり前」を裏返してブレイクスルーを探す", cards: REVERSAL_CARDS },
  { id: "scope", label: "スコープ解体", emoji: "🔭", description: "スケールを極端に変えて本質を掴む", cards: SCOPE_CARDS },
  { id: "analogy", label: "異分野アナロジー", emoji: "🌿", description: "全く別の分野の知恵を転用する", cards: ANALOGY_CARDS },
  { id: "association", label: "強制連想", emoji: "🎲", description: "ランダムな言葉から思わぬ接続を作る", cards: ASSOCIATION_CARDS },
  { id: "constraint", label: "極限制約", emoji: "⚡", description: "極端な制約が生む創造の爆発を使う", cards: CONSTRAINT_CARDS },
];

// ============================================================
// HELPERS
// ============================================================
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ============================================================
// PROGRESS HEADER
// ============================================================
function ProgressHeader({ screen, onBack }: { screen: Screen; onBack?: () => void }) {
  const steps: { id: Screen; label: string }[] = [
    { id: "diverge", label: "発散" },
    { id: "validate", label: "検証" },
    { id: "result", label: "AI深掘り" },
  ];
  const idx = steps.findIndex((s) => s.id === screen);

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fafaf8", borderBottom: "1px solid #d3d1c7", padding: "12px 20px" }}>
      <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", alignItems: "center", gap: 16 }}>
        {onBack && (
          <button onClick={onBack} style={{ background: "none", border: "1px solid #d3d1c7", borderRadius: 8, padding: "4px 12px", cursor: "pointer", fontSize: 13, color: "#1a1a18", whiteSpace: "nowrap" }}>
            ← 戻る
          </button>
        )}
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
          {steps.map((step, i) => (
            <div key={step.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, opacity: i <= idx ? 1 : 0.35 }}>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: i <= idx ? "#1a1a18" : "transparent", border: i <= idx ? "2px solid #1a1a18" : "2px solid #d3d1c7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: i <= idx ? "#f1efe8" : "#d3d1c7", fontWeight: 700, flexShrink: 0 }}>
                  {i < idx ? "✓" : i + 1}
                </div>
                <span style={{ fontSize: 12, fontWeight: i === idx ? 700 : 400, color: "#1a1a18", fontFamily: "'Noto Sans JP', sans-serif" }}>{step.label}</span>
              </div>
              {i < steps.length - 1 && <div style={{ height: 1, width: 24, background: i < idx ? "#1a1a18" : "#d3d1c7" }} />}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}

// ============================================================
// FLIP CARD
// ============================================================
function FlipCard({ card }: { card: Card }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div onClick={() => setFlipped((f) => !f)} style={{ width: 320, height: 200, cursor: "pointer", perspective: 800, userSelect: "none" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)", transition: "transform 0.45s ease" }}>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", background: "#1a1a18", borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20, gap: 10 }}>
          {card.emoji && <span style={{ fontSize: 28 }}>{card.emoji}</span>}
          <p style={{ color: "#f1efe8", fontSize: 15, fontWeight: 700, fontFamily: "'Zen Kaku Gothic New', sans-serif", textAlign: "center", whiteSpace: "pre-line", lineHeight: 1.5, margin: 0 }}>{card.front}</p>
          <p style={{ color: "#d3d1c7", fontSize: 11, margin: 0 }}>タップして裏を見る</p>
        </div>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: "#f1efe8", borderRadius: 16, border: "1.5px solid #d3d1c7", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <p style={{ color: "#1a1a18", fontSize: 13, lineHeight: 1.75, fontFamily: "'Noto Sans JP', sans-serif", textAlign: "center", whiteSpace: "pre-line", margin: 0 }}>{card.back}</p>
        </div>
      </div>
    </div>
  );
}

const navBtnStyle: React.CSSProperties = {
  width: 36, height: 36, borderRadius: 8, border: "1.5px solid #d3d1c7", background: "#fafaf8", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
};

// ============================================================
// SCREEN 1: DIVERGE
// ============================================================
function DivergeScreen({ onNext }: { onNext: (idea: string) => void }) {
  const [selectedTechnique, setSelectedTechnique] = useState<Technique | null>(null);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [shuffledCards, setShuffledCards] = useState<Card[]>([]);
  const [memo, setMemo] = useState("");
  const [aiCards, setAiCards] = useState<Card[]>([]);
  const [theme, setTheme] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState("");

  function selectTechnique(id: Technique) {
    setSelectedTechnique(id);
    const t = TECHNIQUES.find((t) => t.id === id)!;
    setShuffledCards(shuffle(t.cards));
    setCurrentCardIdx(0);
    setAiCards([]);
  }

  const displayCards = aiCards.length > 0 ? aiCards : shuffledCards;
  const currentCard = displayCards[currentCardIdx];

  async function generateAiCard() {
    if (!theme.trim()) return;
    setLoadingAi(true);
    setAiError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: `アイデアのテーマ：「${theme}」\n\nこのテーマに特化した創造的思考カードを5枚生成してください。\n各カードは以下のJSON配列形式で返してください。他の文字は一切含めないでください：\n\n[\n  {"front": "カードタイトル（短く印象的に）", "back": "このカードを使ってテーマを発展させるための問いや視点（2〜3文）", "emoji": "絵文字1つ"},\n  ...\n]` }],
        }),
      });
      const data = await res.json();
      const text = data.content?.[0]?.text ?? "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      const cards: Card[] = parsed.map((c: { front: string; back: string; emoji?: string }, i: number) => ({ id: 1000 + i, front: c.front, back: c.back, emoji: c.emoji }));
      setAiCards(cards);
      setCurrentCardIdx(0);
    } catch {
      setAiError("AI生成に失敗しました。もう一度お試しください。");
    }
    setLoadingAi(false);
  }

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 20px 80px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, fontFamily: "'Zen Kaku Gothic New', sans-serif", color: "#1a1a18", margin: 0 }}>天から降ってきた ✨</h1>
        <p style={{ fontSize: 14, color: "#888", marginTop: 6, fontFamily: "'Noto Sans JP', sans-serif" }}>テクニックを選んでアイデアを発散しよう</p>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a18", marginBottom: 8, fontFamily: "'Noto Sans JP', sans-serif" }}>アイデアのテーマ（任意）</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="text" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="例：フードロスを減らすアプリ"
            style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: "1.5px solid #d3d1c7", background: "#fafaf8", fontSize: 14, fontFamily: "'Noto Sans JP', sans-serif", color: "#1a1a18", outline: "none" }} />
          {selectedTechnique && theme.trim() && (
            <button onClick={generateAiCard} disabled={loadingAi}
              style={{ padding: "10px 16px", borderRadius: 12, border: "none", background: "#1a1a18", color: "#f1efe8", fontSize: 13, fontWeight: 700, cursor: loadingAi ? "not-allowed" : "pointer", whiteSpace: "nowrap", fontFamily: "'Noto Sans JP', sans-serif", opacity: loadingAi ? 0.6 : 1 }}>
              {loadingAi ? "生成中…" : "✨ AIカード"}
            </button>
          )}
        </div>
        {aiError && <p style={{ color: "red", fontSize: 12, marginTop: 6 }}>{aiError}</p>}
      </div>

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a18", marginBottom: 10, fontFamily: "'Noto Sans JP', sans-serif" }}>テクニックを選ぶ</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {TECHNIQUES.map((t) => (
            <button key={t.id} onClick={() => selectTechnique(t.id)}
              style={{ padding: "12px 10px", borderRadius: 12, border: selectedTechnique === t.id ? "2px solid #1a1a18" : "1.5px solid #d3d1c7", background: selectedTechnique === t.id ? "#1a1a18" : "#fafaf8", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{t.emoji}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: selectedTechnique === t.id ? "#f1efe8" : "#1a1a18", fontFamily: "'Zen Kaku Gothic New', sans-serif" }}>{t.label}</div>
              <div style={{ fontSize: 10, color: selectedTechnique === t.id ? "#d3d1c7" : "#888", marginTop: 3, fontFamily: "'Noto Sans JP', sans-serif", lineHeight: 1.4 }}>{t.description}</div>
            </button>
          ))}
        </div>
      </div>

      {selectedTechnique && currentCard && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontSize: 13, color: "#888", fontFamily: "'Noto Sans JP', sans-serif" }}>
              {aiCards.length > 0 ? "✨ AIカード" : TECHNIQUES.find((t) => t.id === selectedTechnique)?.label} — {currentCardIdx + 1} / {displayCards.length}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setCurrentCardIdx((i) => (i === 0 ? displayCards.length - 1 : i - 1))} style={navBtnStyle}>←</button>
              <button onClick={() => setCurrentCardIdx((i) => (i + 1) % displayCards.length)} style={navBtnStyle}>→</button>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
            <FlipCard card={currentCard} />
          </div>
        </div>
      )}

      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a18", marginBottom: 8, fontFamily: "'Noto Sans JP', sans-serif" }}>💡 浮かんだアイデアをメモしよう</div>
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="カードを見て思いついたことを自由に書こう" rows={5}
          style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1.5px solid #d3d1c7", background: "#fafaf8", fontSize: 14, fontFamily: "'Noto Sans JP', sans-serif", color: "#1a1a18", resize: "vertical", outline: "none", boxSizing: "border-box" }} />
      </div>

      <button onClick={() => onNext(memo.trim())} disabled={!memo.trim()}
        style={{ width: "100%", padding: "16px", borderRadius: 14, border: "none", background: memo.trim() ? "#1a1a18" : "#d3d1c7", color: "#f1efe8", fontSize: 16, fontWeight: 700, fontFamily: "'Zen Kaku Gothic New', sans-serif", cursor: memo.trim() ? "pointer" : "not-allowed", transition: "all 0.15s" }}>
        検証フェーズへ →
      </button>
    </div>
  );
}

// ============================================================
// SCREEN 2: VALIDATE
// ============================================================
function ValidateScreen({ idea, onNext, onBack }: { idea: string; onNext: (step: ValidationStep) => void; onBack: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 20px 80px" }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, fontFamily: "'Zen Kaku Gothic New', sans-serif", color: "#1a1a18", margin: 0 }}>アイデアを検証する</h2>
        <p style={{ fontSize: 13, color: "#888", marginTop: 6, fontFamily: "'Noto Sans JP', sans-serif" }}>どの角度から深掘りしますか？</p>
      </div>

      <div style={{ background: "#f1efe8", borderRadius: 14, padding: "16px 18px", marginBottom: 28, border: "1.5px solid #d3d1c7" }}>
        <div style={{ fontSize: 11, color: "#888", marginBottom: 6, fontFamily: "'Noto Sans JP', sans-serif", textTransform: "uppercase", letterSpacing: "0.06em" }}>対象アイデア</div>
        <p style={{ fontSize: 14, color: "#1a1a18", lineHeight: 1.75, fontFamily: "'Noto Sans JP', sans-serif", margin: 0, whiteSpace: "pre-wrap" }}>{idea}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 28 }}>
        {VALIDATION_STEPS.map((step) => (
          <button key={step.id} onClick={() => setSelected(step.id)}
            style={{ padding: "14px 16px", borderRadius: 14, border: selected === step.id ? "2px solid #1a1a18" : "1.5px solid #d3d1c7", background: selected === step.id ? "#1a1a18" : "#fafaf8", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
            <div style={{ fontSize: 16, marginBottom: 4 }}>{step.label}</div>
            <div style={{ fontSize: 11, color: selected === step.id ? "#d3d1c7" : "#888", fontFamily: "'Noto Sans JP', sans-serif", lineHeight: 1.4 }}>{step.description}</div>
          </button>
        ))}
      </div>

      <button onClick={() => { const step = VALIDATION_STEPS.find((s) => s.id === selected); if (step) onNext(step); }} disabled={selected === null}
        style={{ width: "100%", padding: "16px", borderRadius: 14, border: "none", background: selected !== null ? "#1a1a18" : "#d3d1c7", color: "#f1efe8", fontSize: 16, fontWeight: 700, fontFamily: "'Zen Kaku Gothic New', sans-serif", cursor: selected !== null ? "pointer" : "not-allowed", transition: "all 0.15s" }}>
        AIで深掘りする →
      </button>
    </div>
  );
}

// ============================================================
// SCREEN 3: RESULT
// ============================================================
function ResultScreen({ idea, step, onRetry, onRestart }: { idea: string; step: ValidationStep; onRetry: () => void; onRestart: () => void; onBack: () => void }) {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    async function run() {
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            messages: [{ role: "user", content: step.prompt(idea) }],
          }),
        });
        const data = await res.json();
        const text = data.content?.filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n") ?? "";
        setResult(text);
      } catch {
        setError("AI呼び出しに失敗しました。もう一度お試しください。");
      }
      setLoading(false);
    }
    run();
  }, []);

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 20px 80px" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, fontFamily: "'Zen Kaku Gothic New', sans-serif", color: "#1a1a18", margin: 0 }}>{step.label}</h2>
        <p style={{ fontSize: 13, color: "#888", marginTop: 6, fontFamily: "'Noto Sans JP', sans-serif" }}>{step.description}</p>
      </div>

      <div style={{ background: "#f1efe8", borderRadius: 12, padding: "12px 16px", marginBottom: 24, border: "1.5px solid #d3d1c7" }}>
        <div style={{ fontSize: 11, color: "#888", marginBottom: 4, fontFamily: "'Noto Sans JP', sans-serif", letterSpacing: "0.06em" }}>対象アイデア</div>
        <p style={{ fontSize: 13, color: "#1a1a18", margin: 0, whiteSpace: "pre-wrap", fontFamily: "'Noto Sans JP', sans-serif" }}>{idea}</p>
      </div>

      <div style={{ background: "#fafaf8", borderRadius: 14, border: "1.5px solid #d3d1c7", padding: "20px", marginBottom: 28, minHeight: 200 }}>
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: "40px 0", color: "#888", fontFamily: "'Noto Sans JP', sans-serif", fontSize: 14 }}>
            <div style={{ width: 32, height: 32, border: "3px solid #d3d1c7", borderTop: "3px solid #1a1a18", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            AIが深掘り中…
          </div>
        ) : error ? (
          <p style={{ color: "red", fontSize: 14, fontFamily: "'Noto Sans JP', sans-serif" }}>{error}</p>
        ) : (
          <p style={{ fontSize: 14, color: "#1a1a18", lineHeight: 1.9, whiteSpace: "pre-wrap", fontFamily: "'Noto Sans JP', sans-serif", margin: 0 }}>{result}</p>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button onClick={onRetry} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "1.5px solid #1a1a18", background: "#fafaf8", color: "#1a1a18", fontSize: 15, fontWeight: 700, fontFamily: "'Zen Kaku Gothic New', sans-serif", cursor: "pointer" }}>
          別のステップで試す
        </button>
        <button onClick={onRestart} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "#1a1a18", color: "#f1efe8", fontSize: 15, fontWeight: 700, fontFamily: "'Zen Kaku Gothic New', sans-serif", cursor: "pointer" }}>
          最初からやり直す
        </button>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function Home() {
  const [screen, setScreen] = useState<Screen>("diverge");
  const [idea, setIdea] = useState("");
  const [validationStep, setValidationStep] = useState<ValidationStep | null>(null);

  return (
    <div style={{ minHeight: "100vh", background: "#fafaf8", fontFamily: "'Noto Sans JP', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;700;900&family=Noto+Sans+JP:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
      `}</style>

      <ProgressHeader
        screen={screen}
        onBack={screen === "validate" ? () => setScreen("diverge") : screen === "result" ? () => setScreen("validate") : undefined}
      />

      {screen === "diverge" && <DivergeScreen onNext={(ideaText) => { setIdea(ideaText); setScreen("validate"); }} />}
      {screen === "validate" && <ValidateScreen idea={idea} onNext={(step) => { setValidationStep(step); setScreen("result"); }} onBack={() => setScreen("diverge")} />}
      {screen === "result" && validationStep && <ResultScreen idea={idea} step={validationStep} onRetry={() => setScreen("validate")} onRestart={() => { setIdea(""); setValidationStep(null); setScreen("diverge"); }} onBack={() => setScreen("validate")} />}
    </div>
  );
}
