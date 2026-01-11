import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  CheckCircle, 
  Calculator, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Home,
  BookOpen,
  XCircle,
  Bookmark,
  CheckSquare,
  Trophy,
  Activity,
  Table as TableIcon
} from 'lucide-react';

export default function App() {
  // --- ステート管理 ---
  const [screen, setScreen] = useState('menu'); // 'menu', 'quiz', 'result'
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState([]); // 現在のモードでの出題リスト
  const [selectedAnswers, setSelectedAnswers] = useState({}); // 現在のセッションでの回答
  const [showExplanation, setShowExplanation] = useState(false);
  
  // 履歴データ（ローカルストレージ）
  // キー: quizHistory_smart_2_7_v2
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('quizHistory_smart_2_7_v2');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.error("Failed to load history", e);
      return {};
    }
  });

  // --- クイズデータ (全13問：スマート問題集2-7 完全版) ---
  const originalQuizData = [
    {
      id: 1,
      title: "問題 1",
      category: "現在価値",
      question: "次の資料は、投資プロジェクトAに関するものである。この資料に基づいた場合、投資プロジェクトAの現在価値の値として、最も適切なものを下記の解答群から選べ。",
      data: [
        "１．現在、投資プロジェクトAを実行することによって、2年後にキャッシュ・フローが得られる。",
        "２．キャッシュ・フローが得られるのは、2年後だけである。",
        "３．2年後に得られるキャッシュ・フローは、121万円である。",
        "４．割引率は10％である。"
      ],
      options: ["80万円", "90万円", "96万円", "100万円", "110万円"],
      correctAnswer: 3, // エ
      explanation: {
        important: "現在価値(PV) ＝ 将来の価値 ÷ (1 ＋ 割引率)^年数",
        content: `
          PV ＝ 121万円 ÷ (1 ＋ 0.1)^2
          PV ＝ 121万円 ÷ 1.21
          PV ＝ 100万円
        `
      }
    },
    {
      id: 2,
      title: "問題 2",
      category: "複利現価係数と年金現価係数",
      question: "次の資料は、投資プロジェクトBに関するものである。この資料に基づいた場合、投資プロジェクトBの現在価値の値として、最も適切なものを下記の解答群から選べ。",
      data: [
        "１．現在、投資プロジェクトBを実行することによって、4年間にわたりキャッシュ・フローが得られる。",
        "２．キャッシュ・フローは、投資の1年後に始まり、以降1年ごとに得られる。",
        "３．毎年得られるキャッシュ・フローは、300万円である。",
        "４．割引率は10％である。",
        "５．現価係数は、次のとおりである。"
      ],
      tables: [
        {
          title: "割引率 10％ のときの現価係数",
          headers: ["年数", "複利現価係数", "年金現価係数"],
          rows: [
            ["1 年", "0.91", "0.91"],
            ["2 年", "0.83", "1.74"],
            ["3 年", "0.75", "2.49"],
            ["4 年", "0.68", "3.17"],
            ["5 年", "0.62", "3.79"]
          ]
        }
      ],
      options: ["522万円", "747万円", "951万円", "1,137万円", "1,200万円"],
      correctAnswer: 2, // ウ
      explanation: {
        important: "毎年同額のキャッシュ・フローがある場合は、年金現価係数を使います。",
        content: `
          PV ＝ 毎年CF × 年金現価係数
          PV ＝ 300万円 × 3.17 (4年の年金現価係数)
          PV ＝ 951万円
        `
      }
    },
    {
      id: 3,
      title: "問題 3",
      category: "フリー・キャッシュ・フロー",
      question: "次の資料は、当期の営業利益等に関するものである。この資料に基づいた当期のフリー・キャッシュ・フローの値として、最も適切なものを下記の解答群から選べ。",
      data: [
        "１．当期の営業利益は、2,000万円である。",
        "２．実効税率は40％である。",
        "３．当期の減価償却費は、400万円である。",
        "４．当期において、運転資本の増減はない。",
        "５．当期の投資額は、1,000万円である。"
      ],
      options: ["200万円", "300万円", "400万円", "500万円", "600万円"],
      correctAnswer: 4, // オ
      explanation: {
        important: "FCF ＝ 営業利益 × (1－税率) ＋ 減価償却費 － 運転資本増加 － 投資額",
        content: `
          FCF ＝ 2,000 × (1－0.4) ＋ 400 － 0 － 1,000
          FCF ＝ 1,200 ＋ 400 － 1,000
          FCF ＝ 600万円
        `
      }
    },
    {
      id: 4,
      title: "問題 4",
      category: "投資の評価方法",
      question: "投資の評価方法に関する説明として、最も不適切なものはどれか。",
      options: [
        "正味現在価値法は、貨幣の時間的価値を考慮する方法であり、正味現在価値がプラスであり、かつ大きいほど、投資案の投資効率がよいと判断される。",
        "内部収益率法は、貨幣の時間的価値を考慮する方法であり、割引率が高いほど、投資案の投資効率がよいと判断される。",
        "回収期間法は、貨幣の時間的価値を考慮しない方法であり、回収期間の短い案ほど、投資案の安全性が高いと判断される。",
        "会計的投資利益率法は、貨幣の時間的価値を考慮しない方法であり、会計的投資利益率が低いほど、投資案の収益性が高いと判断される。"
      ],
      correctAnswer: 3, // エ
      explanation: {
        important: "会計的投資利益率は、利益率が「高い」ほど収益性が高いと判断されます。",
        content: `
          不適切なのは「エ」です。
          「会計的投資利益率が低いほど…収益性が高い」という記述が誤りです。
          利益率法なので、数値が高いほど良いと判断されます。
        `
      }
    },
    {
      id: 5,
      title: "問題 5",
      category: "正味現在価値法",
      question: "次の資料は投資プロジェクトCに関するものである。この資料に基づいた場合、正味現在価値法により投資プロジェクトCの正味現在価値を求める場合の計算式として、最も不適切なものを下記の解答群から選べ。",
      data: [
        "１．現在、投資プロジェクトCを実行することによって、初期投資額が5,500万円かかる。",
        "２．現在、投資プロジェクトCを実行することによって、5年間にわたりキャッシュインフローが得られることが予測されている。",
        "３．5年間に得られるキャッシュ・フローは、次のとおりである。",
        "　　1〜4年後：各1,000万円",
        "　　5年後：3,000万円",
        "４．割引率は10％である。",
        "５．現価係数は、次のとおりである。"
      ],
      tables: [
        {
          title: "割引率 10％ のときの現価係数",
          headers: ["年数", "複利現価係数", "年金現価係数"],
          rows: [
            ["1 年", "0.909", "0.909"],
            ["2 年", "0.826", "1.735"],
            ["3 年", "0.751", "2.486"],
            ["4 年", "0.683", "3.169"],
            ["5 年", "0.621", "3.790"]
          ]
        }
      ],
      options: [
        "1,000 × 3.169 ＋ 3,000 × 0.621 － 5,500",
        "1,000 × 3.169 ＋ 3,000 × 0.621",
        "1,000 × 3.790 ＋ (3,000 － 1,000) × 0.621 － 5,500",
        "1,000 × 0.909 ＋ 1,000 × 0.826 ＋ 1,000 × 0.751 ＋ 1,000 × 0.683 ＋ 3,000 × 0.621 － 5,500"
      ],
      correctAnswer: 1, // イ
      explanation: {
        important: "正味現在価値(NPV) ＝ PV合計 － 初期投資額",
        content: `
          不適切なのは「イ」です。
          計算式「1,000 × 3.169 ＋ 3,000 × 0.621」は、将来のキャッシュ・フローの現在価値合計のみを計算しており、初期投資額（5,500万円）を差し引いていません。
          NPVを求めるには、最後に「－ 5,500」が必要です。
        `
      }
    },
    {
      id: 6,
      title: "問題 6",
      category: "営業活動によるキャッシュ・フロー",
      question: "次の資料は、新規設備に対する投資に関して、ある企業のある年度の損益等を示したものである。この年度の営業活動によるキャッシュ・フローの値として、最も適切なものを下記の解答群から選べ。なお、期首や期末に棚卸資産はないものとする。",
      data: [
        "１．損益は、次のとおりである（損益に関して、以下のもの以外は考慮不要）。",
        "２．新設備を導入する時点は、年度の初めである。",
        "３．減価償却費は、各年度末に計上される。",
        "４．実効税率は、40％である。",
        "５．新設備の価額等については、次のとおりである。"
      ],
      tables: [
        {
          title: "損益資料",
          headers: ["項目", "金額 (万円)"],
          rows: [
            ["売上高（すべて現金収入）", "100"],
            ["売上原価（すべて現金支出）", "40"],
            ["減価償却費以外の販管費（すべて現金支出）", "20"],
            ["減価償却費", "？"]
          ]
        },
        {
          title: "新設備のデータ",
          headers: ["項目", "内容"],
          rows: [
            ["取得原価", "50 万円"],
            ["残存価額", "0 万円"],
            ["耐用年数", "5 年"],
            ["減価償却法", "定額法"]
          ]
        }
      ],
      options: ["18万円", "22万円", "28万円", "32万円", "42万円"],
      correctAnswer: 2, // ウ
      explanation: {
        important: "営業CF ＝ 税引後利益 ＋ 非資金費用（減価償却費）",
        content: `
          1. 減価償却費 ＝ 50万円 ÷ 5年 ＝ 10万円
          
          2. 税引前利益の計算
             売上 100 － 原価 40 － 販管費 20 － 減価償却 10 ＝ 30万円
          
          3. 税引後利益
             30万円 × (1 － 0.4) ＝ 18万円
          
          4. 営業CF
             18万円 ＋ 10万円 ＝ 28万円
        `
      }
    },
    {
      id: 7,
      title: "問題 7",
      category: "取替投資",
      question: "次の資料は、現行設備（旧設備）を新設備に取り替えるかどうかに関するものである。この資料に基づいた場合、新設備に取り替える時点における投資額（税引き後差額キャッシュフロー）の値として、最も適切なものを下記の解答群から選べ。なお、この企業は、この新設備の取り換えの有無に関わらず、当期純利益は発生しているものとする。",
      data: [
        "１．新設備に取り替える時点は、年度の初めである。",
        "２．取替時に、キャッシュとして売却収入がある。",
        "３．減価償却費は、各年度末に計上される。",
        "４．実効税率は、40％である。",
        "５．現行設備（旧設備）と新設備の価額等については、次のとおりである。"
      ],
      tables: [
        {
          title: "設備データ",
          headers: ["項目", "現行設備", "新設備"],
          rows: [
            ["取得原価", "100 万円", "120 万円"],
            ["残存価額", "0 万円", "0 万円"],
            ["耐用年数", "5 年", "3 年"],
            ["減価償却法", "定額法", "定額法"],
            ["新設備取替時の経過年数", "2 年", "－"],
            ["取替時売却価額", "40 万円", "－"]
          ]
        }
      ],
      options: ["－80万円", "－72万円", "－68万円", "68万円", "72万円"],
      correctAnswer: 1, // イ
      explanation: {
        important: "投資額 ＝ －新設備取得 ＋ 旧設備売却 ＋ 旧設備売却損益の節税効果",
        content: `
          1. 旧設備の簿価
             100 － (100÷5 × 2年) ＝ 60万円
          
          2. 旧設備の売却損益
             売却額 40 － 簿価 60 ＝ －20万円（売却損）
          
          3. タックスシールド（節税効果）
             売却損 20 × 税率 40% ＝ ＋8万円（税金が安くなる＝CFプラス）
          
          4. 差額キャッシュ・フロー
             －120(支出) ＋ 40(収入) ＋ 8(節税) ＝ －72万円
        `
      }
    },
    {
      id: 8,
      title: "問題 8",
      category: "内部収益率法",
      question: "次の資料は投資プロジェクトDに関するものである。この資料に基づいた内部収益率法に関する記述として、最も適切なものを下記の解答群から選べ。",
      data: [
        "１．現在、投資プロジェクトDを実行することによって、初期投資額が100万円かかる。",
        "２．投資プロジェクトDを実行することによって、1年後にだけキャッシュインフロー（CIF）が得られることが予測されている。",
        "３．1年後に得られることが予測されているキャッシュインフロー（CIF）は、110万円である。",
        "４．資本コストは8％である。",
        "５．税金はないものとする。"
      ],
      options: [
        "内部収益率は10％であるので、内部収益率法によると、投資プロジェクトDは実行すべきと判断される。",
        "内部収益率は10％であるので、内部収益率法によると、投資プロジェクトDは実行すべきでないと判断される。",
        "内部収益率は11％であるので、内部収益率法によると、投資プロジェクトDは実行すべきと判断される。",
        "内部収益率は11％であるので、内部収益率法によると、投資プロジェクトDは実行すべきでないと判断される。"
      ],
      correctAnswer: 0, // ア
      explanation: {
        important: "IRRが資本コストを上回れば、投資を実行します。",
        content: `
          1. IRRの計算
             100(投資) × (1 ＋ r) ＝ 110(回収)
             1 ＋ r ＝ 1.1
             r ＝ 0.1 ＝ 10%
          
          2. 判定
             IRR 10% ＞ 資本コスト 8%
             → 投資を実行すべき（有利である）。
        `
      }
    },
    {
      id: 9,
      title: "問題 9",
      category: "内部収益率法の特徴",
      question: "内部収益率法の特徴に関する説明として、最も適切なものはどれか。",
      options: [
        "内部収益率法は、計算が簡単であるという長所を持っている。",
        "内部収益率法では、将来予測されるキャッシュ・フローの符号が2回以上変わったとしても、内部収益率は一つだけに定まるという長所を持っている。",
        "内部収益率法は、投資の規模を考慮するという長所を持っている。",
        "相互排他的投資案を評価する際には、内部収益率法では、収益率は高いが正味現在価値の低い投資案を採択する可能性がある。"
      ],
      correctAnswer: 3, // エ
      explanation: {
        important: "IRR法は「率」重視のため、投資規模を無視してしまう欠点があります。",
        content: `
          正解は「エ」です。
          IRR法は効率性（率）を見る指標なので、規模（額）の大きさを考慮しません。そのため、NPV法と結論が異なる場合があります（特に相互排他的案件において）。
          
          ア：計算は複雑です。
          イ：符号が複数回変わると、解が複数出ることがあります。
          ウ：投資規模は考慮されません。
        `
      }
    },
    {
      id: 10,
      title: "問題 10",
      category: "回収期間法",
      question: "次の資料は、投資プロジェクトEに関するものである。この資料に基づき、回収期間法についての記述として、最も適切なものを下記の解答群から選べ。",
      data: [
        "１．現在、投資プロジェクトEを実行することによって、初期投資額が2,000万円かかる。",
        "２．現在、投資プロジェクトEを実行することによって、4年間にわたりキャッシュインフローが得られることが予測されている。",
        "３．4年間に得られるキャッシュインフローは、次のとおりである。",
        "４．目標回収期間は3年間である。"
      ],
      tables: [
        {
          title: "キャッシュインフロー予測",
          headers: ["年度", "1年後", "2年後", "3年後", "4年後"],
          rows: [
            ["CIF (万円)", "400", "600", "800", "1,000"]
          ]
        }
      ],
      options: [
        "回収期間は3.2年であるので、回収期間法によると、投資プロジェクトEは実行すべきであると判断される。",
        "回収期間は3.2年であるので、回収期間法によると、投資プロジェクトEは実行すべきでないと判断される。",
        "回収期間は4.0年であるので、回収期間法によると、投資プロジェクトEは実行すべきであると判断される。",
        "回収期間は4.0年であるので、回収期間法によると、投資プロジェクトEは実行すべきでないと判断される。"
      ],
      correctAnswer: 1, // イ
      explanation: {
        important: "回収期間 ＝ 投資額を回収しきるまでの年数",
        content: `
          1. 累計CFの計算
             1年後：400
             2年後：400+600 = 1,000
             3年後：1,000+800 = 1,800
             (まだ2,000に届かない。残り200必要)
          
          2. 4年目の回収
             4年目のCFは1,000万円。必要なのは残り200万円。
             所要期間 ＝ 200 ÷ 1,000 ＝ 0.2年
          
          3. 合計回収期間 ＝ 3.2年
          
          4. 判定
             3.2年 ＞ 目標3年 なので、実行すべきでない。
        `
      }
    },
    {
      id: 11,
      title: "問題 11",
      category: "回収期間法の特徴",
      question: "回収期間法の特徴に関する説明として、最も適切なものはどれか。",
      options: [
        "回収期間法は、投資によって将来得られるキャッシュ・フローを現在価値に割引いて評価しており、貨幣の時間的価値を考慮している。",
        "回収期間法により目標となる回収期間が計算されるため、回収期間法は客観的な投資案の評価方法といえる。",
        "回収期間法は、投資を回収した後のキャッシュ・フローを考慮している。",
        "回収期間法は、計算が簡単なので、実務的には多くの中小企業が採用している。"
      ],
      correctAnswer: 3, // エ
      explanation: {
        important: "回収期間法は理論的な欠点（時間価値無視など）が多いものの、分かりやすさと安全性重視の観点から実務では広く使われています。",
        content: `
          正解は「エ」です。
          ア：時間価値は考慮しません。
          イ：目標期間は企業が任意に決めるため、客観的とは言えません。
          ウ：回収後の利益は無視されます。
        `
      }
    },
    {
      id: 12,
      title: "問題 12",
      category: "会計的投資利益率法",
      question: "次の資料は、投資設備Fに関するものである。この資料に基づき、会計的投資利益率法についての説明として、最も適切なものを下記の解答群から選べ。",
      data: [
        "１．現在、設備Fに投資することによって、初期投資額が1,200万円かかる。",
        "２．設備Fに投資することによって、3年間にわたり利益が得られることが予測されている。",
        "３．3年間に得られる利益は、次のとおりである。",
        "４．減価償却は3年間の定額法で、残存価額は0とする。",
        "５．会計的投資利益率は、平均投資額に対する平均利益の占める割合で計算されるものとする。",
        "６．目標投資利益率は4％である。"
      ],
      tables: [
        {
          title: "利益予測",
          headers: ["年度", "1年後", "2年後", "3年後"],
          rows: [
            ["利益 (万円)", "20", "30", "40"]
          ]
        }
      ],
      options: [
        "会計的投資利益率は2.5％であるので、会計的投資利益率法によると、投資プロジェクトFは実行すべきであると判断される。",
        "会計的投資利益率は2.5％であるので、会計的投資利益率法によると、投資プロジェクトFは実行すべきでないと判断される。",
        "会計的投資利益率は5％であるので、会計的投資利益率法によると、投資プロジェクトFは実行すべきであると判断される。",
        "会計的投資利益率は5％であるので、会計的投資利益率法によると、投資プロジェクトFは実行すべきでないと判断される。"
      ],
      correctAnswer: 2, // ウ
      explanation: {
        important: "利益率 ＝ 平均利益 ÷ 平均投資額",
        content: `
          1. 平均利益
             (20 ＋ 30 ＋ 40) ÷ 3 ＝ 30万円
          
          2. 平均投資額 (簿価の平均)
             (期首簿価 1,200 ＋ 残存 0) ÷ 2 ＝ 600万円
          
          3. 利益率
             30 ÷ 600 ＝ 0.05 ＝ 5%
          
          4. 判定
             5% ＞ 目標4% なので、実行すべき。
        `
      }
    },
    {
      id: 13,
      title: "問題 13",
      category: "会計的投資利益率法の特徴",
      question: "会計的投資利益率法の特徴に関する説明として、最も適切なものはどれか。",
      options: [
        "会計的利益率法は、投資によって将来得られる利益を現在価値に割引いて評価しており、貨幣の時間的価値を考慮している。",
        "会計的利益率法により目標となる会計的利益率が計算されるため、会計的利益率法は客観的な投資案の評価方法といえる。",
        "会計的利益率法は、投資によって将来得られるキャッシュインフローを考慮していない。",
        "会計的利益率法は、計算が非常に複雑である。"
      ],
      correctAnswer: 2, // ウ
      explanation: {
        important: "最大の特徴は、キャッシュ・フローではなく「会計上の利益」を使う点です。",
        content: `
          正解は「ウ」です。
          この方法はキャッシュインフロー（現金の入り）ではなく、帳簿上の利益（発生主義）に基づきます。
          ア：時間価値は考慮しません。
          イ：目標率は恣意的に設定されます。
          エ：利益データを使うため、計算は比較的容易です。
        `
      }
    }
  ];

  // --- 履歴保存Effects ---
  useEffect(() => {
    localStorage.setItem('quizHistory_smart_2_7_v2', JSON.stringify(history));
  }, [history]);

  // --- ロジック ---
  
  // クイズ開始処理
  const startQuiz = (mode) => {
    let questions = [];
    if (mode === 'all') {
      questions = originalQuizData;
    } else if (mode === 'wrong') {
      questions = originalQuizData.filter(q => history[q.id]?.lastResult === 'incorrect');
    } else if (mode === 'review') {
      questions = originalQuizData.filter(q => history[q.id]?.reviewNeeded);
    }

    if (questions.length === 0) {
      alert("該当する問題がありません！");
      return;
    }

    setActiveQuestions(questions);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowExplanation(false);
    setScreen('quiz');
  };

  // 回答選択処理
  const handleAnswerSelect = (optionIndex) => {
    const currentQ = activeQuestions[currentQuestionIndex];
    const isCorrect = optionIndex === currentQ.correctAnswer;
    
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQ.id]: optionIndex
    });

    // 履歴更新（回答時即時保存）
    setHistory(prev => ({
      ...prev,
      [currentQ.id]: {
        ...prev[currentQ.id],
        lastResult: isCorrect ? 'correct' : 'incorrect',
        lastAnsweredAt: new Date().toISOString(),
        // reviewNeededは維持する
        reviewNeeded: prev[currentQ.id]?.reviewNeeded || false
      }
    }));
    
    setShowExplanation(true);
  };

  // 要復習トグル処理
  const toggleReview = (questionId) => {
    setHistory(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        reviewNeeded: !prev[questionId]?.reviewNeeded
      }
    }));
  };

  // ナビゲーション
  const handleNext = () => {
    if (currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setShowExplanation(false);
    } else {
      setScreen('result');
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      const prevQId = activeQuestions[currentQuestionIndex - 1].id;
      // 前の問題に戻った時、すでに回答済みなら解説を表示
      setShowExplanation(selectedAnswers[prevQId] !== undefined);
    }
  };

  const calculateScore = () => {
    let score = 0;
    activeQuestions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) score++;
    });
    return score;
  };

  // テーブル描画ヘルパー
  const renderTable = (tableData) => {
    if (!tableData) return null;
    return (
      <div className="my-4 border border-blue-200 rounded-lg overflow-hidden shadow-sm">
        {tableData.title && (
          <div className="bg-blue-100 px-4 py-2 font-bold text-blue-800 text-sm border-b border-blue-200">
            {tableData.title}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700">
            <thead className="bg-blue-50">
              <tr>
                {tableData.headers.map((header, idx) => (
                  <th key={idx} className="border-b border-gray-200 p-3 text-center font-semibold text-blue-800 whitespace-nowrap">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white">
              {tableData.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-blue-50/50 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="border-b border-gray-100 p-3 text-center whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // --- 画面レンダリング ---

  // 1. メニュー画面
  if (screen === 'menu') {
    const wrongCount = originalQuizData.filter(q => history[q.id]?.lastResult === 'incorrect').length;
    const reviewCount = originalQuizData.filter(q => history[q.id]?.reviewNeeded).length;

    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 font-sans text-slate-800">
        <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white text-center">
            <div className="flex justify-center mb-4">
              <Activity className="w-12 h-12 text-blue-200" />
            </div>
            <h1 className="text-3xl font-bold mb-2 tracking-tight">スマート問題集 2-7</h1>
            <p className="text-blue-100 font-medium text-lg">投資評価（全13問）</p>
          </div>
          
          <div className="p-6 md:p-8 bg-white">
            {/* モード選択カード */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <button 
                onClick={() => startQuiz('all')}
                className="group flex flex-col items-center justify-center p-6 bg-white border-2 border-blue-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <div className="p-4 bg-blue-100 text-blue-600 rounded-full mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <BookOpen className="w-8 h-8" />
                </div>
                <span className="font-bold text-lg text-slate-700">全問チャレンジ</span>
                <span className="text-sm text-slate-500 mt-1">全{originalQuizData.length}問</span>
              </button>

              <button 
                onClick={() => startQuiz('wrong')}
                disabled={wrongCount === 0}
                className={`group flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all duration-200 shadow-sm
                  ${wrongCount === 0 
                    ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed' 
                    : 'bg-white border-red-100 hover:border-red-500 hover:bg-red-50 hover:shadow-md'}`}
              >
                <div className={`p-4 rounded-full mb-4 transition-colors ${wrongCount === 0 ? 'bg-slate-200 text-slate-400' : 'bg-red-100 text-red-600 group-hover:bg-red-600 group-hover:text-white'}`}>
                  <XCircle className="w-8 h-8" />
                </div>
                <span className="font-bold text-lg text-slate-700">前回不正解のみ</span>
                <span className="text-sm text-slate-500 mt-1">対象: {wrongCount}問</span>
              </button>

              <button 
                onClick={() => startQuiz('review')}
                disabled={reviewCount === 0}
                className={`group flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all duration-200 shadow-sm
                  ${reviewCount === 0 
                    ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed' 
                    : 'bg-white border-amber-100 hover:border-amber-500 hover:bg-amber-50 hover:shadow-md'}`}
              >
                <div className={`p-4 rounded-full mb-4 transition-colors ${reviewCount === 0 ? 'bg-slate-200 text-slate-400' : 'bg-amber-100 text-amber-600 group-hover:bg-amber-600 group-hover:text-white'}`}>
                  <Bookmark className="w-8 h-8" />
                </div>
                <span className="font-bold text-lg text-slate-700">要復習のみ</span>
                <span className="text-sm text-slate-500 mt-1">対象: {reviewCount}問</span>
              </button>
            </div>

            {/* 履歴一覧 */}
            <div className="mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
              <CheckSquare className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-lg text-slate-700">問題一覧・学習状況</h3>
            </div>
            <div className="overflow-hidden bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-4 w-16 text-center">No</th>
                      <th className="p-4">カテゴリ / 問題番号</th>
                      <th className="p-4 w-32 text-center">前回結果</th>
                      <th className="p-4 w-24 text-center">要復習</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {originalQuizData.map((q, idx) => {
                      const h = history[q.id] || {};
                      return (
                        <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 text-center font-bold text-slate-400">{idx + 1}</td>
                          <td className="p-4">
                            <div className="font-bold text-slate-700 text-base mb-1">{q.category}</div>
                            <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded inline-block">【{q.title}】</div>
                          </td>
                          <td className="p-4 text-center">
                            {h.lastResult === 'correct' && (
                              <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 text-xs">
                                <CheckCircle className="w-3 h-3" /> 正解
                              </span>
                            )}
                            {h.lastResult === 'incorrect' && (
                              <span className="inline-flex items-center gap-1 text-red-500 font-bold bg-red-50 px-3 py-1 rounded-full border border-red-100 text-xs">
                                <XCircle className="w-3 h-3" /> 不正解
                              </span>
                            )}
                            {!h.lastResult && <span className="text-slate-300 font-medium">-</span>}
                          </td>
                          <td className="p-4 text-center">
                            <button 
                              onClick={() => toggleReview(q.id)}
                              className="focus:outline-none transition-transform active:scale-95 hover:bg-slate-100 p-2 rounded-full"
                            >
                              {h.reviewNeeded ? (
                                <Bookmark className="w-5 h-5 text-amber-500 fill-amber-500" />
                              ) : (
                                <Bookmark className="w-5 h-5 text-slate-300" />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. クイズ画面
  if (screen === 'quiz') {
    const currentQ = activeQuestions[currentQuestionIndex];
    const isAnswered = selectedAnswers[currentQ.id] !== undefined;
    const isCorrect = selectedAnswers[currentQ.id] === currentQ.correctAnswer;
    const reviewNeeded = history[currentQ.id]?.reviewNeeded || false;

    return (
      <div className="min-h-screen bg-slate-50 py-4 md:py-8 px-4 font-sans text-slate-800">
        <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col min-h-[85vh] border border-slate-200">
          {/* ヘッダー */}
          <div className="bg-white border-b border-slate-100 sticky top-0 z-20 px-4 py-3 flex justify-between items-center bg-opacity-95 backdrop-blur-sm shadow-sm">
            <button 
              onClick={() => setScreen('menu')} 
              className="p-2 -ml-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
              title="メニューに戻る"
            >
              <Home className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                問 {currentQuestionIndex + 1} / {activeQuestions.length}
              </div>
            </div>
            <div className="w-8"></div>
          </div>
          
          {/* プログレスバー */}
          <div className="w-full h-1 bg-slate-100">
            <div 
              className="bg-blue-500 h-full transition-all duration-500 ease-out"
              style={{ width: `${((currentQuestionIndex + 1) / activeQuestions.length) * 100}%` }}
            ></div>
          </div>

          <div className="flex-1 p-6 md:p-8 overflow-y-auto">
            {/* 問題文エリア */}
            <div className="mb-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-xs font-bold text-white bg-slate-700 px-2 py-1 rounded">
                  {currentQ.title}
                </span>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                  {currentQ.category}
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed mb-6">
                {currentQ.question}
              </h2>
              
              {/* 資料のリスト表示 */}
              {currentQ.data && (
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-sm text-slate-700 shadow-sm mb-6">
                  <h3 className="font-bold mb-3 text-slate-900 border-b border-slate-200 pb-2">【資 料】</h3>
                  <ul className="space-y-2">
                    {currentQ.data.map((item, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="mr-2 text-blue-400 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* テーブル表示 (複数対応) */}
              {currentQ.tables && currentQ.tables.map((table, tIdx) => (
                <div key={tIdx}>
                  {renderTable(table)}
                </div>
              ))}
            </div>

            {/* 選択肢エリア */}
            <div className="space-y-3 mb-8">
              {currentQ.options.map((option, index) => {
                const isSelected = selectedAnswers[currentQ.id] === index;
                let optionStyle = "border-slate-200 hover:border-blue-400 hover:bg-blue-50";
                let icon = <div className="w-5 h-5 rounded-full border-2 border-slate-300 mr-3" />;

                if (isAnswered) {
                  if (index === currentQ.correctAnswer) {
                    optionStyle = "bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500 shadow-md";
                    icon = <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 fill-emerald-100" />;
                  } else if (isSelected) {
                    optionStyle = "bg-red-50 border-red-500 ring-1 ring-red-500 shadow-md";
                    icon = <AlertCircle className="w-5 h-5 text-red-500 mr-3 fill-red-100" />;
                  } else {
                    optionStyle = "border-slate-100 opacity-50 bg-slate-50";
                  }
                } else if (isSelected) {
                   optionStyle = "border-blue-500 ring-1 ring-blue-500 bg-blue-50 shadow-md";
                   icon = <div className="w-5 h-5 rounded-full border-[5px] border-blue-500 mr-3" />;
                }

                return (
                  <button
                    key={index}
                    onClick={() => !isAnswered && handleAnswerSelect(index)}
                    disabled={isAnswered}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center ${optionStyle}`}
                  >
                    <div className="shrink-0">{icon}</div>
                    <span className={`text-base font-medium ${isAnswered && index === currentQ.correctAnswer ? 'text-emerald-900 font-bold' : 'text-slate-700'}`}>
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 解説エリア */}
            {showExplanation && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* 結果バナー */}
                <div className={`mb-6 p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm border-l-4
                  ${isCorrect ? 'bg-emerald-50 border-emerald-500 border-t border-r border-b-emerald-100' : 'bg-red-50 border-red-500 border-t border-r border-b-red-100'}`}>
                  
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${isCorrect ? 'bg-emerald-100' : 'bg-red-100'}`}>
                      {isCorrect ? <CheckCircle className="w-8 h-8 text-emerald-600" /> : <AlertCircle className="w-8 h-8 text-red-600" />}
                    </div>
                    <div>
                      <h4 className={`font-bold text-lg ${isCorrect ? 'text-emerald-800' : 'text-red-800'}`}>
                        {isCorrect ? '正解！' : '不正解...'}
                      </h4>
                      {!isCorrect && (
                        <p className="text-sm text-red-700 mt-1 font-medium">
                          正解は <strong>「{currentQ.options[currentQ.correctAnswer]}」</strong> です。
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* 要復習ボタン */}
                  <button 
                    onClick={() => toggleReview(currentQ.id)}
                    className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg border transition-all font-bold text-sm shadow-sm active:scale-95
                      ${reviewNeeded 
                        ? 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200' 
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}
                  >
                    <Bookmark className={`w-4 h-4 ${reviewNeeded ? 'fill-current' : ''}`} />
                    {reviewNeeded ? '要復習リスト入り' : '要復習に追加'}
                  </button>
                </div>

                {/* 解説本文 */}
                <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="bg-slate-100 px-5 py-3 border-b border-slate-200 flex items-center gap-2 text-slate-700 font-bold">
                    <Calculator className="w-5 h-5 text-blue-600" />
                    解説とポイント
                  </div>
                  <div className="p-6">
                    <div className="mb-6">
                      <span className="inline-block bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded mb-2 shadow-sm">
                        ここが重要
                      </span>
                      <p className="text-slate-800 font-bold leading-relaxed border-l-4 border-blue-300 pl-3">
                        {currentQ.explanation.important}
                      </p>
                    </div>
                    <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed font-mono bg-white p-5 rounded-lg border border-slate-200 shadow-inner">
                      {currentQ.explanation.content}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* フッター */}
          <div className="bg-white border-t border-slate-100 p-4 flex justify-between items-center sticky bottom-0 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <button 
              onClick={handlePrevious} 
              disabled={currentQuestionIndex === 0}
              className="flex items-center px-4 py-2.5 text-sm font-bold text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> 前へ
            </button>
            <button 
              onClick={handleNext} 
              disabled={!isAnswered}
              className={`flex items-center px-8 py-2.5 text-sm font-bold text-white rounded-lg transition-all shadow-md active:translate-y-0.5
                ${isAnswered 
                  ? 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg' 
                  : 'bg-slate-300 cursor-not-allowed shadow-none'}`}
            >
              {currentQuestionIndex === activeQuestions.length - 1 ? '結果を見る' : '次へ'} <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. 結果画面
  if (screen === 'result') {
    const score = calculateScore();
    const percentage = Math.round((score / activeQuestions.length) * 100);
    
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 font-sans text-slate-800">
        <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-blue-600 text-white p-10 text-center relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-center mb-4">
                <Trophy className="w-16 h-16 text-yellow-300 drop-shadow-md" />
              </div>
              <h2 className="text-2xl font-bold mb-2 opacity-90">結果発表</h2>
              <div className="flex items-baseline justify-center gap-2 my-6">
                <span className="text-7xl font-extrabold tracking-tighter drop-shadow-sm">{score}</span>
                <span className="text-2xl font-medium opacity-80">/ {activeQuestions.length}</span>
              </div>
              <div className={`inline-block px-6 py-2 rounded-full text-sm font-bold shadow-lg
                ${percentage >= 80 ? 'bg-white text-blue-600' : 'bg-blue-800 text-blue-100'}`}>
                正解率: {percentage}%
              </div>
            </div>
            {/* 装飾用背景円 */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            </div>
          </div>
          
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
              <CheckSquare className="w-5 h-5 text-slate-400" />
              <h3 className="font-bold text-slate-600">回答の振り返り</h3>
            </div>
            
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
              {activeQuestions.map((q, index) => {
                const isCorrect = selectedAnswers[q.id] === q.correctAnswer;
                return (
                  <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors">
                    <div className="flex-1 mr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-400">問{index + 1}</span>
                        <span className="bg-white border border-slate-200 text-slate-500 px-1.5 py-0.5 rounded text-[10px] whitespace-nowrap">
                          {q.title}
                        </span>
                      </div>
                      <span className="font-bold text-sm text-slate-700 line-clamp-1">{q.category}</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {isCorrect ? (
                        <div className="flex items-center text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                          <CheckCircle className="w-4 h-4 mr-1.5" />
                          <span className="text-xs font-bold">正解</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-red-500 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                          <AlertCircle className="w-4 h-4 mr-1.5" />
                          <span className="text-xs font-bold">不正解</span>
                        </div>
                      )}
                      
                      <button 
                        onClick={() => toggleReview(q.id)} 
                        className={`p-2 rounded-full transition-colors ${history[q.id]?.reviewNeeded ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:bg-slate-200'}`}
                        title="要復習リストに追加/解除"
                      >
                         <Bookmark className={`w-5 h-5 ${history[q.id]?.reviewNeeded ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="bg-slate-50 p-6 flex justify-center border-t border-slate-200">
            <button 
              onClick={() => setScreen('menu')} 
              className="group flex items-center justify-center bg-white text-slate-700 border-2 border-slate-200 hover:border-blue-600 hover:text-blue-600 font-bold py-3 px-8 rounded-full transition-all duration-300 w-full sm:w-auto shadow-sm hover:shadow-md"
            >
              <RotateCcw className="mr-2 h-5 w-5 group-hover:-rotate-180 transition-transform duration-500" /> 
              メニューに戻る
            </button>
          </div>
        </div>
      </div>
    );
  }
}