/* 内容层 · 全局文案（= 未来后台 CMS 可改可下架）
   每条内容带 id 与 status（on 上架 / off 下架），页面只渲染 on */
window.NGZ = window.NGZ || {};

NGZ.data = NGZ.data || {};

NGZ.data.contents = {
  /* 首页 */
  home: {
    greetMorning: { id: 'g1', status: 'on', text: '早安。今天也请先照顾好自己。' },
    greetAfternoon: { id: 'g2', status: 'on', text: '午安。忙了这么久，喝口水，歇一歇。' },
    greetEvening: { id: 'g3', status: 'on', text: '晚上好。白天的情绪，不必带进梦里。' },
    greetNight: { id: 'g4', status: 'on', text: '夜深了。还没睡的话，我在这里陪你。' },
    dailyQuotes: [
      { id: 'q1', status: 'on', text: '你的感受，不需要任何人批准才算数。' },
      { id: 'q2', status: 'on', text: '先站稳自己，再决定走向谁。' },
      { id: 'q3', status: 'on', text: '委屈说出来就轻了一半，写下来就看清了一半。' },
      { id: 'q4', status: 'on', text: '不回消息也是一种回答，不解释也是一种体面。' },
      { id: 'q5', status: 'on', text: '你反复纠结的，往往不是爱，是不甘心。' },
      { id: 'q6', status: 'on', text: '慢慢来，伤口结痂的速度，本来就不该被催促。' },
      { id: 'q7', status: 'on', text: '好的关系让你更安静，坏的关系让你更喧嚣。' }
    ],
    modulesIntro: {
      rescue: { id: 'm1', status: 'on', name: '情绪急救屋', desc: '此刻难受，先来这里' },
      growth: { id: 'm2', status: 'on', name: '自愈成长馆', desc: '每天一点点，把自己养回来' },
      decide: { id: 'm3', status: 'on', name: '决策辅助箱', desc: '纠结的事，帮你算清楚' },
      community: { id: 'm4', status: 'on', name: '疗愈陪伴', desc: '线上倾听 · 线下疗愈' }
    }
  },

  /* 情绪自测分级结果：轻度 / 中度 / 重度 */
  quizResults: {
    light: {
      id: 'r-light', status: 'on',
      level: 'light', levelName: '轻度内耗',
      title: '你只是有点累了',
      summary: '你的情绪还在自己兜得住的范围里，只是最近消耗多、补给少。不需要硬扛，也不必自责，做一点小小的补给就会好起来。',
      comfortText: [
        '现在的你，像一台电量 30% 的手机——不是坏了，只是该充电了。',
        '今晚试试这三件小事：\n· 把让你烦的事写下来，写完撕掉或锁进树洞\n· 洗一个比平时久一点的热水澡\n· 睡前对自己说：今天我已经尽力了',
        '内耗不是软弱，是你在乎。但在乎别人之前，记得先在乎自己。'
      ],
      audio: { id: 'a1', status: 'on', name: '三分钟呼吸安定', audioUrl: '', tone: 'calm' }
    },
    mid: {
      id: 'r-mid', status: 'on',
      level: 'mid', levelName: '中度焦虑',
      title: '你绷得有点紧了',
      summary: '这段时间你承受的压力，已经超过了日常能消化的量。你需要的不是「想开点」，而是认真地被接住一次——先被这个小程序接住，也可以被真人接住。',
      comfortText: [
        '先跟我做一件事：把手放在胸口，感受三次完整的呼吸。\n吸气——你活着。\n呼气——这一刻是安全的。',
        '你反复想的那件事，90% 不会发生；剩下 10% 发生了，你也应付得来。你过去已经应付了那么多，不是吗？',
        '建议你现在做两件事：\n· 去「情绪树洞」把整件事原原本本写下来，不许删改，写完再看一遍\n· 今晚 23 点前放下手机，焦虑在深夜会被放大三倍',
        '如果这种紧绷持续两周以上，来「疗愈陪伴」约一次倾听或咨询，被专业地接住，不丢人。'
      ],
      audio: { id: 'a2', status: 'on', name: '颂钵安定引导 · 八分钟', audioUrl: '', tone: 'bowl' }
    },
    high: {
      id: 'r-high', status: 'on',
      level: 'high', levelName: '重度情绪崩溃',
      title: '先停下来，你已经在硬撑了',
      summary: '你现在的状态，不是「矫情」，是情绪系统已经过载报警。请把「马上解决所有问题」这个念头先放下——此刻唯一的任务，是让你自己安全地落地。',
      comfortText: [
        '看到这里就够了，先别滑走。\n跟着我做：双脚踩地，说出你眼前能看到的 5 样东西。\n你在这里。此刻是安全的。事情可以等，你先喘口气。',
        '崩溃不是失败，是你撑了太久、太用力了。会哭就哭出来，眼泪是身体在帮你排毒，不丢人。',
        '今晚请答应我三件事：\n· 不做任何重大决定（分手、辞职、拉黑，全部留到 48 小时后）\n· 不给任何人发长消息（想说的先写进树洞，晾一晚再决定）\n· 找一个真人说话——朋友、家人，或来约一次线上倾听',
        '如果出现了伤害自己的念头，请立刻拨打全国心理援助热线，或联系你身边最信任的人。你很重要，这句话不是客套。'
      ],
      audio: { id: 'a3', status: 'on', name: '情绪落地 · 身体扫描引导', audioUrl: '', tone: 'ground' }
    }
  },

  /* 断联计时器 · 每日正向暗示（按天数轮换） */
  noContactQuotes: [
    { id: 'n1', status: 'on', text: '第 1 天最难，你已经做到了。' },
    { id: 'n2', status: 'on', text: '不联系，不是输，是把主动权拿回来。' },
    { id: 'n3', status: 'on', text: '你想联系的不是他，是那个被回应的自己。' },
    { id: 'n4', status: 'on', text: '思念会涨潮，也会退潮，你只要别在涨潮时发消息。' },
    { id: 'n5', status: 'on', text: '今天把注意力放回自己身上：吃一顿好的，睡一个整觉。' },
    { id: 'n6', status: 'on', text: '沉默不是空白，是你的心在重新归位。' },
    { id: 'n7', status: 'on', text: '一周了。你看，没有谁离不开谁。' },
    { id: 'n8', status: 'on', text: '你忍住没发的每一条消息，都变成了自尊的存款。' },
    { id: 'n9', status: 'on', text: '真正属于你的，不会因为你的安静而走丢。' },
    { id: 'n10', status: 'on', text: '断联的意义不是等他回头，是等你自己回来。' }
  ],

  /* 情绪树洞 */
  treehole: {
    guide: { id: 't1', status: 'on', text: '这里只有你能看到。把拉扯、委屈、不甘心原原本本写下来，不用体面，不用逻辑，写完系统会帮你提炼出你真正的委屈点。' },
    placeholder: { id: 't2', status: 'on', text: '今天发生了什么？你忍下了什么？你真正想要的是什么……' },
    insightIntro: { id: 't3', status: 'on', text: '从你最近的记录里，我帮你看到了这些反复出现的委屈：' }
  },

  /* 课程空位（模块二，预留框架） */
  courses: [
    { id: 'c1', status: 'on', name: '情绪止损自愈体系', desc: '识别消耗源 · 切断反刍 · 重建内在秩序', state: 'coming' },
    { id: 'c2', status: 'on', name: '低内耗人格塑造体系', desc: '减少自我攻击 · 钝感力训练 · 稳定自我评价', state: 'coming' },
    { id: 'c3', status: 'on', name: '人际关系边界课程体系', desc: '说不的能力 · 拒绝内疚 · 清爽的关系距离', state: 'coming' },
    { id: 'c4', status: 'on', name: '独处内核稳定课程体系', desc: '享受独处 · 自我供给 · 不把情绪寄托给任何人', state: 'coming' }
  ],

  /* 自我价值手册 */
  valueBook: {
    intro: { id: 'vb1', status: 'on', text: '这些句子全部来自你的打卡。你看，支撑你的从来不是谁的回应，而是你自己一天天的坚持。' },
    empty: { id: 'vb2', status: 'on', text: '完成第一次打卡后，这里会开始积累属于你的自我肯定。' }
  },

  /* 边界清单 */
  boundaries: {
    intro: { id: 'b0', status: 'on', text: '逐条对照，勾选「我做到了」。没做到的那些，就是你内耗的入口。' },
    groups: [
      {
        id: 'bg1', status: 'on', name: '情感边界',
        items: [
          { id: 'bi1', status: 'on', text: '不秒回让我不舒服的消息' },
          { id: 'bi2', status: 'on', text: '不为对方的情绪负全责' },
          { id: 'bi3', status: 'on', text: '不查手机、不试探、不自我折磨' },
          { id: 'bi4', status: 'on', text: '吵架不翻旧账，分手不纠缠' },
          { id: 'bi5', status: 'on', text: '保留自己的社交圈和独处时间' }
        ]
      },
      {
        id: 'bg2', status: 'on', name: '职场边界',
        items: [
          { id: 'bi6', status: 'on', text: '下班后的工作消息，第二天再回' },
          { id: 'bi7', status: 'on', text: '不替别人的失误背锅' },
          { id: 'bi8', status: 'on', text: '拒绝时只说结论，不过度解释' },
          { id: 'bi9', status: 'on', text: '不把领导的评价等同于自我价值' }
        ]
      },
      {
        id: 'bg3', status: 'on', name: '人际边界',
        items: [
          { id: 'bi10', status: 'on', text: '不想去的局，可以只说「不方便」' },
          { id: 'bi11', status: 'on', text: '不打听隐私，也不交代自己的全部' },
          { id: 'bi12', status: 'on', text: '借钱、帮忙量力而行，敢说「这次不行」' },
          { id: 'bi13', status: 'on', text: '远离让我长期自我怀疑的人' }
        ]
      }
    ]
  },

  /* 通用 */
  common: {
    appName: { id: 'cm1', status: 'on', text: '内观坐标' },
    slogan: { id: 'cm2', status: 'on', text: '看清情绪的坐标，找回自己的方向' },
    crisisTip: { id: 'cm3', status: 'on', text: '如果你正经历强烈的痛苦或有伤害自己的念头，请立即拨打全国心理援助热线 12356，或联系你最信任的人。' }
  }
};
