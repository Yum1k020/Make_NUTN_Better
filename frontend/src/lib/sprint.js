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
export function sprint(input, context) {
  const s = input
    .normalize("NFKC")
    .replace(/\s/g, "")
    .replaceAll("半小時", "30分鐘")
    .replace(/個小時/g, "小時");
  const read = (unit) =>
    number(
      s.match(
        new RegExp("(\\d+(?:\\.\\d+)?|[一二兩三四五六七八九十]+)" + unit),
      )?.[1],
    );
  const d = read("天") || read("日") || (s.includes("一週") ? 7 : 0);
  const duration =
    read("小時") * 60 + read("分鐘") + (s.includes("小時半") ? 30 : 0);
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
      (days > 1 ? days + " 天，每天 " : "今天 ") +
      minutes +
      " 分鐘" +
      (!duration ? "（暫估，可再指定每天時數）" : ""),
  ];
  for (let day = 1; day <= days; day++) {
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
