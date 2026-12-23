export default {
  app: {
    back: "Back",
    about: "About",
    loadError: "Couldn't load settings: {error}",
    footerBuiltBy: "Built by",
  },
  common: {
    dismiss: "Dismiss",
    saveError: "Couldn't save your change: {error}",
    loading: "Loading…",
  },
  options: {
    minutes: "{minutes} min",
  },
  categories: {
    eye: {
      label: "Eye care",
      description: "20-20-20 rule — look 20 feet away for 20 seconds.",
      toast: {
        body: "Look 20 feet away for 20 seconds.",
        cue: "Blink slowly and let your eyes soften while it runs",
        action: "Done",
      },
    },
    posture: {
      label: "Posture check",
      description: "A quick nudge to notice your position and shift it.",
      toast: {
        body: "Notice your position and shift it.",
        cue: "Ears over shoulders, shoulders relaxed, screen just below eye level",
        action: "Posture reset",
      },
    },
    movement: {
      label: "Movement break",
      description: "Stand up and move for a minute or two.",
      toast: {
        body: "Stand up and move for a minute or two.",
        cue: "90 seconds on your feet — walk, roll your shoulders, stretch",
        action: "I'm up",
      },
    },
    hydration: {
      label: "Hydration",
      description: "A reminder to drink some water.",
      toast: {
        body: "Time to drink some water.",
        cue: "Any amount counts as one glass — no need to measure",
        action: "Drank a glass",
      },
    },
  },
  toast: {
    everyMinutes: "Every {minutes} min",
    close: "Close reminder",
    snooze: "Snooze {minutes} min",
  },
  pause: {
    button: "Pause",
    pausedToday: "Paused for today",
    pausedLeft: "Paused · {time} left",
    oneHour: "Pause for 1 hour",
    today: "Pause for today",
    resume: "Resume",
    hours: "{hours} hr",
    hoursMinutes: "{hours} hr {minutes} min",
    minutes: "{minutes} min",
  },
  settings: {
    reminders: "Reminders",
    general: "General",
    quietHours: {
      title: "Quiet hours",
      description: "Pause reminders automatically during these hours.",
      from: "From",
      to: "to",
      startLabel: "Quiet hours start",
      endLabel: "Quiet hours end",
    },
    idlePause: {
      title: "Auto-pause when idle",
      description: "Pauses reminders when you step away, after",
      label: "Auto-pause when idle",
      selectLabel: "Idle time before pausing",
    },
    avoidInterruptions: {
      title: "Avoid interruptions",
      description: "Hold reminders while a full-screen app, presentation, or call is active.",
      label: "Avoid interruptions",
    },
    launchOnLogin: {
      title: "Launch on login",
      description: "Start automatically when you sign in.",
      label: "Launch on login",
    },
    sound: {
      title: "Notification sound",
      description: "Play a sound when a reminder appears.",
      label: "Notification sound",
    },
    categoryRow: {
      intervalLabel: "{category} interval",
    },
  },
  records: {
    today: "Today",
    yesterday: "Yesterday",
    lastSevenDays: "Last 7 days",
    addGlass: "+1 glass",
    glass: "glass",
    glasses: "glasses",
    error: "Couldn't load or update records: {error}",
    historyTooltip: "{category}: {count}",
  },
  about: {
    purpose:
      "Gentle reminders to look after your eyes, posture, movement, and hydration while you work.",
    version: "Version",
    license: "License",
    source: "Source",
    notePrivacy: "No account, no telemetry, no network. Everything stays on your machine.",
    noteMedical:
      "Intervals are sensible defaults based on available research, not medical advice.",
  },
  onboarding: {
    step: "{current} of {total}",
    skip: "Skip",
    back: "Back",
    next: "Next",
    getStarted: "Get started",
    goTo: "Go to {title}",
    slides: {
      welcome: {
        title: "Welcome to Pausetta",
        body: "A quiet companion for anyone who sits at a screen all day. Every so often it nudges you to look after your eyes, posture, movement, and hydration, then gets out of the way.",
      },
      eye: {
        title: "Eye care",
        body: "Every 20 minutes, look at something about 20 feet away for 20 seconds. Screen work cuts how often you blink, which dries your eyes out and tires the muscles that focus them.",
        note: "The exact numbers aren't settled by research, but the habit costs nothing and is worth keeping.",
      },
      posture: {
        title: "Posture check",
        body: "The longer you hold one position, the more it loads your neck and shoulders. This is a nudge to notice where you're sitting and reset it: ears over shoulders, screen just below eye level. That works better than trying to hold one perfect posture all day.",
        note: "No study pins down the right interval for this. It works best alongside movement breaks.",
      },
      movement: {
        title: "Movement break",
        body: "Standing up every 30 to 60 minutes, even for a minute or two, is linked to lower cardiometabolic risk and less musculoskeletal discomfort. Studies find no measurable cost to how much you get done.",
        note: "The best supported habit in this app, across cohort studies and workplace trials alike.",
      },
      hydration: {
        title: "Hydration",
        body: "It's easy to drift into mild dehydration during a long stretch of focused work. It measurably affects mood and concentration, even when it doesn't show up in tests of task accuracy.",
        note: "A steady glass of water is well justified by the evidence, without overselling it.",
      },
    },
  },
};
