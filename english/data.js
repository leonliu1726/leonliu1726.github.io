// 英语道场 · 内容（每节喂招后由 Claude 更新；只加不删，改动写在 version）
window.DOJO = {
  version: "2026-12-26 · 第六版（我的课：喂招并进道场）",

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

  // 我的课：每节喂招的记录（新的一课加在最前面，旧的不删）
  // script = 本课主持稿的 title；fixes = 本课新记的弱词卡 id；test = 下次先考
  lessons: [
    {
      id: "L1", date: "12/19", title: "第一课 · 开场白", script: "开场白",
      points: "定腔：GA 标准美音。开场白过关。要点：节奏、停顿、快慢。irrelevant 后停半拍出笑点；being human 放慢加重音，结在这里，后面不加尾巴。",
      weak: [
        "uh / you know / okay 填空多：想不出来就停一拍，不出声",
        "话没想好就开口、说半截改口：先想好整句再说",
        "搭配不地道：irrelevant to，live and breathe tech",
        "太正式：朋友聚会说 Hey friends，不说 Ladies and gentlemen",
        "结尾加尾巴：说完最有力的词就停"
      ],
      fixes: ["f01", "f02", "f03", "f04", "f05", "f06", "f07", "f08", "f09", "f10"],
      four: ["f01", "f02", "f03", "f04"],
      homework: [
        { id: "h1", t: "不看稿背出开场白" },
        { id: "h2", t: "记住四个改法：Hey friends / Thanks for coming / irrelevant to / live and breathe tech" },
        { id: "h3", t: "学 Pompeo 的声音：胸腔发声、声音压低、句尾往下落、想说 uh 的地方停一拍" },
        { id: "h4", t: "用手机录一遍开场白，自己听一遍" }
      ],
      next: { title: "第二招：介绍嘉宾", t: "介绍一位做 AI 的朋友。先跟读示范稿，下节课换成你的真人真事。", script: "介绍嘉宾" }
    }
  ],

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
    },
    {
      title: "介绍嘉宾（示范稿，下节课换成你的真人真事）",
      lines: [
        { en: "Now, a friend I trust.", mark: "NOW, ‖ a FRIEND I TRUST.", tip: "短句开场，停一拍，让大家把注意力转过来。" },
        { en: "Kevin builds AI agents at a startup in Palo Alto.", mark: "KEVin builds A-I AGents ‖ at a startup in Palo ALto.", tip: "名字、做什么、在哪里，一句说完。" },
        { en: "He teaches machines to think... and he still calls his mom every Sunday.", mark: "He teaches MAchines to THINK ‖ … and he still calls his MOM ‖ every SUNday.", tip: "前半句讲成就，停半拍，后半句讲人情味。" },
        { en: "Please welcome Kevin.", mark: "Please WELcome ‖ KEVin.", tip: "名字最后说，声音往上提，然后带头鼓掌。" }
      ]
    }
  ],


  // 名家与科技大佬：视频来自官方来源，台词只摘短句（核对过原文）
  // kind: "news" = 最近的科技讲话（每周更新，新的放最前面）；"classic" = 名家演讲（跟读模仿用）
  talks: [
    {
      id: "t2026-12-13-amodei", kind: "news", date: "2026-12-13",
      who: "Dario Amodei（Anthropic CEO）", title: "60 Minutes 专访：AI 越来越快，连造它的人也没完全弄懂",
      intro: "12 月 13 日，CBS《60 Minutes》主持人 Ross Douthat 专访做 Claude 的公司 Anthropic 的 CEO Dario Amodei。他讲了三件事：AI 进步会越滚越快；这些模型更像「长」出来的，人还没完全弄懂它们怎么工作；美国必须领先中国。听这一段，你同时拿到 AI 一线掌门人最新的说法。",
      keys: [["snowball", "滚雪球，越滚越大"], ["stay ahead of", "保持领先"], ["grow vs. design", "长出来 vs. 设计出来"]],
      video: { type: "link", url: "https://www.cbsnews.com/video/dario-amodei-anthropic-ai-60-minutes-video-2026-12-13/", label: "在 CBS 官网看原片" },
      src: "https://www.cbsnews.com/news/anthropic-ceo-dario-amodei-on-promises-and-perils-of-ai-60-minutes-transcript/",
      lines: [
        { en: "It's a little bit more like growing a plant than it is like designing a bridge.", zh: "这有点像种一棵植物，而不像设计一座桥。" },
        { en: "We don't know how they work, right?", zh: "我们并不知道它们是怎么运作的，对吧？" },
        { en: "This thing really starts to snowball where the faster a thing is, the faster it makes the next thing.", zh: "这东西会像滚雪球：一样东西越快，它造出下一样东西就越快。" },
        { en: "I absolutely believe that we have to stay ahead of China.", zh: "我绝对相信，我们必须领先中国。" }
      ]
    },
    {
      id: "c-pompeo-2020", kind: "classic", date: "2020-07-23",
      who: "Mike Pompeo（时任美国国务卿）", title: "尼克松图书馆演讲：Communist China and the Free World's Future",
      intro: "2020 年 7 月 23 日，蓬佩奥在加州尼克松总统图书馆发表对华政策演讲。你的声音榜样：低沉、轻松、句子短、有穿透力。跟读时学他句尾往下落、重音落在关键词上。",
      keys: [["distrust and verify", "不信任，并且要核实（反用里根的 trust but verify）"], ["triumph over", "战胜"], ["tyranny", "暴政"]],
      video: { type: "yt", id: "ieGNIQ3TOAo", label: "PBS NewsHour 官方视频" },
      src: "https://www.pbs.org/newshour/world/watch-pompeo-declares-u-s-engagement-with-china-a-failure-at-nixon-library-speech",
      lines: [
        { en: "When it comes to the CCP, I say we must distrust and verify.", zh: "对中共，我说我们必须不信任，并且要核实。", mark: "When it comes to the C-C-P, ‖ I say we must DIStrust ‖ and VERify." },
        { en: "The free world must triumph over this new tyranny.", zh: "自由世界必须战胜这种新的暴政。", mark: "The FREE world ‖ must TRIUMPH ‖ over this new TYranny." }
      ]
    },
    {
      id: "c-jobs-2005", kind: "classic", date: "2005-06-12",
      who: "Steve Jobs", title: "斯坦福毕业典礼演讲：三个故事",
      intro: "2005 年斯坦福毕业典礼，乔布斯讲了三个故事：把点连成线、爱与失去、死亡。语速慢，用词简单，停顿清楚，是练美音跟读最好的材料之一。",
      keys: [["connect the dots", "把点连成线"], ["no big deal", "没什么大不了"], ["stay hungry", "保持饥渴，求知若饥"]],
      video: { type: "yt", id: "jiHZqamCD8c", label: "Steve Jobs Archive 官方视频" },
      src: "https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says",
      lines: [
        { en: "Today I want to tell you three stories from my life.", zh: "今天我想讲我人生中的三个故事。", mark: "TOday ‖ I want to tell you THREE STOries ‖ from my LIFE." },
        { en: "That's it. No big deal. Just three stories.", zh: "就这些。没什么大不了。就三个故事。", mark: "That's IT. ‖ No big DEAL. ‖ Just three STOries." },
        { en: "Again, you can't connect the dots looking forward.", zh: "再说一遍，往前看，你没法把点连成线。", mark: "aGAIN, ‖ you CAN'T connect the DOTS ‖ looking FORward." },
        { en: "Your time is limited, so don't waste it living someone else's life.", zh: "你的时间有限，别浪费在过别人的人生上。", mark: "Your TIME is LIMited, ‖ so don't WASTE it ‖ living someone ELSE'S life." },
        { en: "Stay hungry. Stay foolish.", zh: "求知若饥，虚心若愚。", mark: "Stay HUNGry. ‖ Stay FOOLish." }
      ]
    },
    {
      id: "c-obama-2017", kind: "classic", date: "2017-01-10",
      who: "Barack Obama", title: "芝加哥告别演讲",
      intro: "2017 年 1 月 10 日，奥巴马在芝加哥发表告别演讲。他的停顿和节奏是教科书级：短句、留白、重音清楚。主持时最值得学。",
      keys: [["buckle", "（压力下）弯曲、垮掉"], ["give in to", "屈服于"], ["in real life", "在现实生活里"]],
      video: { type: "yt", id: "QDyjUIsD-wQ", label: "奥巴马白宫档案官方视频" },
      src: "https://obamawhitehouse.archives.gov/the-press-office/2017/01/10/remarks-president-farewell-address",
      lines: [
        { en: "If you're tired of arguing with strangers on the Internet, try talking with one of them in real life.", zh: "如果你吵网上的陌生人吵累了，就试试在现实里跟其中一个聊聊。", mark: "If you're TIRED of arguing with STRANgers on the INternet, ‖ try TALKing with one of them ‖ in REAL life." },
        { en: "Democracy can buckle when we give in to fear.", zh: "当我们向恐惧屈服时，民主就会垮。", mark: "deMOCracy can BUCKle ‖ when we give in to FEAR." },
        { en: "Yes, we can.", zh: "是的，我们能。", mark: "YES, ‖ we CAN." }
      ]
    }
  ],
  // 即兴接招：硅谷听众可能问的问题，ans 是示范答法（结论一句、理由一句、收尾一句）
  impromptu: [
    { q: "What brings you to Silicon Valley?", ans: "I came to listen. The future is being built right here. I want to see it with my own eyes." },
    { q: "Why does a poet care about AI?", ans: "Poets have always asked what it means to be human. AI makes that question urgent. So this is my job now." },
    { q: "What's one thing AI will never replace?", ans: "Presence. A machine can write a poem, but it can't sit with you at dinner. That still matters." },
    { q: "How is the AI scene in China different from here?", ans: "China moves fast on open models and cheap deployment. America leads at the frontier. The two sides should keep talking." },
    { q: "Tell us about your poetry society.", ans: "We started as a small circle in 2017. Now we meet almost every month in Toronto. Poetry, history, and good friends." },
    { q: "Is AI good or bad for democracy?", ans: "It depends on who holds the keys. AI can inform citizens, or it can watch them. That choice is ours." },
    { q: "What did twenty years in trade teach you?", ans: "Trust is the real currency. Contracts help, but people buy from people. That's true in AI too." },
    { q: "What should we read to understand AI?", ans: "Start with history, not tech. Read about the printing press. Every big tool changes who holds power." }
  ]
};
