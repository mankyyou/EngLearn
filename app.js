const $ = (s) => document.querySelector(s),
  dialog = $("dialog");
const icon = (k, size = 21) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
const dateKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
};
const deviceId =
  localStorage.getItem("eng-device") ||
  crypto.randomUUID?.() ||
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
localStorage.setItem("eng-device", deviceId);
function loadProgress(key) {
  return Progress.hydrate(
    JSON.parse(localStorage.getItem(key) || "{}"),
    deviceId,
  );
}
let state = Progress.hydrate({}, deviceId);
const save = () => account.changed();
function recordAnswer(id, ok) {
  const award = ok && !state.correct.includes(id);
  if (award) state.correct.push(id);
  state.answers[id] = [
    Math.max(Date.now(), (state.answers[id]?.[0] || 0) + 1),
    !ok,
  ];
  return award ? 3 : 0;
}
const learnedIds = new Set(state.seen);
const all = lessons.flatMap((l) => l.cards).sort((a, b) => a.id - b.id),
  seen = (c) => learnedIds.has(c.id);
const pages = ["Trang chủ", "Bài học", "Trò chơi", "Tiến độ", "Shop"];
const games = [
  ["Ghép từ", "Nối từ với nghĩa tiếng Việt", "Layers"],
  ["Sắp xếp câu", "Ghép các từ thành câu đúng", "Puzzle"],
  ["Nghe chọn từ", "Nghe và chọn nghĩa đúng", "Headphones"],
];
games.push(
  ["Săn cá từ vựng", "Ngắm đúng từ, bắn trúng cá", "Target"],
  ["Mỏ vàng chữ cái", "Kéo vàng để ghép từ", "Zap"],
  ["Đỉnh cao tri thức", "Chinh phục 10 câu hỏi", "Trophy"],
);
games.push(
  ["Vệ binh ngân hà", "Hạ đĩa bay qua 3 trạm", "Zap"],
  ["Đảo ghép đôi", "Ghép 6 cặp trong 60 giây", "Clock"],
  ["Điền từ song ngữ", "10 câu Việt – Anh", "BookMarked"],
);
const num = (n) => String(n).padStart(2, "0");
const bar = (a, b) =>
  `<div class="bar"><i style="width:${Math.min(100, (100 * a) / b)}%"></i></div>`;
let page = 0;
function streak() {
  let i = state.days[dateKey()] ? 0 : 1,
    n = 0;
  while (state.days[dateKey(-i++)]) n++;
  return n;
}
function activity() {
  const day = dateKey();
  const counts = (state.counts[day] ??= {});
  counts[deviceId] = (counts[deviceId] || 0) + 1;
  state.days[day] = (state.days[day] || 0) + 1;
  save();
}
function stats() {
  const start = (new Date().getDay() + 6) % 7,
    n = state.days[dateKey()] || 0;
  return `<section class="stats"><h3>${icon("Target", 24)} Mục tiêu hôm nay</h3>
 <div class="goal"><b>${n} / ${state.goal}</b> lượt học</div>${bar(n, state.goal)}
 <div class="week">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d, i) => `<div class="${i === start ? "today" : ""}">${d}<span class="${state.days[dateKey(i - start)] ? "done" : ""}">${state.days[dateKey(i - start)] ? icon("Check", 16) : i === start ? "•" : ""}</span></div>`).join("")}</div>
 </section>`;
}
function gameList() {
  const pick = shop.suggest();
  return `<div class="games">${[
    pick,
    ...[8, 6, 7].filter((i) => i !== pick),
    3,
    4,
    5,
    0,
    1,
    2,
  ]
    .map((i) => {
      const [title, desc, k] = games[i];
      return `<button class="game c${i % 3} mode-${i}" onclick="play(${i})"><span class="tile">${icon(k, 31)}</span><strong>${title}</strong><small>${desc}</small><b>${i === pick ? "Gợi ý hôm nay" : "Chơi ngay"} ${icon("ArrowRight", 17)}</b></button>`;
    })
    .join("")}</div>`;
}
function library(list) {
  return `<section class="library">${list.map((l) => `<button onclick="learn(${l.id})"><span class="tile c${l.id % 3}">${icon(l.icon, 25)}</span><div><small>BÀI ${num(l.id + 1)}</small><strong>${l.title}</strong></div><small>${l.cards.filter(seen).length}/${l.cards.length} thẻ</small>${icon("ChevronRight")}</button>`).join("")}</section>`;
}
function render(p = page) {
  if (!account.active()) return account.gate();
  $("header").hidden = false;
  $("main").className = "";
  shop.apply();
  page = p;
  const l =
      (shop.topicOf(lessons[state.last]) === shop.topic() &&
        lessons[state.last]?.cards.some((c) => !seen(c)) &&
        lessons[state.last]) ||
      lessons.find((l) => l.topic === shop.topic() && !l.cards.every(seen)) ||
      lessons.find((l) => !l.cards.every(seen)) ||
      lessons[0],
    count = l.cards.filter(seen).length;
  $("header").innerHTML =
    `<div class="wrap"><button class="logo" aria-label="Trang chính" onclick="go(0)"><span>${icon("BookOpen", 26)}</span></button>
 <nav>${pages.map((t, i) => `<button onclick="go(${i})" class="${i === p ? "active" : ""}">${icon(["House", "BookOpen", "Gamepad2", "ChartNoAxesColumn", "ShoppingBag"][i])}${t}</button>`).join("")}</nav>
 <button class="streak" onclick="go(3)" aria-label="Chuỗi ${streak()} ngày">${icon("Flame")} ${streak()}</button>
 <button class="bell" aria-label="Nhắc ôn tập" onclick="remind()">${icon("Bell")}</button>${account.button()}</div>`;
  const section = (label, i) =>
    `<div class="heading"><h2>${label}</h2><button onclick="go(${i})">Xem tất cả ${icon("ChevronRight", 17)}</button></div>`;
  $("main").innerHTML =
    p === 0
      ? `<h1>Xin chào bạn! 👋</h1><p>Hôm nay bạn đặt mục tiêu ${state.goal} lượt học.</p>
 <div class="dashboard"><div>
 <section class="hero"><div><label>BÀI ${num(l.id + 1)} <em>•</em> ${l.topic ? "TỪ VỰNG" : "A1"}</label>
 <h2>${l.title}</h2><div class="meta">${icon("BookOpen", 18)} <span>${l.topic ? l.cards.length + " từ vựng" : "4 từ vựng · 2 mẫu câu"}</span> <em>•</em> <span>${icon("Clock", 17)} 5 phút</span></div>
 <button class="primary" onclick="learn(${l.id})">${count === l.cards.length ? "Ôn lại bài" : count ? "Học tiếp" : "Bắt đầu học"} ${icon("ArrowRight")}</button></div>
 <img src="friend.svg" alt="Capybara đeo tai nghe đọc sách"></section>${toeic.tile()}
 <button class="explore" onclick="go(1)">${icon("BookOpen")} 5.000 từ · ${topics.size} chủ đề ${icon("ArrowRight")}</button>${reading.tile()}${review.tile()}${festival.card()}${section("Ôn tập · " + shop.topic(), 2)}${gameList()}
 </div><aside>${stats()}${shop.showcase()}
 <button class="reminder" onclick="remind()"><span class="tile">${icon("Bell", 24)}</span><div><strong>Nhắc ôn tập</strong><small>${state.push ? state.time + " hằng ngày" : "Đặt giờ học hằng ngày"}</small></div>${icon("ChevronRight")}</button>
 <section class="word"><h3>${icon("Star")} Từ của ngày</h3><div><strong>${daily.parts[0]}</strong><button aria-label="Nghe phát âm" onclick="speak(${daily.id})">${icon("Volume2")}</button></div>${daily.parts[1]}<p>${daily.parts[2]}</p></section>
 </aside></div>`
      : p === 1
        ? catalog()
        : p === 2
          ? `<h1>Trò chơi ôn tập</h1><p>Gợi ý cho bạn · ${shop.topic()}. Sắp xếp câu dùng riêng các mẫu câu giao tiếp.</p>${scopeSelector()}${gameList()}<h2>Điểm cao nhất</h2>${games.map(([name], i) => `<p>${name} · ${state.scores[i]} câu đúng</p>`).join("")}`
          : p === 5
            ? toeic.page()
            : p === 4
              ? shop.page()
              : `<h1>Tiến độ</h1>${toeic.tile()}${review.tile()}<p>${streak()} ngày liên tiếp • ${state.seen.length}/${all.length} thẻ đã học • ${lessons.filter((l) => l.cards.every(seen)).length}/${lessons.length} bài hoàn thành</p>${festival.collection()}${stats()}<p>Mỗi thẻ đã xem và mỗi câu trả lời đúng được tính là một lượt học.</p>${state.wrong.length ? `<button class="primary" onclick="study(all.filter(c=>state.wrong.includes(c.id)),'Ôn lỗi sai')">Ôn ${state.wrong.length} thẻ từng sai</button>` : ""}${library(lessons.filter((l) => l.cards.some(seen)))}`;
  if (p === 1) browse();
}
function go(p) {
  render(p);
  window.scrollTo(0, 0);
}
const daily =
  all.slice(36)[Math.floor(Date.now() / 86400000) % vocabulary.length];
function modal(title, body) {
  if (!account.signedIn()) return;
  dialog.innerHTML = `<div class="top">${title}<button aria-label="Đóng" onclick="dialog.close()">${icon("X")}</button></div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclose = () => {
  arena.stop();
  window.speechSynthesis?.cancel();
  if (!account.active()) return account.gate();
  if (page === 1) {
    browse($("#lookup").value, openedTopic);
    $(".wallet-btn").innerHTML = shop.gem(shop.balance());
    return;
  }
  const scope = $("#scope")?.value;
  render();
  if (scope) $("#scope").value = scope;
};
function speak(id, example = false) {
  const c = all[id];
  if (!window.speechSynthesis)
    return alert("Trình duyệt chưa hỗ trợ đọc tiếng Anh.");
  const u = new SpeechSynthesisUtterance(
    c.parts[example || c.sentence ? 2 : 0],
  );
  u.lang = "en-US";
  u.rate = 0.85;
  u.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      alert("Không thể phát âm. Hãy kiểm tra giọng tiếng Anh trên thiết bị.");
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
function learn(id) {
  if (!account.active()) return;
  const l = lessons[id];
  shop.choose(shop.topicOf(l));
  state.last = id;
  state.lastAt = Date.now();
  save();
  study(
    l.cards,
    l.title,
    Math.max(
      0,
      l.cards.findIndex((c) => !seen(c)),
    ),
  );
}
function study(cards, title, i = 0) {
  const c = cards[i];
  if (!c)
    return modal(
      title,
      `<h2>Hoàn thành lượt học!</h2><p>Thử nhớ lại qua một trò chơi nhé.</p><button class="primary" onclick="play(3,${shop.scope()})">Săn cá từ vựng</button> <button onclick="dialog.close()">Đóng</button>`,
    );
  const [word, meaning, en, vi] = c.parts;
  if (c.topic) {
    state.last = c.lesson;
    state.lastAt = Date.now();
  }
  modal(
    title,
    `${bar(i + 1, cards.length)}<article><small>${c.sentence ? "MẪU CÂU" : "TỪ VỰNG"} · ${i + 1}/${cards.length}</small><h2>${word} <button class="sound" onclick="speak(${c.id})">${icon("Volume2")}</button></h2>${meaning}<section><button onclick="speak(${c.id},true)">${en} ${icon("Volume2", 17)}</button><p>${vi}</p></section></article>
 <small class="learn-gem">${seen(c) ? "Đã học" : "Thẻ mới · +2 💎"}</small><div class="actions"><button id="back" ${i ? "" : "disabled"}>Quay lại</button><button class="primary" id="next">${i === cards.length - 1 ? "Hoàn thành" : "Tiếp theo"} ${icon("ArrowRight")}</button></div>`,
  );
  $("#back").onclick = () => study(cards, title, i - 1);
  $("#next").onclick = () => {
    if (!seen(c)) {
      state.seen.push(c.id);
      learnedIds.add(c.id);
    }
    activity();
    study(cards, title, i + 1);
  };
}
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function play(mode, scope = Number($("#scope")?.value ?? shop.scope())) {
  if (!account.active()) return;
  if (mode === 8) return reading.cloze(scope);
  if (mode >= 6) return arena.launch(mode, scope);
  if (mode >= 3) return arcade(mode, scope);
  const pool =
    mode !== 1 && scope !== -1
      ? scope === -2
        ? all.slice(36)
        : topics.get(topicNames[scope])
      : all.filter((c) => c.sentence === (mode === 1));
  const learned = scope !== -1 && mode !== 1 ? pool : pool.filter(seen);
  const queue = shuffle(
    learned.length ? learned : pool.slice(0, mode === 1 ? 2 : 4),
  )
    .sort((a, b) => state.wrong.includes(b.id) - state.wrong.includes(a.id))
    .slice(0, 5);
  let i = 0,
    score = 0;
  function round() {
    const c = queue[i],
      title = games[mode][0];
    if (!c)
      return modal(
        title,
        `<h2>Đúng ${score}/${i} câu</h2><p>Kỷ lục của bạn là ${state.scores[mode]} câu đúng.</p><button class="primary" onclick="play(${mode},${scope})">Chơi lại</button> <button onclick="dialog.close()">Đóng</button>`,
      );
    const [word, meaning, en, vi] = c.parts;
    const words = shuffle(en.split(" ")),
      order = [];
    const choices = alternatives(c, pool);
    modal(
      title,
      `${bar(i, queue.length)}<article><small>CÂU ${i + 1}/${queue.length} • ${score} ĐÚNG</small>
 ${!learned.length ? "<p>Chơi thử với bài đầu tiên</p>" : ""}
 ${
   mode === 1
     ? `<h3>${vi}</h3><div id="line"></div><div id="bank"></div><button class="primary" id="verify">Kiểm tra</button>`
     : `<h2>${mode === 0 ? word : ""} <button class="sound" onclick="speak(${c.id})">${icon("Volume2")} ${mode === 2 ? "Nghe từ" : ""}</button></h2><div class="choices">${choices.map((t) => `<button>${t.parts[1]}</button>`).join("")}</div>`
 }
 </article><div id="result" role="status"></div>`,
    );
    function check(ok) {
      const earned = recordAnswer(c.id, ok);
      if (ok) {
        score++;
        state.wrong = state.wrong.filter((id) => id !== c.id);
        activity();
      } else if (!state.wrong.includes(c.id)) state.wrong.push(c.id);
      state.scores[mode] = Math.max(score, state.scores[mode]);
      save();
      $("article").inert = true;
      $("#result").innerHTML =
        `<b style="color:${ok ? "teal" : "#b34823"}">${ok ? (earned ? "Chính xác! +3 💎" : "Chính xác!") : "Đáp án đúng"}</b><p>${mode === 1 ? en : word + " — " + meaning}</p><button class="primary">Tiếp tục</button>`;
      $("#result button").onclick = () => {
        i++;
        round();
      };
      $("#result button").focus();
    }
    if (mode === 1) {
      function arrange() {
        $("#line").innerHTML =
          order.map((j) => `<button>${words[j]}</button>`).join("") ||
          "Chọn từ bên dưới";
        $("#bank").innerHTML = words
          .map(
            (w, j) =>
              `<button ${order.includes(j) ? "disabled" : ""}>${w}</button>`,
          )
          .join("");
        document.querySelectorAll("#line button").forEach(
          (b, j) =>
            (b.onclick = () => {
              order.splice(j, 1);
              arrange();
            }),
        );
        document.querySelectorAll("#bank button").forEach(
          (b, j) =>
            (b.onclick = () => {
              order.push(j);
              arrange();
            }),
        );
        $("#verify").disabled = order.length !== words.length;
      }
      arrange();
      $("#verify").onclick = () =>
        check(order.map((j) => words[j]).join(" ") === en);
    } else {
      document.querySelectorAll(".choices button").forEach(
        (b, j) =>
          (b.onclick = () => {
            b.className = "selected";
            check(choices[j] === c);
          }),
      );
      if (mode === 2) speak(c.id);
    }
  }
  round();
}
function remind() {
  modal(
    "Nhắc ôn tập",
    `<p>Đặt lịch nhắc học 5 phút mỗi ngày, kể cả khi bạn đóng ứng dụng.</p>
 <label>Giờ học <input id="time" type="time" required value="${state.time}"></label>
 <p>Trên iPhone, mở tệp lịch và thêm sự kiện vào Lịch. Hãy bật thông báo cho Lịch. Khi đổi giờ, xóa lịch nhắc cũ trước khi thêm lại.</p>
 <button class="primary" onclick="calendar()">${icon("CalendarDays")} Thêm vào lịch</button>
 <div id="push"></div><p>Để cài EngLearn trên iPhone, mở trang bằng Safari, chọn Chia sẻ → Thêm vào Màn hình chính.</p>`,
  );
  if (window.PUSH_URL && window.PUSH_KEY) pushOptions();
}
function calendar() {
  const time = $("#time").value;
  if (!time) return $("#time").reportValidity();
  state.time = time;
  save();
  const now = new Date(),
    start = new Date();
  const [h, m] = time.split(":").map(Number);
  start.setHours(h, m, 0, 0);
  if (start < now) start.setDate(start.getDate() + 1);
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EngLearn//VI",
    "BEGIN:VEVENT",
    "UID:review-" + stamp(start) + "@englearn",
    "DTSTAMP:" + stamp(now),
    "DTSTART:" +
      start.getFullYear() +
      num(start.getMonth() + 1) +
      num(start.getDate()) +
      "T" +
      num(h) +
      num(m) +
      "00",
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Ôn tiếng Anh cùng EngLearn",
    "URL:" + new URL("./", location.href),
    "BEGIN:VALARM",
    "TRIGGER:PT0S",
    "ACTION:DISPLAY",
    "DESCRIPTION:Đến giờ ôn tiếng Anh!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const a = document.createElement("a");
  a.download = "EngLearn.ics";
  a.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
render();
account.init();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
async function pushOptions() {
  const box = $("#push");
  box.innerHTML =
    "<p>Trên iPhone, mở EngLearn từ Màn hình chính (iOS 16.4 trở lên) để bật thông báo trực tiếp.</p>";
  if (!(
    "PushManager" in window &&
    "Notification" in window &&
    "serviceWorker" in navigator
  ))
    return;
  const { pushManager } = await navigator.serviceWorker.ready;
  let sub = await pushManager.getSubscription();
  box.innerHTML = `<p>Thông báo trực tiếp sử dụng địa chỉ nhận thông báo của thiết bị, giờ học và múi giờ. Chỉ nên chọn một cách nhắc.</p><button class="primary">${sub ? "Cập nhật giờ nhắc" : "Bật thông báo"}</button> ${sub ? "<button>Tắt thông báo</button>" : ""}<p role="status"></p>`;
  const buttons = box.querySelectorAll("button");
  buttons.forEach(
    (btn, i) =>
      (btn.onclick = async () => {
        const time = $("#time").value;
        if (!time && !i) return $("#time").reportValidity();
        const status = box.querySelector("[role=status]");
        buttons.forEach((b) => (b.disabled = true));
        try {
          if (!sub) {
            if ((await Notification.requestPermission()) !== "granted")
              throw Error();
            const key = Uint8Array.from(
              atob(window.PUSH_KEY.replace(/-/g, "+").replace(/_/g, "/")),
              (c) => c.charCodeAt(0),
            );
            sub = await pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: key,
            });
          }
          const r = await fetch(window.PUSH_URL + (i ? "/remove" : "/save"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              endpoint: sub.endpoint,
              time,
              tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
            }),
          });
          if (!r.ok) throw Error();
          if (i) await sub.unsubscribe();
          else state.time = time;
          state.push = !i;
          save();
          box.textContent = i
            ? "Đã tắt thông báo."
            : "Đã bật nhắc học lúc " + time + ".";
        } catch {
          status.textContent =
            "Chưa cập nhật được. Kiểm tra quyền thông báo và kết nối mạng.";
        } finally {
          buttons.forEach((b) => (b.disabled = false));
        }
      }),
  );
}
