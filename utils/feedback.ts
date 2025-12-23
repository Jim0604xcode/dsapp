import { Language } from '@/lib/i18n/resources';

const feedbackMessages: Record<string, Record<Language, string>> = {
  '-10': {
    zh_hk:
      '你似乎非常低落，請一定要好好照顧自己，必要時尋求親友或專業協助，你值得被關心。',
    zh_hans:
      '你似乎非常低落，请一定要好好照顾自己，必要时寻求亲友或专业协助，你值得被关心。',
    en: 'You seem to be feeling extremely down. Please take good care of yourself and seek support from friends or professionals if needed. You deserve care.',
  },
  '-9': {
    zh_hk: '最近情緒很低迷，別壓抑自己的感受，適時表達出來會讓你舒服一些。',
    zh_hans: '最近情绪很低迷，别压抑自己的感受，适时表达出来会让你舒服一些。',
    en: "Your mood is quite low lately. Don't bottle up your feelings—expressing them might help you feel better.",
  },
  '-8': {
    zh_hk: '看得出你正經歷困難，請相信自己有能力度過難關，慢慢來沒關係。',
    zh_hans: '看得出你正经历困难，请相信自己有能力度过难关，慢慢来没关系。',
    en: "It's clear you're going through a tough time. Trust that you have the strength to get through it—take it one step at a time.",
  },
  '-7': {
    zh_hk: '這段時間可能有些壓力，記得給自己一些喘息的空間，別太苛責自己。',
    zh_hans: '这段时间可能有些压力，记得给自己一些喘息的空间，别太苛责自己。',
    en: "You might be under some pressure lately. Remember to give yourself a break and don't be too hard on yourself.",
  },
  '-6': {
    zh_hk: '情緒有些低落，試著做些讓自己放鬆的事情，慢慢調整心情。',
    zh_hans: '情绪有些低落，试着做些让自己放松的事情，慢慢调整心情。',
    en: 'Feeling a bit down? Try to do something relaxing and give yourself time to adjust.',
  },
  '-5': {
    zh_hk: '最近心情不太好，適當休息一下，給自己一點溫柔。',
    zh_hans: '最近心情不太好，适当休息一下，给自己一点温柔。',
    en: "Your mood isn't great lately. Take a break and be gentle with yourself.",
  },
  '-4': {
    zh_hk: '情緒有些低迷，找個信任的人聊聊，或許會有幫助。',
    zh_hans: '情绪有些低迷，找个信任的人聊聊，或许会有帮助。',
    en: 'Feeling a bit low? Talking to someone you trust might help.',
  },
  '-3': {
    zh_hk: '心情有點悶，做些自己喜歡的事，讓自己開心一下吧。',
    zh_hans: '心情有点闷，做些自己喜欢的事，让自己开心一下吧。',
    en: 'Feeling a bit blue? Do something you enjoy to lift your spirits.',
  },
  '-2': {
    zh_hk: '情緒稍微有點低落，適時調整步調，給自己一點空間。',
    zh_hans: '情绪稍微有点低落，适时调整步调，给自己一点空间。',
    en: 'Slightly down? Adjust your pace and give yourself some space.',
  },
  '-1': {
    zh_hk: '心情有點不穩，深呼吸，慢慢來，一切都會好起來。',
    zh_hans: '心情有点不稳，深呼吸，慢慢来，一切都会好起来。',
    en: 'Mood a bit unstable? Take a deep breath and go slow—things will get better.',
  },
  '0': {
    zh_hk: '情緒平穩，繼續保持，適時關心自己的感受。',
    zh_hans: '情绪平稳，继续保持，适时关心自己的感受。',
    en: 'Your mood is stable. Keep it up and check in with yourself regularly.',
  },
  '1': {
    zh_hk: '心情還不錯，繼續保持這份平靜與穩定。',
    zh_hans: '心情还不错，继续保持这份平静与稳定。',
    en: "You're feeling alright. Maintain this calm and stability.",
  },
  '2': {
    zh_hk: '情緒有點正向，做些讓自己開心的事，享受這份好心情。',
    zh_hans: '情绪有点正向，做些让自己开心的事，享受这份好心情。',
    en: 'Feeling a bit positive? Do things you enjoy and savor the good mood.',
  },
  '3': {
    zh_hk: '心情不錯，繼續保持，讓快樂延續下去。',
    zh_hans: '心情不错，继续保持，让快乐延续下去。',
    en: 'Good mood! Keep it up and let the happiness continue.',
  },
  '4': {
    zh_hk: '最近心情蠻好，分享這份快樂給身邊的人吧。',
    zh_hans: '最近心情挺好，分享这份快乐给身边的人吧。',
    en: "You're in a good mood. Share this happiness with those around you.",
  },
  '5': {
    zh_hk: '心情愉快，保持這份正能量，繼續前進。',
    zh_hans: '心情愉快，保持这份正能量，继续前进。',
    en: 'Feeling happy! Keep up the positive energy and move forward.',
  },
  '6': {
    zh_hk: '情緒高昂，做自己喜歡的事，享受每一天。',
    zh_hans: '情绪高昂，做自己喜欢的事，享受每一天。',
    en: "You're in high spirits. Do what you love and enjoy each day.",
  },
  '7': {
    zh_hk: '最近很有活力，繼續保持，感染身邊的人。',
    zh_hans: '最近很有活力，继续保持，感染身边的人。',
    en: "You're energetic lately! Keep it up and inspire those around you.",
  },
  '8': {
    zh_hk: '心情非常好，充滿正能量，繼續享受這份快樂。',
    zh_hans: '心情非常好，充满正能量，继续享受这份快乐。',
    en: "You're feeling great and full of positivity. Keep enjoying this happiness.",
  },
  '9': {
    zh_hk: '情緒非常高昂，人生充滿希望，繼續追尋夢想。',
    zh_hans: '情绪非常高昂，人生充满希望，继续追寻梦想。',
    en: 'Your mood is soaring and life feels full of hope. Keep chasing your dreams.',
  },
  '10': {
    zh_hk: '你現在非常快樂，這份幸福值得珍惜，願你一直保持這樣的好心情！',
    zh_hans: '你现在非常快乐，这份幸福值得珍惜，愿你一直保持这样的好心情！',
    en: "You're extremely happy right now. Cherish this joy and may you always feel this way!",
  },
};

const timeBasedGreetings: Record<
  'morning' | 'afternoon' | 'night',
  Record<Language, string>
> = {
  morning: {
    zh_hk: '早晨，祝你有美好的一天！有開心或難過的事嗎？我們一起記下來吧！',
    zh_hans: '早上好，祝你有美好的一天！有开心或难过的事吗？我们一起记下来吧！',
    en: "Good morning! Hope you have a wonderful day. Anything happy or sad to share? Let's write it down together!",
  },
  afternoon: {
    zh_hk: '下午好，今天過得怎樣？記錄一下你的心情吧！',
    zh_hans: '下午好，今天过得怎样？记录一下你的心情吧！',
    en: "Good afternoon! How's your day? Record your feelings here!",
  },
  night: {
    zh_hk: '晚安，辛苦了！睡前記下今天的心情，讓回憶更完整。',
    zh_hans: '晚安，辛苦了！睡前记下今天的心情，让回忆更完整。',
    en: "Good night! You've worked hard. Write down your feelings before bed for a complete memory.",
  },
};

function getTimePeriod(): 'morning' | 'afternoon' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'night';
}

export function getTimeBasedSubtitle(lang: Language = 'zh_hk'): string {
  const period = getTimePeriod();
  return (
    timeBasedGreetings[period][lang] || timeBasedGreetings[period]['zh_hk']
  );
}

export function getFeedbackMessage(
  value: number,
  lang: Language | undefined,
): string {
  const clamped = Math.max(-10, Math.min(10, Math.round(value)));
  const messages = feedbackMessages[String(clamped)];
  const _lang = lang || 'en';
  if (!messages) return '';
  return messages[_lang] ? messages[_lang] : '平常的一天地渡過';
}
