// Only account preferences and completed challenge cards are synced.
const welcome = (() => {
  const brand = () =>
    `<div class="logo"><span>${icon("BookOpen", 26)}</span></div>`;
  function cover(content, init = false) {
    $("header").hidden = true;
    $("header").innerHTML = "";
    $("main").className = "entry";
    $("main").innerHTML = `<div class="entry-card ${init ? "init" : ""}">
  <div class="garden">${brand()}<img src="friend.svg" alt="Capybara đang học tiếng Anh">
  <div class="garden-note">${icon("Star", 18)} 5.000 từ · 62 chủ đề · 9 trò chơi</div></div>
  <div class="entry-body">${content}</div></div>`;
  }
  function login(loading, configured, handler, message) {
    cover(`<small class="kicker">TIẾNG ANH MỖI NGÀY</small>
  <h1>Học từng chút,<br><span>nhớ thật lâu.</span></h1>
  <p>Đăng nhập để học qua trò chơi và tiếp tục bài học trên mọi thiết bị.</p>
  ${
    loading
      ? '<p role="status">Đang kiểm tra đăng nhập…</p>'
      : configured
        ? `<button id="login"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.1 5.1 0 0 1-2.2 3.3v2.76h3.56c2.09-1.92 3.28-4.75 3.28-8.07Z"/>
  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.68l-3.56-2.76c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84A11 11 0 0 0 12 23Z"/>
  <path fill="#FBBC05" d="M5.84 14.08a6.6 6.6 0 0 1 0-4.16V7.08H2.16a11 11 0 0 0 0 9.84Z"/>
  <path fill="#EA4335" d="M12 5.39c1.62 0 3.07.56 4.21 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.84 6.08l3.68 2.84C6.71 7.32 9.14 5.39 12 5.39Z"/></svg>Đăng nhập bằng Google</button>`
        : "<p>Chưa kết nối được dịch vụ đăng nhập. Hãy tải lại trang.</p>"
  }
  <small id="sync-status" role="status"></small>`);
    $("#sync-status").textContent = message;
    if ($("#login")) $("#login").onclick = handler;
  }
  function setup(complete) {
    if ($("#setup")) return;
    const starters = [
      "Hằng ngày",
      "Quán cà phê",
      "Gia đình",
      "Mua sắm",
      "Công việc",
      "Du lịch",
    ];
    cover(
      `<form id="setup"><small class="kicker">LẦN ĐẦU VỚI ENGLEARN</small>
  <h1>Bắt đầu từ đâu?</h1>
  <fieldset><legend>Chọn chủ đề đầu tiên</legend><div class="pick">
  ${starters.map((name, i) => `<label><input type="radio" name="starter" value="${i}" ${i === 0 ? "checked" : ""}><span>${icon(lessons[i].icon, 18)}${name}</span></label>`).join("")}</div></fieldset>
  <fieldset><legend>Mục tiêu mỗi ngày</legend><div class="pick goals">
  ${[6, 12, 20].map((n) => `<label><input type="radio" name="goal" value="${n}" ${n === 6 ? "checked" : ""}><span>${n} lượt</span></label>`).join("")}</div></fieldset>
  <small>Mỗi thẻ đã xem hoặc câu trả lời đúng tính là một lượt.</small>
  <button class="primary" type="submit">Bắt đầu học ${icon("ArrowRight")}</button>
  <button type="button" onclick="account.open()">Tài khoản</button></form>`,
      true,
    );
    $("#setup").onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      complete(Number(data.get("goal")), Number(data.get("starter")));
    };
  }
  return { login, setup, cover };
})();

const festival = (() => {
  function mode() {
    const d = new Date();
    return (
      3 +
      (Math.floor(
        Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
      ) %
        3)
    );
  }
  function week() {
    const offset = (new Date().getDay() + 6) % 7;
    return Array.from(
      { length: 7 },
      (_, i) => (state.stars[dateKey(i - offset)]?.length || 0) >= 3,
    );
  }
  function card() {
    const n = state.stars[dateKey()]?.length || 0;
    const days = week(),
      count = days.filter(Boolean).length;
    return `<section class="festival"><div class="event-head"><b>${icon("Star", 17)} SĂN SAO MỖI NGÀY</b><span>${n}/3 từ</span></div>
 <h2>${n === 3 ? "Bạn đã giành sao hôm nay!" : games[mode()][0]}</h2>
 <div class="event-foot"><small>${n === 3 ? "Ngày mai có thử thách mới." : "Đúng 3 từ khác nhau để nhận 1 sao và 5 💎."}</small>
 <button onclick="play(${mode()},shop.scope())">${n === 3 ? "Chơi tiếp" : "Tham gia"} ${icon("ArrowRight", 16)}</button></div>
 <div class="medals">${days.map((won, i) => `<span class="${won ? "won" : ""}">${won ? "★" : ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]}</span>`).join("")}
 <strong>${icon("Trophy", 19)} ${count >= 3 ? "Đã đạt cúp" : count + "/3 ngày"}</strong></div></section>`;
  }
  function score(game, id) {
    if (game !== mode()) return "";
    const ids = (state.stars[dateKey()] ??= []);
    if (ids.length === 3) return "";
    if (ids.includes(id))
      return '<div class="reward">Từ này đã được tính hôm nay.</div>';
    ids.push(id);
    if (ids.length < 3)
      return `<div class="reward">★ Săn sao · ${ids.length}/3 từ</div>`;
    const cup = week().filter(Boolean).length === 3;
    return `<div class="reward win">${cup ? "🏆 Bạn giành được cúp tuần!" : "⭐ Bạn nhận được 1 sao hôm nay!"}</div>`;
  }
  function collection() {
    const weeks = new Map();
    const won = Object.keys(state.stars).filter(
      (d) => state.stars[d].length === 3,
    );
    for (const key of won) {
      const [y, m, d] = key.split("-").map(Number);
      const monday = Math.floor((Date.UTC(y, m - 1, d) / 86400000 + 3) / 7);
      weeks.set(monday, (weeks.get(monday) || 0) + 1);
    }
    return `<h2>Bộ sưu tập</h2><p>⭐ ${won.length} sao ngày · 🏆 ${[...weeks.values()].filter((n) => n >= 3).length} cúp tuần</p>${card()}`;
  }
  return { mode, card, score, collection };
})();
