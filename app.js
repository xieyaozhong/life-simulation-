"use strict";

const STAT_LABELS = {
  logic: "邏輯",
  creativity: "創意",
  communication: "溝通",
  execution: "執行",
  business: "商業"
};
const STAT_KEYS = Object.keys(STAT_LABELS);
const BASE_STAT = 20;
const STORAGE_KEY = "life-simulator-v2";
const CURRENT_AGE = 33;

// 每個階段的起訖年齡，用來在履歷上推算年份（null 代表「至今」）
const STAGE_SPANS = [[10, 17], [18, 22], [21, 22], [23, 25], [26, 29], [30, null], [33, null]];

const ARCHETYPES = {
  "logic+creativity": { name: "創意工程師", line: "能用嚴謹的邏輯，把天馬行空的點子做成真的" },
  "logic+communication": { name: "知識轉譯者", line: "能把複雜的系統拆解清楚，講到每個人都聽得懂" },
  "logic+execution": { name: "系統建造者", line: "設計得出架構，也親手蓋得起來" },
  "logic+business": { name: "策略分析師", line: "能從數據與結構中看見別人忽略的機會" },
  "creativity+communication": { name: "故事型創作者", line: "擅長用作品與敘事打動人心" },
  "creativity+execution": { name: "作品型實踐家", line: "讓靈感不只停在腦中，而是穩定地化為作品" },
  "creativity+business": { name: "品牌主理人", line: "能讓獨特的風格成為被看見、被買單的價值" },
  "communication+execution": { name: "團隊推進者", line: "能讓一群人朝同一個方向前進，並把事情做完" },
  "communication+business": { name: "連結型開拓者", line: "擅長建立關係，再把關係變成新的機會" },
  "execution+business": { name: "營運實戰家", line: "能把想法落地成可以長期運轉的生意" }
};

const questions = [
  {
    stage: "童年｜興趣萌芽",
    title: "放學後，你最容易忘記時間的是什麼？",
    description: "最早期的投入，往往會成為日後能力樹的根。",
    choices: [
      {
        title: "拆東西、研究規則",
        text: "喜歡知道機器、遊戲或數學題為什麼能運作。",
        effects: { logic: 18, execution: 6 },
        education: "自主探索科學、數學與基礎程式邏輯",
        eduDetail: "從拆解玩具到解數學謎題，養成追問「為什麼」的習慣，並開始自學基礎程式。",
        keywords: ["好奇心", "系統思考"],
        track: "tech"
      },
      {
        title: "畫圖、寫故事",
        text: "習慣用圖像、文字與想像力整理內在世界。",
        effects: { creativity: 18, communication: 7 },
        education: "長期累積繪畫、敘事與視覺表達作品",
        eduDetail: "持續累積手繪、短篇故事與自製小誌，慢慢長出屬於自己的表達語彙。",
        keywords: ["敘事", "美感"],
        track: "creative"
      },
      {
        title: "帶大家一起玩",
        text: "擅長發起活動、協調意見，也常成為團體中心。",
        effects: { communication: 18, business: 7 },
        education: "參與社團與活動企劃，培養協作能力",
        eduDetail: "擔任班級與社團活動的發起人，學會協調不同意見，讓一群人一起完成一件事。",
        keywords: ["領導", "協作"],
        track: "people"
      },
      {
        title: "做小生意、交換物品",
        text: "很早就對價值、交換與怎麼讓人買單感到好奇。",
        effects: { business: 18, execution: 7 },
        education: "透過小型交易與企劃理解價值交換",
        eduDetail: "經營校園小攤與二手交換，第一次理解成本、定價與顧客真正想要什麼。",
        keywords: ["價值感", "行動力"],
        track: "business"
      }
    ]
  },
  {
    stage: "求學｜路徑選擇",
    title: "升學時，你會優先選擇哪種環境？",
    description: "教育不只是一張文憑，也會決定你接觸到的人與方法。",
    choices: [
      {
        title: "理工與資訊導向",
        text: "重視可驗證的知識、專題與解題能力。",
        effects: { logic: 14, execution: 8 },
        education: "資訊工程學程｜主修軟體開發與資料結構",
        eduDetail: "修習資料結構、演算法與軟體工程，畢業專題完成一套真的有人使用的系統。",
        skills: ["程式設計", "資料分析", "系統拆解"],
        track: "tech"
      },
      {
        title: "設計與藝術導向",
        text: "透過作品、視覺語言與創作方法建立專業。",
        effects: { creativity: 15, communication: 6 },
        education: "視覺傳達設計學程｜聚焦品牌、介面與敘事",
        eduDetail: "在品牌、介面與敘事課程中累積作品集，畢業展作品獲得業界的實際回饋。",
        skills: ["視覺設計", "UI/UX", "內容企劃"],
        track: "creative"
      },
      {
        title: "商管與社會導向",
        text: "理解市場、人群、組織與資源配置。",
        effects: { business: 14, communication: 8 },
        education: "企業管理學程｜專注行銷、策略與專案管理",
        eduDetail: "透過個案分析與企劃競賽，練習把市場洞察轉成可以執行的策略。",
        skills: ["市場分析", "專案管理", "簡報提案"],
        track: "business"
      },
      {
        title: "先工作，再決定",
        text: "以實際經驗交換方向感，邊做邊學。",
        effects: { execution: 16, communication: 5 },
        education: "實務導向自學路徑｜以線上課程與專案累積能力",
        eduDetail: "以線上課程搭配實際專案邊做邊學，建立快速上手陌生領域的方法。",
        skills: ["自我管理", "快速學習", "實務執行"],
        track: "practical"
      }
    ]
  },
  {
    stage: "技能｜能力投資",
    title: "你願意花一年，把哪一項能力練到能接案？",
    description: "能被市場辨識的技能，會開始改變你的人生選項。",
    choices: [
      {
        title: "網站與應用程式開發",
        text: "把想法轉成真正可以操作的工具。",
        effects: { logic: 12, execution: 12 },
        skills: ["JavaScript", "HTML/CSS", "Python", "產品原型"],
        experience: "完成多個互動網站與自動化工具原型",
        expDetail: "從需求訪談到上線，獨立完成多個網站與自動化工具，替使用者省下大量重複工作。",
        projectType: "app",
        track: "tech"
      },
      {
        title: "品牌與視覺設計",
        text: "建立一致的風格，讓內容被看見也被記住。",
        effects: { creativity: 14, communication: 8 },
        skills: ["品牌識別", "排版", "Figma", "視覺敘事"],
        experience: "為個人品牌與小型團隊完成視覺系統設計",
        expDetail: "為個人品牌與小團隊建立識別、排版規範與內容模板，讓對外形象終於一致。",
        projectType: "brand",
        track: "creative"
      },
      {
        title: "教學與知識轉譯",
        text: "把複雜概念說清楚，設計讓人真正學會的體驗。",
        effects: { communication: 14, creativity: 8 },
        skills: ["課程設計", "知識轉譯", "教學腳本", "學習體驗"],
        experience: "設計並測試多套互動教材與學習活動",
        expDetail: "設計工作坊與互動教材，依學員回饋反覆修正，讓學習成效可以被看見。",
        projectType: "education",
        track: "people"
      },
      {
        title: "銷售與商業企劃",
        text: "學會辨識需求、設計方案並推動成交。",
        effects: { business: 15, communication: 8 },
        skills: ["商業提案", "銷售溝通", "市場定位", "營運規劃"],
        experience: "協助小型專案完成定位、提案與客戶開發",
        expDetail: "協助小型團隊釐清定位、撰寫提案，並親自開發出第一批付費客戶。",
        projectType: "business",
        track: "business"
      }
    ]
  },
  {
    stage: "第一份工作｜起點",
    title: "第一份正式工作，你最在意什麼？",
    description: "第一站不會決定終點，但會建立你對職場的基本模型。",
    choices: [
      {
        title: "進入成熟公司打基礎",
        text: "學流程、品質標準與跨部門協作。",
        effects: { execution: 13, communication: 6 },
        experience: "專案執行專員｜成熟團隊的核心流程與跨部門專案",
        expDetail: "在成熟團隊中熟悉品質標準與跨部門流程，負責推動核心專案如期交付。",
        keywords: ["流程", "穩定成長"],
        role: "專案執行專員"
      },
      {
        title: "加入新創快速成長",
        text: "身兼多職，在高變動中快速累積實戰。",
        effects: { execution: 13, business: 9 },
        experience: "產品營運專員｜於新創團隊從零建立產品與營運",
        expDetail: "身兼產品與營運，從零建立流程與工具，陪團隊一起撐過快速成長期。",
        keywords: ["敏捷", "從零到一"],
        role: "產品營運專員"
      },
      {
        title: "自由接案累積作品",
        text: "直接面對客戶與市場，用成果換取下一個機會。",
        effects: { business: 10, creativity: 7, execution: 7 },
        experience: "自由工作者｜完成多項客製化專案",
        expDetail: "直接面對客戶需求，獨立完成報價、執行與交付，累積穩定的回頭客。",
        keywords: ["自主", "客戶導向"],
        role: "自由工作者"
      },
      {
        title: "進入教育或非營利領域",
        text: "把工作與影響力連在一起。",
        effects: { communication: 12, creativity: 6 },
        experience: "學習體驗企劃｜教育推廣專案與學習內容設計",
        expDetail: "規劃教育推廣活動與學習內容，把想創造的影響力落實到每一場活動。",
        keywords: ["影響力", "同理"],
        role: "學習體驗企劃"
      }
    ]
  },
  {
    stage: "轉折｜危機處理",
    title: "三年後，你遇到瓶頸，會怎麼做？",
    description: "真正拉開差距的，通常不是順境，而是你如何使用逆境。",
    choices: [
      {
        title: "進修，補齊專業深度",
        text: "系統化學習，取得更高階的技術或方法。",
        effects: { logic: 10, execution: 8 },
        education: "完成進階專業培訓與跨領域專題研究",
        eduDetail: "系統化補齊專業深度，完成跨領域專題，建立更扎實、可以傳授給別人的方法論。",
        keywords: ["深度", "長期主義"]
      },
      {
        title: "換環境，挑戰更大的題目",
        text: "用新的場域與責任逼自己升級。",
        effects: { execution: 11, communication: 7 },
        experience: "轉任高複雜度專案，承擔整合與交付責任",
        expDetail: "轉換到更複雜的專案場域，承擔整合與交付責任，第一次帶領跨職能團隊。",
        keywords: ["突破", "承擔"]
      },
      {
        title: "做自己的產品",
        text: "把累積的技能變成可被反覆使用的資產。",
        effects: { business: 12, creativity: 8 },
        experience: "發起個人產品計畫，完成驗證、迭代與上線",
        expDetail: "把累積的技能變成自己的產品，經歷市場驗證、多次迭代後正式上線。",
        projectType: "product",
        keywords: ["產品化", "複利"]
      },
      {
        title: "暫停，重新整理人生",
        text: "先恢復狀態，再重新定義成功。",
        effects: { creativity: 7, communication: 7, logic: 4 },
        education: "透過自主研究與生活實驗重新建立工作方法",
        eduDetail: "暫停全職工作，透過閱讀、旅行與生活實驗，重新整理工作方法與價值觀。",
        keywords: ["反思", "韌性"]
      }
    ]
  },
  {
    stage: "成熟期｜專業定位",
    title: "當你已經有能力，你想成為哪一種人？",
    description: "這個選擇會決定履歷上最突出的核心定位。",
    choices: [
      {
        title: "深度專家",
        text: "處理別人解不了的問題，建立方法與標準。",
        effects: { logic: 15, execution: 8 },
        role: "資深解決方案專家",
        experience: "資深解決方案專家｜主導關鍵問題診斷與標準制定",
        expDetail: "處理團隊最棘手的問題，建立方法、標準與架構，讓好的解法可以被複製。",
        skills: ["問題診斷", "架構設計", "品質標準"],
        keywords: ["專業深度"]
      },
      {
        title: "跨域整合者",
        text: "連接技術、設計、商業與人。",
        effects: { communication: 11, business: 8, creativity: 6 },
        role: "跨域產品經理",
        experience: "跨域產品經理｜整合技術、設計與商業需求",
        expDetail: "連接技術、設計與商業，把分散的需求整合成清楚的產品方向與路線圖。",
        skills: ["跨部門協作", "需求整合", "產品策略"],
        keywords: ["整合"]
      },
      {
        title: "創作者與品牌主理人",
        text: "持續產出作品，讓風格與價值被辨識。",
        effects: { creativity: 14, business: 7 },
        role: "創意總監／品牌主理人",
        experience: "創意總監／品牌主理人｜經營個人品牌與創作工作室",
        expDetail: "以穩定產出的作品建立風格與受眾，讓創作成為可以長期經營的事業。",
        skills: ["創意方向", "內容系統", "個人品牌"],
        keywords: ["風格", "持續輸出"]
      },
      {
        title: "教育者與帶領者",
        text: "把自己會的，變成別人也能掌握的方法。",
        effects: { communication: 14, execution: 6 },
        role: "課程設計師／團隊教練",
        experience: "課程設計師／團隊教練｜培育人才與建立知識系統",
        expDetail: "把自身經驗轉化為課程與帶領方法，培養下一批能獨當一面的人。",
        skills: ["人才培育", "引導設計", "知識系統化"],
        keywords: ["賦能", "傳承"]
      }
    ]
  },
  {
    stage: "現在｜人生作品",
    title: "最後，你希望別人怎麼記得你的工作？",
    description: "人生不是職稱集合，而是你反覆留下的價值。",
    choices: [
      {
        title: "把複雜問題變簡單",
        text: "建立清楚、可靠、可被使用的解法。",
        effects: { logic: 8, communication: 6 },
        keywords: ["清晰", "可靠"],
        legacy: "把複雜問題拆成清楚、可執行的方案"
      },
      {
        title: "創造讓人感動的作品",
        text: "讓美感、故事與體驗留在人心裡。",
        effects: { creativity: 10, communication: 4 },
        keywords: ["共鳴", "作品感"],
        legacy: "用作品建立情感連結與辨識度"
      },
      {
        title: "讓團隊與使用者都更好",
        text: "重視關係、合作與長期影響。",
        effects: { communication: 9, execution: 5 },
        keywords: ["共創", "長期影響"],
        legacy: "讓團隊與使用者在過程中一起成長"
      },
      {
        title: "把想法變成持續運轉的系統",
        text: "讓成果不只完成一次，而能持續產生價值。",
        effects: { business: 9, execution: 7 },
        keywords: ["系統化", "可持續"],
        legacy: "把想法轉化為可持續運作的產品與系統"
      }
    ]
  }
];

const projectLibrary = {
  app: {
    label: "INTERACTIVE PRODUCT",
    title: "PathOS 人生決策儀表板",
    description: "將人生選擇、能力成長與目標拆解成可視化儀表板，支援情境模擬與決策紀錄。",
    stack: ["JavaScript", "UI Prototype", "Data Model"],
    result: "完成可操作原型與 7 階段互動流程"
  },
  brand: {
    label: "BRAND SYSTEM",
    title: "Afterglow 個人品牌系統",
    description: "從品牌定位、視覺語言到內容模板，建立一套可以持續輸出的個人創作系統。",
    stack: ["Branding", "Figma", "Visual Storytelling"],
    result: "建立 12 組視覺模板與完整識別規範"
  },
  education: {
    label: "LEARNING EXPERIENCE",
    title: "Zero Fear 數學學習地圖",
    description: "以情境、圖像與即時回饋重新設計基礎數學學習流程，降低挫折與認知負荷。",
    stack: ["Instructional Design", "UX", "Content System"],
    result: "完成三章教材原型與學習回饋設計"
  },
  business: {
    label: "BUSINESS DESIGN",
    title: "Micro Studio 接案營運模型",
    description: "為個人工作室建立服務包、報價、客戶旅程與專案追蹤系統，提升成交與交付效率。",
    stack: ["Business Model", "Sales", "Operations"],
    result: "設計 3 種服務方案與標準化交付流程"
  },
  product: {
    label: "INDEPENDENT PRODUCT",
    title: "Spark Lab 創作者工具箱",
    description: "整合靈感管理、作品進度與公開展示，讓個人創作能從零散輸出轉為持續運作。",
    stack: ["Product Strategy", "Prototype", "Validation"],
    result: "完成 MVP、測試腳本與迭代路線圖"
  }
};

const state = createState();
let viewingShared = false;
let toastTimer = null;

const byId = (id) => document.getElementById(id);
const els = {
  playerName: byId("playerName"),
  lifeGoal: byId("lifeGoal"),
  statusName: byId("statusName"),
  statusTitle: byId("statusTitle"),
  avatar: byId("avatar"),
  stageLabel: byId("stageLabel"),
  stats: byId("stats"),
  progressBar: byId("progressBar"),
  progressText: byId("progressText"),
  choicePanel: byId("choicePanel"),
  introScreen: byId("introScreen"),
  questionScreen: byId("questionScreen"),
  resultScreen: byId("resultScreen"),
  questionNumber: byId("questionNumber"),
  questionStage: byId("questionStage"),
  questionTitle: byId("questionTitle"),
  questionDescription: byId("questionDescription"),
  choices: byId("choices"),
  backBtn: byId("backBtn"),
  resultEyebrow: byId("resultEyebrow"),
  archetypeName: byId("archetypeName"),
  archetypeLine: byId("archetypeLine"),
  pathRecap: byId("pathRecap"),
  restartInlineBtn: byId("restartInlineBtn"),
  outputSection: byId("outputSection"),
  contactFields: [...document.querySelectorAll("[data-contact]")],
  toast: byId("toast")
};
const statRows = {};

function createState() {
  return {
    started: false,
    picks: [],
    stats: Object.fromEntries(STAT_KEYS.map((key) => [key, BASE_STAT])),
    education: [],
    experience: [],
    skills: [],
    keywords: [],
    tracks: [],
    projectTypes: [],
    roles: [],
    legacy: ""
  };
}

const unique = (values) => [...new Set(values.filter(Boolean))];
const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const isComplete = () => state.picks.length >= questions.length;
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const playerName = () => els.playerName.value.trim() || "無名旅人";
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 狀態：由選擇序列重建，讓「上一題」、存檔與分享都可靠 ---------- */

function rebuild(picks) {
  const next = createState();
  next.started = state.started || picks.length > 0;
  picks.forEach((choiceIndex, stageIndex) => {
    const choice = questions[stageIndex]?.choices[choiceIndex];
    if (choice) applyChoice(next, choice, stageIndex);
  });
  next.picks = picks.slice(0, questions.length);
  Object.assign(state, next);
}

function applyChoice(target, choice, stageIndex) {
  Object.entries(choice.effects || {}).forEach(([key, value]) => {
    target.stats[key] = clamp(target.stats[key] + value);
  });
  const [from, to] = STAGE_SPANS[stageIndex];
  if (choice.education) target.education.push({ title: choice.education, detail: choice.eduDetail, from, to });
  if (choice.experience) target.experience.push({ title: choice.experience, detail: choice.expDetail, from, to });
  if (choice.skills) target.skills.push(...choice.skills);
  if (choice.keywords) target.keywords.push(...choice.keywords);
  if (choice.track) target.tracks.push(choice.track);
  if (choice.projectType) target.projectTypes.push(choice.projectType);
  if (choice.role) target.roles.push(choice.role);
  if (choice.legacy) target.legacy = choice.legacy;
}

function dominantStats() {
  return Object.entries(state.stats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key]) => key);
}

function currentArchetype() {
  const topTwo = dominantStats().slice(0, 2).sort((a, b) => STAT_KEYS.indexOf(a) - STAT_KEYS.indexOf(b));
  return ARCHETYPES[topTwo.join("+")] || { name: "全能探索者", line: "在不同能力之間自在切換" };
}

function dominantTrack() {
  const counts = state.tracks.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "practical";
}

/* ---------- 存檔與分享 ---------- */

function saveProgress() {
  if (viewingShared) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      name: els.playerName.value,
      goal: els.lifeGoal.selectedIndex,
      started: state.started,
      picks: state.picks,
      contact: Object.fromEntries(els.contactFields.map((el) => [el.dataset.contact, el.textContent.trim()]))
    }));
  } catch (error) {
    console.warn("無法儲存進度：", error);
  }
}

function validPicks(picks) {
  return Array.isArray(picks)
    && picks.length <= questions.length
    && picks.every((value, index) => Number.isInteger(value) && value >= 0 && value < questions[index].choices.length);
}

function restoreProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return;
    if (typeof saved.name === "string") els.playerName.value = saved.name.slice(0, 20);
    if (Number.isInteger(saved.goal) && saved.goal >= 0 && saved.goal < els.lifeGoal.options.length) els.lifeGoal.selectedIndex = saved.goal;
    if (saved.contact) els.contactFields.forEach((el) => { el.textContent = String(saved.contact[el.dataset.contact] || "").slice(0, 80); });
    state.started = Boolean(saved.started);
    if (validPicks(saved.picks)) rebuild(saved.picks);
  } catch (error) {
    console.warn("無法讀取進度：", error);
  }
}

function readSharedPath() {
  const params = new URLSearchParams(location.hash.slice(1));
  const raw = params.get("p") || "";
  if (!/^\d+$/.test(raw) || raw.length !== questions.length) return null;
  const picks = [...raw].map(Number);
  if (!validPicks(picks)) return null;
  const goal = Number(params.get("g"));
  return {
    picks,
    name: (params.get("n") || "").slice(0, 20),
    goal: Number.isInteger(goal) && goal >= 0 && goal < els.lifeGoal.options.length ? goal : 0
  };
}

function leaveSharedView() {
  if (!viewingShared) return;
  viewingShared = false;
  history.replaceState(null, "", location.pathname + location.search);
  els.resultEyebrow.textContent = "模擬完成";
  els.restartInlineBtn.textContent = "再玩一次";
}

function shareUrl() {
  const params = new URLSearchParams({ p: state.picks.join(""), n: playerName(), g: String(els.lifeGoal.selectedIndex) });
  return `${location.origin}${location.pathname}#${params.toString()}`;
}

async function shareResult() {
  const url = shareUrl();
  const text = `我在人生模擬器走出了「${currentArchetype().name}」的人生路徑，你會走到哪裡？`;
  if (navigator.share) {
    try {
      await navigator.share({ title: "人生模擬器", text, url });
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast("分享連結已複製，貼給朋友就能看到這條人生。");
  } catch {
    window.prompt("複製這個連結分享給朋友：", url);
  }
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600);
}

/* ---------- 畫面 ---------- */

function showScreen(target) {
  [els.introScreen, els.questionScreen, els.resultScreen].forEach((el) => el.classList.remove("active"));
  target.classList.add("active");
}

function initStats() {
  els.stats.replaceChildren();
  Object.entries(STAT_LABELS).forEach(([key, label]) => {
    const row = document.createElement("div");
    row.className = "stat-row";
    row.innerHTML = `
      <div class="stat-label"><span>${label}<em class="stat-gain" aria-hidden="true"></em></span><strong>${BASE_STAT}</strong></div>
      <div class="stat-track"><div class="stat-fill" style="width:${BASE_STAT}%"></div></div>`;
    els.stats.appendChild(row);
    statRows[key] = {
      value: row.querySelector("strong"),
      fill: row.querySelector(".stat-fill"),
      gain: row.querySelector(".stat-gain")
    };
  });
}

function renderStats(gains = {}) {
  STAT_KEYS.forEach((key) => {
    const value = clamp(state.stats[key]);
    const row = statRows[key];
    row.value.textContent = value;
    row.fill.style.width = `${value}%`;
    if (gains[key] > 0) {
      row.gain.textContent = `+${gains[key]}`;
      row.gain.classList.remove("show");
      void row.gain.offsetWidth;
      row.gain.classList.add("show");
    }
  });
}

function updateIdentity() {
  const name = playerName();
  els.statusName.textContent = name;
  els.statusTitle.textContent = state.roles[state.roles.length - 1] || els.lifeGoal.value || "尚未定義的人生";
  els.avatar.textContent = [...name][0] || "旅";
}

function updateProgress() {
  const done = state.picks.length;
  els.progressBar.style.width = `${Math.round((done / questions.length) * 100)}%`;
  els.progressText.textContent = `${done} / ${questions.length}`;
  if (isComplete()) els.stageLabel.textContent = "完成";
  else if (!state.started) els.stageLabel.textContent = "序章";
}

function renderQuestion() {
  const index = state.picks.length;
  const q = questions[index];
  els.questionNumber.textContent = String(index + 1).padStart(2, "0");
  els.questionStage.textContent = q.stage;
  els.questionTitle.textContent = q.title;
  els.questionDescription.textContent = q.description;
  els.stageLabel.textContent = q.stage.split("｜")[0];
  els.backBtn.hidden = index === 0;
  els.choices.replaceChildren();

  q.choices.forEach((choice, choiceIndex) => {
    const effects = Object.entries(choice.effects || {})
      .map(([key, value]) => `${STAT_LABELS[key]} +${value}`)
      .join(" · ");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-card";
    button.setAttribute("aria-keyshortcuts", String(choiceIndex + 1));
    button.innerHTML = `
      <i class="choice-key" aria-hidden="true">${choiceIndex + 1}</i>
      <strong>${escapeHtml(choice.title)}</strong>
      <span>${escapeHtml(choice.text)}</span>
      <span class="choice-effects">${escapeHtml(effects)}</span>`;
    button.addEventListener("click", () => choose(choiceIndex));
    els.choices.appendChild(button);
  });

  els.questionScreen.classList.remove("swap");
  void els.questionScreen.offsetWidth;
  els.questionScreen.classList.add("swap");
  updateProgress();
}

function keepChoicePanelInView() {
  const rect = els.choicePanel.getBoundingClientRect();
  if (rect.top < 0) els.choicePanel.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

function renderResultScreen() {
  const archetype = currentArchetype();
  els.archetypeName.textContent = archetype.name;
  els.archetypeLine.textContent = `${archetype.line}。`;
  els.pathRecap.replaceChildren(...state.picks.map((choiceIndex, stageIndex) => {
    const li = document.createElement("li");
    const stage = document.createElement("span");
    stage.textContent = questions[stageIndex].stage.split("｜")[0];
    const choice = document.createElement("strong");
    choice.textContent = questions[stageIndex].choices[choiceIndex].title;
    li.append(stage, choice);
    return li;
  }));
  updateProgress();
  showScreen(els.resultScreen);
}

/* ---------- 互動 ---------- */

function choose(choiceIndex) {
  if (isComplete()) return;
  leaveSharedView();
  const before = { ...state.stats };
  state.started = true;
  rebuild([...state.picks, choiceIndex]);
  const gains = Object.fromEntries(STAT_KEYS.map((key) => [key, state.stats[key] - before[key]]));
  renderStats(gains);
  updateIdentity();
  saveProgress();

  if (isComplete()) renderResultScreen();
  else renderQuestion();
  keepChoicePanelInView();
}

function goBack() {
  if (state.picks.length === 0) return;
  leaveSharedView();
  rebuild(state.picks.slice(0, -1));
  els.outputSection.classList.add("hidden");
  renderStats();
  updateIdentity();
  showScreen(els.questionScreen);
  renderQuestion();
  saveProgress();
  keepChoicePanelInView();
}

function startGame() {
  leaveSharedView();
  state.started = true;
  showScreen(els.questionScreen);
  renderQuestion();
  saveProgress();
}

function resetGame() {
  const wasShared = viewingShared;
  leaveSharedView();
  if (wasShared) {
    // 看完朋友的分享後「換我來玩」：換回自己的角色設定
    els.playerName.value = els.playerName.defaultValue;
    els.lifeGoal.selectedIndex = 0;
    restoreProgress();
  }
  state.started = false;
  rebuild([]);
  els.outputSection.classList.add("hidden");
  showScreen(els.introScreen);
  renderStats();
  updateIdentity();
  updateProgress();
  saveProgress();
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/* ---------- 履歷與作品集 ---------- */

function buildSummary(name, headline, archetype) {
  const [first, second, third] = dominantStats().map((key) => STAT_LABELS[key]);
  const traits = unique(state.keywords).slice(0, 4).join("、") || "持續學習與主動實踐";
  const legacy = state.legacy || "把想法轉化為具體成果";
  return `${name} 是一位「${archetype.name}」型的${headline}，以${first}、${second}與${third}為核心能力，${archetype.line}。經歷橫跨自主學習、專案實作與跨領域協作，能從定義問題一路推進到交付成果。職涯關鍵字是${traits}；最希望留下的工作價值，是能${legacy}。`;
}

function timelineHtml(items, fallback) {
  const baseYear = new Date().getFullYear() - CURRENT_AGE;
  const seen = new Set();
  const cleaned = items.filter((item) => !seen.has(item.title) && seen.add(item.title));
  if (!cleaned.length) cleaned.push(fallback);
  return cleaned
    .slice()
    .reverse()
    .map((item) => {
      const range = `${baseYear + item.from} — ${item.to === null ? "至今" : baseYear + item.to}`;
      return `
        <div class="resume-item">
          <div class="resume-item-top"><strong class="editable">${escapeHtml(item.title)}</strong><time>${range}</time></div>
          <p class="editable">${escapeHtml(item.detail)}</p>
        </div>`;
    })
    .join("");
}

function fallbackProjects(track) {
  const map = {
    tech: ["app", "product", "education"],
    creative: ["brand", "product", "app"],
    business: ["business", "product", "brand"],
    people: ["education", "brand", "business"],
    practical: ["app", "business", "product"]
  };
  return map[track] || map.practical;
}

function generateProjects() {
  const projectKeys = unique([...state.projectTypes, ...fallbackProjects(dominantTrack())]).slice(0, 3);
  return projectKeys.map((key, index) => {
    const p = projectLibrary[key];
    return `
      <article class="project-card project-${key}">
        <div class="project-cover">
          <span>0${index + 1} / ${p.label}</span>
          <strong>${escapeHtml(p.title)}</strong>
        </div>
        <div class="project-body">
          <p>${escapeHtml(p.description)}</p>
          <div class="project-meta">${p.stack.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>
          <div class="project-result">${escapeHtml(p.result)}</div>
        </div>
      </article>`;
  }).join("");
}

function makeEditable(root) {
  root.querySelectorAll(".editable").forEach((el) => {
    try {
      el.contentEditable = "plaintext-only";
    } catch {
      el.contentEditable = "true";
    }
    el.spellcheck = false;
  });
}

function generateResume() {
  const name = playerName();
  const goal = els.lifeGoal.value;
  const headline = state.roles[state.roles.length - 1] || goal;
  const archetype = currentArchetype();
  const allSkills = unique([
    ...state.skills,
    ...dominantStats().map((key) => `${STAT_LABELS[key]}導向`),
    "專案推進",
    "問題解決"
  ]).slice(0, 10);
  const keywords = unique([archetype.name, ...state.keywords, goal, "持續學習"]).slice(0, 10);

  byId("resumeName").textContent = name;
  byId("resumeHeadline").textContent = headline === goal ? headline : `${headline}｜${goal}`;
  byId("resumeSummary").textContent = buildSummary(name, headline, archetype);
  byId("educationList").innerHTML = timelineHtml(state.education, { title: "自主學習與跨領域專題實作", detail: "以實作與反思累積方法，建立可以轉移到不同題目的學習能力。", from: 18, to: 22 });
  byId("experienceList").innerHTML = timelineHtml(state.experience, { title: "個人專案與團隊協作", detail: "負責問題拆解、執行推進與成果整理，將模糊需求轉化為具體交付。", from: 23, to: null });
  byId("skillTags").innerHTML = allSkills.map((skill) => `<span>${escapeHtml(skill)}</span>`).join("");
  byId("keywordTags").innerHTML = keywords.map((word) => `<span>${escapeHtml(word)}</span>`).join("");
  byId("resumeStats").innerHTML = Object.entries(STAT_LABELS).map(([key, label]) => `
    <div class="resume-stat-row">
      <span>${label}</span>
      <div class="resume-stat-track"><i style="width:${state.stats[key]}%"></i></div>
      <strong>${state.stats[key]}</strong>
    </div>`).join("");
  byId("portfolioGrid").innerHTML = generateProjects();
  makeEditable(byId("resumeSheet"));

  els.outputSection.classList.remove("hidden");
  setTimeout(() => els.outputSection.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" }), 80);
}

function exportData() {
  const archetype = isComplete() ? currentArchetype() : null;
  const payload = {
    name: playerName(),
    goal: els.lifeGoal.value,
    generatedAt: new Date().toISOString(),
    completed: isComplete(),
    archetype: archetype?.name || null,
    path: state.picks.map((choiceIndex, stageIndex) => ({
      stage: questions[stageIndex].stage,
      question: questions[stageIndex].title,
      choice: questions[stageIndex].choices[choiceIndex].title
    })),
    stats: { ...state.stats },
    roles: state.roles,
    education: state.education,
    experience: state.experience,
    skills: unique(state.skills),
    keywords: unique(state.keywords),
    legacy: state.legacy,
    shareUrl: isComplete() ? shareUrl() : null
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `life-simulator-${playerName()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/* ---------- 事件 ---------- */

function isTypingTarget(target) {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

function bindEvents() {
  byId("startBtn").addEventListener("click", startGame);
  byId("resetBtn").addEventListener("click", resetGame);
  els.restartInlineBtn.addEventListener("click", resetGame);
  els.backBtn.addEventListener("click", goBack);
  byId("backFromResultBtn").addEventListener("click", goBack);
  byId("viewResumeBtn").addEventListener("click", generateResume);
  byId("printBtn").addEventListener("click", () => window.print());
  byId("shareBtn").addEventListener("click", shareResult);
  byId("exportBtn").addEventListener("click", exportData);

  els.playerName.addEventListener("input", () => { updateIdentity(); saveProgress(); });
  els.lifeGoal.addEventListener("change", () => { updateIdentity(); saveProgress(); });
  els.contactFields.forEach((el) => el.addEventListener("input", saveProgress));

  byId("resumeSheet").addEventListener("keydown", (event) => {
    const singleLine = event.target.closest?.("[data-single-line]");
    if (singleLine && event.key === "Enter") {
      event.preventDefault();
      singleLine.blur();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return;
    if (!els.questionScreen.classList.contains("active")) return;
    const number = Number(event.key);
    if (number >= 1 && number <= questions[state.picks.length]?.choices.length) {
      event.preventDefault();
      choose(number - 1);
    }
  });
}

function init() {
  initStats();
  makeEditable(byId("resumeSheet"));
  bindEvents();

  const shared = readSharedPath();
  if (shared) {
    viewingShared = true;
    if (shared.name) els.playerName.value = shared.name;
    els.lifeGoal.selectedIndex = shared.goal;
    rebuild(shared.picks);
    els.resultEyebrow.textContent = "朋友分享的人生路徑";
    els.restartInlineBtn.textContent = "換我來玩";
  } else {
    restoreProgress();
  }

  renderStats();
  updateIdentity();
  updateProgress();

  if (isComplete()) {
    renderResultScreen();
    if (viewingShared) generateResume();
  } else if (state.started) {
    showScreen(els.questionScreen);
    renderQuestion();
  }
}

init();
