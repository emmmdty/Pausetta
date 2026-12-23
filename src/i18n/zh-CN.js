export default {
  app: {
    back: "返回",
    about: "关于",
    loadError: "无法加载设置：{error}",
    footerBuiltBy: "作者",
  },
  common: {
    dismiss: "关闭",
    saveError: "保存失败：{error}",
    loading: "加载中…",
  },
  options: {
    minutes: "{minutes} 分钟",
  },
  categories: {
    eye: {
      label: "护眼",
      description: "20-20-20 法则：每 20 分钟望向 20 英尺外 20 秒。",
      toast: {
        body: "望向 20 英尺（约 6 米）外，放松 20 秒。",
        cue: "慢慢眨眼，让眼部肌肉放松，直到倒计时结束",
        action: "完成",
      },
    },
    posture: {
      label: "坐姿检查",
      description: "提醒你留意当前姿势并调整一下。",
      toast: {
        body: "留意一下现在的姿势，稍微调整。",
        cue: "耳朵在肩膀正上方，双肩放松，屏幕略低于视线",
        action: "已调整",
      },
    },
    movement: {
      label: "活动一下",
      description: "站起来走动一两分钟。",
      toast: {
        body: "站起来活动一两分钟。",
        cue: "起身 90 秒——走一走、转转肩、伸个懒腰",
        action: "已起身",
      },
    },
    hydration: {
      label: "喝水",
      description: "提醒你喝点水。",
      toast: {
        body: "该喝点水了。",
        cue: "喝多喝少都算一杯，不用估量",
        action: "喝了一杯",
      },
    },
  },
  toast: {
    everyMinutes: "每 {minutes} 分钟",
    close: "关闭提醒",
    snooze: "推迟 {minutes} 分钟",
  },
  pause: {
    button: "暂停",
    pausedToday: "今天已暂停",
    pausedLeft: "已暂停 · 还剩 {time}",
    oneHour: "暂停 1 小时",
    today: "暂停到今天结束",
    resume: "恢复提醒",
    hours: "{hours} 小时",
    hoursMinutes: "{hours} 小时 {minutes} 分钟",
    minutes: "{minutes} 分钟",
  },
  settings: {
    reminders: "提醒",
    general: "通用",
    quietHours: {
      title: "静默时段",
      description: "在这些时段内自动暂停提醒。",
      from: "从",
      to: "到",
      startLabel: "静默开始时间",
      endLabel: "静默结束时间",
    },
    idlePause: {
      title: "离开时自动暂停",
      description: "当你离开电脑超过以下时间后暂停提醒",
      label: "离开时自动暂停",
      selectLabel: "判定离开的时长",
    },
    avoidInterruptions: {
      title: "避免打扰",
      description: "全屏应用、演示或通话进行时暂缓提醒。",
      label: "避免打扰",
    },
    launchOnLogin: {
      title: "开机自动启动",
      description: "登录系统后自动启动。",
      label: "开机自动启动",
    },
    sound: {
      title: "提醒声音",
      description: "提醒出现时播放提示音。",
      label: "提醒声音",
    },
    categoryRow: {
      intervalLabel: "{category}提醒间隔",
    },
  },
  records: {
    today: "今天",
    yesterday: "昨天",
    lastSevenDays: "最近 7 天",
    addGlass: "+1 杯",
    glass: "杯",
    glasses: "杯",
    error: "无法加载或更新记录：{error}",
    historyTooltip: "{category}：{count}",
  },
  about: {
    purpose: "在工作间隙，温和地提醒你照顾眼睛、姿势、活动和喝水。",
    version: "版本",
    license: "许可证",
    source: "源码",
    notePrivacy: "无需账号、无遥测、不联网，所有数据只留在你的电脑上。",
    noteMedical: "提醒间隔是基于现有研究的合理默认值，不构成医疗建议。",
  },
  onboarding: {
    step: "{current} / {total}",
    skip: "跳过",
    back: "上一步",
    next: "下一步",
    getStarted: "开始使用",
    goTo: "前往{title}",
    slides: {
      welcome: {
        title: "欢迎使用 Pausetta",
        body: "给每天长时间面对屏幕的你一个安静的小伙伴。它会不时提醒你照顾眼睛、姿势、活动和喝水，然后安静地退到一边。",
      },
      eye: {
        title: "护眼",
        body: "每 20 分钟，望向约 20 英尺（6 米）外的地方 20 秒。盯着屏幕会减少眨眼次数，让眼睛发干，也让负责聚焦的肌肉疲劳。",
        note: "具体数字尚无定论，但这个习惯几乎不花成本，值得坚持。",
      },
      posture: {
        title: "坐姿检查",
        body: "同一个姿势保持得越久，颈肩承受的负担越大。这条提醒让你留意坐姿并调整一下：耳朵在肩膀正上方，屏幕略低于视线。这比整天强撑一个“完美姿势”更有效。",
        note: "目前没有研究能确定最佳间隔，配合活动提醒效果更好。",
      },
      movement: {
        title: "活动一下",
        body: "每 30 到 60 分钟站起来，哪怕只站一两分钟，也与更低的心血管代谢风险和更少的肌肉骨骼不适相关。研究没有发现这会影响你的工作产出。",
        note: "这是本应用证据最充分的习惯，队列研究和工作场所试验都支持。",
      },
      hydration: {
        title: "喝水",
        body: "长时间专注工作时，很容易不知不觉轻度脱水。它会明显影响情绪和注意力，即使在做任务准确率测试时看不出来。",
        note: "规律喝水有充分依据，但也无需夸大它的作用。",
      },
    },
  },
};
