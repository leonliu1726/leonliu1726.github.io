// 喂招道场 · 内容（每节喂招后由 Claude 更新；只加不删，改动写在 version）
window.DOJO = {
  version: "2026-12-24 · 第一节",

  // 弱词→强词：front 是旧说法，back 是强说法，say 是整句示范（会朗读）
  fixes: [
    { id: "f01", front: "Ladies and gentlemen", ctx: "朋友聚会开场", back: "Hey friends", say: "Hey friends, great to see you.", note: "朋友场合不用太正式的称呼。" },
    { id: "f02", front: "Thank you very much for all of you to come", ctx: "感谢到场", back: "Thanks for coming.", say: "Thanks for coming.", note: "三个词说完，干净有力。" },
    { id: "f03", front: "irrelevant with", ctx: "搭配", back: "irrelevant to", say: "That's completely irrelevant to tech.", note: "irrelevant 后面跟 to。" },
    { id: "f04", front: "live and breathe in the tech environment", ctx: "说对方的行业", back: "live and breathe tech", say: "You live and breathe tech every day.", note: "live and breathe 直接跟名词。" },
    { id: "f05", front: "all the day", ctx: "整天", back: "all day", say: "I was coding all day.", note: "all day 中间不加 the。" },
    { id: "f06", front: "a human beings", ctx: "做人这件事", back: "being human", say: "Let's talk about being human.", note: "being human 讲的是做人；a human being 是一个人。" },
    { id: "f07", front: "today… tonight…（同一场混用）", ctx: "晚上的活动", back: "tonight", say: "So tonight, let's talk.", note: "一场活动只用一个时间词。" },
    { id: "f08", front: "an-THRO-po-lo-gy", ctx: "重音", back: "an-thro-PO-lo-gy", say: "anthropology", note: "重音在 po。" },
    { id: "f09", front: "uh / you know / okay", ctx: "想不出来时", back: "停一拍，不出声", say: "", note: "停半秒比 uh 更有力，听众会等你。" },
    { id: "f10", front: "说完再加一句尾巴", ctx: "收尾", back: "结在最有力的词上", say: "Being human.", note: "说完 being human 就停，不补话。" }
  ],

  // 词汇：会进入今日卡和听音辨词。ipa 是标准美音（GA）
  words: [
    { id: "w01", w: "irrelevant", ipa: "/ɪˈrɛləvənt/", zh: "无关的", ex: "That's completely irrelevant to tech." },
    { id: "w02", w: "relevant", ipa: "/ˈrɛləvənt/", zh: "相关的", ex: "Is this relevant to your work?" },
    { id: "w03", w: "anthropology", ipa: "/ˌænθrəˈpɑːlədʒi/", zh: "人类学", ex: "She studied anthropology at Stanford." },
    { id: "w04", w: "breathe", ipa: "/briːð/", zh: "呼吸（动词）", ex: "You live and breathe tech." },
    { id: "w05", w: "breath", ipa: "/brɛθ/", zh: "一口气（名词）", ex: "Take a deep breath." },
    { id: "w06", w: "live", ipa: "/lɪv/", zh: "生活，住", ex: "Where do you live?" },
    { id: "w07", w: "leave", ipa: "/liːv/", zh: "离开", ex: "Please don't leave early." },
    { id: "w08", w: "human", ipa: "/ˈhjuːmən/", zh: "人；人的", ex: "Let's talk about being human." },
    { id: "w09", w: "humane", ipa: "/hjuːˈmeɪn/", zh: "人道的", ex: "We need a humane approach." },
    { id: "w10", w: "alignment", ipa: "/əˈlaɪnmənt/", zh: "对齐（AI 与人的价值一致）", ex: "AI alignment is still unsolved." },
    { id: "w11", w: "compute", ipa: "/kəmˈpjuːt/", zh: "算力", ex: "Compute is the new oil." },
    { id: "w12", w: "commute", ipa: "/kəˈmjuːt/", zh: "通勤", ex: "My commute takes an hour." },
    { id: "w13", w: "agent", ipa: "/ˈeɪdʒənt/", zh: "智能体；代理人", ex: "An AI agent booked my flight." },
    { id: "w14", w: "urgent", ipa: "/ˈɝːdʒənt/", zh: "紧急的", ex: "It's urgent." },
    { id: "w15", w: "recursive", ipa: "/rɪˈkɝːsɪv/", zh: "递归的", ex: "Recursive self-improvement could change everything." },
    { id: "w16", w: "sovereignty", ipa: "/ˈsɑːvrənti/", zh: "主权", ex: "Every country wants AI sovereignty." },
    { id: "w17", w: "governance", ipa: "/ˈɡʌvɚnəns/", zh: "治理", ex: "AI governance is a global question." },
    { id: "w18", w: "consciousness", ipa: "/ˈkɑːnʃəsnəs/", zh: "意识", ex: "Can a machine have consciousness?" },
    { id: "w19", w: "rationality", ipa: "/ˌræʃəˈnæləti/", zh: "理性", ex: "Is a language model capable of rationality?" },
    { id: "w20", w: "spirituality", ipa: "/ˌspɪrɪtʃuˈæləti/", zh: "灵性", ex: "Spirituality is missing from the AI debate." },
    { id: "w21", w: "autocracy", ipa: "/ɔːˈtɑːkrəsi/", zh: "专制", ex: "AI could make autocracy more stable." },
    { id: "w22", w: "democracy", ipa: "/dɪˈmɑːkrəsi/", zh: "民主", ex: "Democracy needs informed citizens." },
    { id: "w23", w: "penetrating", ipa: "/ˈpɛnəˌtreɪtɪŋ/", zh: "有穿透力的", ex: "He has a deep, penetrating voice." }
  ],

  // 听音辨词时优先放在一起考的「易混词」
  pairs: [["breathe", "breath"], ["live", "leave"], ["human", "humane"], ["compute", "commute"], ["agent", "urgent"], ["relevant", "irrelevant"], ["autocracy", "democracy"]],

  // 主持稿：mark 里 ‖ 表示停顿，大写表示重音
  scripts: [
    {
      title: "开场白",
      lines: [
        { en: "Hey friends, great to see you.", mark: "Hey FRIENDS, ‖ great to SEE you.", tip: "轻松，胸腔发声，句尾往下落。" },
        { en: "You live and breathe tech every day.", mark: "You live and BREATHE tech ‖ every DAY.", tip: "breathe 结尾是 /ð/，舌尖轻碰上牙。" },
        { en: "So tonight, let's talk about something completely irrelevant... to tech.", mark: "So TONIGHT, ‖ let's talk about something completely irRELevant ‖ … to TECH.", tip: "irrelevant 后停半拍，等笑声。" },
        { en: "Being human.", mark: "BEING ‖ HUman.", tip: "放慢加重，说完就停，不加尾巴。" }
      ]
    }
  ]
};
