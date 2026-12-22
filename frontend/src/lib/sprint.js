import { addDays } from "./planner.js";
const digits = "零一二三四五六七八九";
function number(s) {
  if (!s) return 0;
  if (Number.isFinite(+s)) return +s;
  s = s.replaceAll("兩", "二");
  if (s.includes("十")) {
    const [a, b] = s.split("十");
    return (a ? digits.indexOf(a) : 1) * 10 + (b ? digits.indexOf(b) : 0);
  }
  return digits.indexOf(s);
}

function readingSession(minutes) {
  const preview = Math.min(10, Math.max(1, Math.floor(minutes / 10)));
  const selfTest = Math.min(20, Math.max(1, Math.floor(minutes / 6)));
  let remaining = minutes - preview - selfTest;
  const steps = [
    `${preview} 分鐘翻過章節標題，圈出必讀範圍，寫下讀完要能回答的問題`,
  ];
  const activities = [
    "讀最不熟的一節，每讀完一段就合書，用一句話重述重點",
    "讀下一個重點，挑一個課本例子，自己重做並解釋步驟",
    "不看筆記練習，核對答案，再回讀答不出來的段落",
  ];
  let block = 0;
  while (remaining > 0) {
    const study = Math.min(remaining, 45);
    steps.push(`${study} 分鐘${activities[block % activities.length]}`);
    remaining -= study;
    block++;
    if (remaining > 0) {
      const rest = Math.min(5, remaining);
      steps.push(`休息 ${rest} 分鐘`);
      remaining -= rest;
    }
  }
  steps.push(`${selfTest} 分鐘合書回答開頭的問題，核對答案，記下還要補的地方`);
  return steps;
}

export function readingSessionForSlides(budget, material) {
  if (!budget?.short || !material) return null;
  const pages = material.pages.flatMap((text, index) =>
    text.trim()
      ? [
          {
            number: material.firstPage + index,
            title: text.split("\n")[0].trim().slice(0, 60),
          },
        ]
      : [],
  );
  if (!pages.length) return null;
  const steps = budget.dailySteps[0];
  const work = steps.slice(1, -1).filter((step) => !step.startsWith("休息"));
  const readingBlocks = Math.max(1, work.length - 1);
  let block = 0;
  const readingSteps = steps.map((step, index) => {
    if (index === 0 || index === steps.length - 1 || step.startsWith("休息"))
      return step;
    const minutes = step.match(/^\d+/)[0];
    if (block === readingBlocks) {
      return `${minutes} 分鐘闔上簡報，用選取頁面的例子做一題，再對照原頁訂正`;
    }
    const from = Math.floor((block * pages.length) / readingBlocks);
    const to = Math.max(
      from,
      Math.floor(((block + 1) * pages.length) / readingBlocks) - 1,
    );
    const first = pages[from],
      last = pages[to];
    const pageLabel =
      from === to
        ? `第 ${first.number} 頁`
        : `第 ${first.number}–${last.number} 頁`;
    block++;
    return `${minutes} 分鐘讀${pageLabel}，從「${first.title}」開始，讀完用自己的話說明重點`;
  });
  return { minutes: budget.minutes, steps: readingSteps };
}

export function sprint(input, context) {
  const s = input
    .normalize("NFKC")
    .replace(/\s/g, "")
    .replace(/個半小時/g, "小時半")
    .replace(/半個小時/g, "30分鐘")
    .replaceAll("半小時", "30分鐘")
    .replace(/個小時/g, "小時");
  const quantity = "(?:\\d+(?:\\.\\d+)?|[一二兩三四五六七八九十]+)";
  const read = (text, unit) =>
    number(text.match(new RegExp(`(${quantity})${unit}`))?.[1]);
  const d = read(s, "天") || read(s, "日") || (s.includes("一週") ? 7 : 0);
  const interval = `${quantity}(?:小時(?:半|又?${quantity}分鐘)?|分鐘)`;
  // A separate break or self-test is part of the deadline, not extra time.
  const timeBudget =
    s.match(new RegExp(`(${interval})以?內`))?.[1] ??
    s.match(new RegExp(interval))?.[0] ??
    "";
  const duration =
    read(timeBudget, "小時") * 60 +
    read(timeBudget, "分鐘") +
    (timeBudget.endsWith("半") ? 30 : 0);
  if (!d && !duration) return null;
  const days = d || 1;
  const total = d && !/每天|每日|一天能|一天可/.test(s);
  const minutes = duration
    ? total
      ? Math.floor(duration / days)
      : duration
    : 60;
  if (
    !Number.isInteger(days) ||
    days > 7 ||
    !Number.isInteger(minutes) ||
    minutes < 3 ||
    minutes > 480
  )
    return null;
  const namedCourse = [...context.availableCourseNames]
    .sort((a, b) => b.length - a.length)
    .find((name) => s.includes(name.normalize("NFKC")));
  const subject = namedCourse || "本次複習";
  const dailySteps = [];
  const lines = [
    subject +
      " · " +
      (days > 1 ? days + " 天，每天 " : d ? "今天 " : "接下來 ") +
      minutes +
      " 分鐘" +
      (!duration ? "（暫估，可再指定每天時數）" : ""),
  ];
  for (let day = 1; day <= days; day++) {
    if (!d) {
      const steps = readingSession(minutes);
      dailySteps.push(steps);
      lines.push(steps.join(" → "));
      break;
    }
    const first = Math.max(1, Math.floor(minutes * 0.15)),
      last = Math.max(1, Math.floor(minutes * 0.2));
    let left = minutes - first - last;
    const steps = [
      first +
        " 分鐘閉書列出" +
        (day === 1 ? "最不熟的考點" : "昨天的錯題與解法"),
    ];
    while (left > 0) {
      const block = Math.min(45, left);
      steps.push(
        block +
          " 分鐘" +
          (steps.length > 1
            ? "重做錯題，寫下解題步驟"
            : day === days
              ? "限時做題，對答案標錯因"
              : day === 1
                ? "對照筆記補盲點，自己舉例"
                : "重做錯題，再換題型練習"),
      );
      left -= block;
      if (left >= 10) {
        steps.push("休息 5 分鐘");
        left -= 5;
      }
    }
    steps.push(last + " 分鐘不看筆記講解一題，圈出卡住的步驟");
    dailySteps.push(steps);
    lines.push((days > 1 ? "第 " + day + " 天 · " : "") + steps.join(" → "));
  }
  const draft =
    d &&
    context.currentDate &&
    context.availableCourseNames.length > 0 &&
    (minutes * days) % 30 === 0
      ? {
          courseName: namedCourse || null,
          finishBy: addDays(context.currentDate, days - 1),
          examDate: null,
          dailyLimitMinutes: minutes,
          hours: (minutes * days) / 60,
          sessionHours: Math.min(
            context.sessionHours,
            minutes >= 120 ? 2 : minutes >= 90 ? 1.5 : 1,
          ),
          allowedPeriods: context.allowedPeriods,
        }
      : null;
  return {
    heading: lines[0],
    dailySteps,
    text: lines.join("\n"),
    days,
    minutes,
    short: !d,
    draft,
  };
}
