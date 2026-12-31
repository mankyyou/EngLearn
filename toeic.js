// ETS thresholds guide content selection. The schedule is an app recommendation.
const toeic = (() => {
  const ets =
    "https://www.eu.ets.org/content/dam/ets-org/eu/pdfs/toeic/mapping-cefr-toeic-4-skills-test.pdf";
  const sample =
    "https://www.iibc-global.org/english/toeic/test/lr/about/format.html";
  const partURL = (n) =>
    sample.replace(
      "format.html",
      "format/sample0" + n + (n === 7 ? "_01" : "") + ".html",
    );
  const bands = [
    [
      10,
      5,
      5,
      "Dưới A1",
      "Làm quen",
      "Nghe số, giờ và tên đồ vật.",
      "Tìm chủ ngữ và động từ trong câu đơn.",
      [1, 2],
      [5],
      [0, 47, 22, 9, 1],
    ],
    [
      120,
      60,
      60,
      "A1",
      "Xây nền",
      "Nghe từ hỏi và hành động trong ảnh.",
      "Phân biệt danh từ, động từ và giới từ.",
      [1, 2],
      [5],
      [47, 2, 33, 5, 21, 18],
    ],
    [
      225,
      110,
      115,
      "A2",
      "Giao tiếp công việc",
      "Xác định ai gọi, lý do và lịch hẹn.",
      "Chọn dạng từ, thì và từ nối trong email.",
      [2, 3, 1],
      [5, 6],
      [4, 25, 5, 51, 40, 33, 55],
    ],
    [
      550,
      275,
      275,
      "B1",
      "Hiểu ý chính",
      "Ghi mục đích, vấn đề và bước tiếp theo.",
      "Đọc lướt thông báo, tìm hạn chót và đối chiếu thông tin.",
      [3, 4, 2],
      [6, 7, 5],
      [4, 55, 40, 7, 46, 51, 57, 5],
    ],
    [
      785,
      400,
      385,
      "B2",
      "Suy luận và tốc độ",
      "Nhận ra cách diễn đạt lại, hàm ý và thay đổi kế hoạch.",
      "Đối chiếu email với biểu mẫu. Gạch bằng chứng và loại đáp án nhiễu.",
      [3, 4],
      [7, 6],
      [55, 51, 30, 57, 4, 46, 38, 34],
    ],
    [
      945,
      490,
      455,
      "C1",
      "Tối ưu độ chính xác",
      "Nghe một lần và giải thích vì sao từng đáp án nhiễu sai.",
      "Bấm giờ đọc nhiều văn bản và kiểm tra sắc thái, ngoại lệ.",
      [4, 3, 2],
      [7, 5, 6],
      [30, 46, 58, 55, 51, 57, 38],
    ],
  ];
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const level = (score, k = 0) =>
    bands.reduce((r, b, i) => (score >= b[k] ? i : r), 0);
  const iso = (d) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  const short = (d) =>
    days[d.getDay()] + " · " + d.getDate() + "/" + (d.getMonth() + 1);
  const span = (i) =>
    bands[i][0] + "–" + (bands[i + 1] ? bands[i + 1][0] - 5 : 990);
  function guide() {
    return `<details class="tg"><summary>Mốc điểm TOEIC và CEFR</summary>
 <table><thead><tr><th>Tổng</th><th>Mức</th><th>Nghe</th><th>Đọc</th></tr></thead><tbody>${bands.map((b, i) => `<tr><td>${span(i)}</td><td>${b[3]}</td><td>${i ? b[1] + "+" : "&lt;60"}</td><td>${i ? b[2] + "+" : "&lt;60"}</td></tr>`).join("")}</tbody></table>
 <small>Mỗi phần 5–495 điểm, bước 5. Tổng chỉ để tham khảo. Hai kỹ năng có thể ở hai mức khác nhau. “Dưới A1” là cách app gọi điểm dưới mốc đầu tiên.</small>
 <a target="_blank" rel="noopener" href="${ets}">Bảng quy chiếu ETS ↗</a></details>`;
  }
  function sessions(p) {
    const start = new Date(p.start + "T12:00:00");
    const list = [];
    for (let i = 0; i < p.weeks * 7; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      if (p.days.includes(date.getDay())) list.push(date);
    }
    return list;
  }
  const label = (p) => (p.base || "Chưa có điểm") + " → " + p.goal;
  function focus(p) {
    if (!p.l) return 0;
    const t = bands[level(p.goal)];
    const gapL = Math.max(0, t[1] - p.l),
      gapR = Math.max(0, t[2] - p.r);
    return Math.sign(gapL - gapR || p.r - p.l);
  }
  function session(p, index, list = sessions(p)) {
    const week = Math.floor(index / p.days.length);
    const check = (index + 1) % p.days.length === 0;
    const start = level(p.base),
      end = level(p.goal);
    const stage = start + Math.floor((week * (end - start + 1)) / p.weeks);
    const b = bands[stage];
    const bias = focus(p);
    const rest = Math.round(p.minutes * 0.2),
      listen = Math.round((p.minutes - rest) * (0.5 + bias * 0.125));
    const skill = (k) =>
      bands[
        p.l
          ? Math.min(end, level(k === 1 ? p.l : p.r, k) + stage - start)
          : stage
      ];
    const l = skill(1),
      r = skill(2);
    const topic = b[9][index % b[9].length];
    return {
      date: list[index],
      week,
      stage,
      topic,
      check,
      tasks: [
        [listen, "Nghe", l[7][index % l[7].length], l[5]],
        [p.minutes - rest - listen, "Đọc", r[8][index % r[8].length], r[6]],
        [
          rest,
          check ? "Tổng kết tuần" : "Ôn từ",
          0,
          check
            ? "Ghi tỉ lệ đúng từng phần, phân loại lỗi và làm lại câu sai."
            : "Tự đặt hai câu với từ mới, rồi ôn lại từ buổi trước.",
        ],
      ],
    };
  }
  function next(p, list) {
    const i = list.findIndex((_, j) => !p.done[j]?.[1]);
    return i < 0 ? list.length - 1 : i;
  }
  const count = (p) => Object.values(p.done).filter((v) => v[1]).length;
  function tile() {
    const p = state.plan;
    const list = p ? sessions(p) : [];
    return `<button class="toeic-tile" onclick="toeic.open()"><div><small>TOEIC · LISTENING & READING</small><strong>${p ? label(p) + " điểm" : "Lập lộ trình TOEIC"}</strong><span>${p ? (count(p) === list.length ? "Đã xong lịch học · Cập nhật điểm" : short(list[next(p, list)]) + " · " + p.minutes + " phút · " + count(p) + "/" + list.length + " buổi") : "Chọn điểm mục tiêu và ngày học mỗi tuần"}</span></div>${icon("ArrowRight")}</button>`;
  }
  function setup() {
    if (!account.active()) return;
    const p = state.plan;
    modal(
      "Lộ trình TOEIC",
      `<form id="toeicSetup" class="tp">
 <h2>Bạn muốn đạt bao nhiêu điểm?</h2>
 <small>Điểm từ 10 đến 990, nhập theo bước 5. Lịch bắt đầu từ hôm nay.</small>
 <label>Điểm Listening & Reading<select name="kind"><option value="none">Chưa biết điểm</option><option value="total">Có tổng điểm</option><option value="both">Có điểm Nghe và Đọc</option></select></label>
 <div id="scores" class="tp-row"></div>
 <div class="tp-row"><label>Mục tiêu<input type="number" inputmode="numeric" min="10" max="990" step="5" name="goal" required value="${p?.goal ?? 650}"></label>
 <label>Số tuần<input type="number" inputmode="numeric" min="1" max="52" name="weeks" required value="${p?.weeks ?? 12}"></label></div>
 <label>Phút mỗi buổi<select name="minutes">${[15, 30, 45, 60, 90, 120].map((m) => `<option ${m === (p?.minutes ?? 30) ? "selected" : ""}>${m}</option>`).join("")}</select></label>
 <fieldset><legend>Ngày học mỗi tuần</legend>${[1, 2, 3, 4, 5, 6, 0].map((i) => `<label><input type="checkbox" name="day" value="${i}" ${(p?.days ?? [1, 2, 3, 4, 5]).includes(i) ? "checked" : ""}><span>${days[i]}</span></label>`).join("")}</fieldset>
 <div id="estimate" role="status"></div>${guide()}
 ${p ? "<small>Lập lịch mới từ hôm nay sẽ thay lịch và dấu hoàn thành cũ. Thẻ đã học và kim cương vẫn được giữ.</small>" : ""}
 <button class="primary">${p ? "Thay lịch học" : "Tạo lịch học"}</button></form>`,
    );
    const form = $("#toeicSetup"),
      f = form.elements;
    f.kind.value = p?.l ? "both" : p?.base ? "total" : "none";
    function fields() {
      const field = (name, title, min, max, val) =>
        `<label>${title}<input type="number" inputmode="numeric" name="${name}" required min="${min}" max="${max}" step="5" placeholder="${min}–${max}" value="${val || ""}"></label>`;
      $("#scores").innerHTML =
        f.kind.value === "both"
          ? field("l", "Nghe", 5, 495, p?.l) + field("r", "Đọc", 5, 495, p?.r)
          : f.kind.value === "total"
            ? field("base", "Điểm hiện tại", 10, 990, p?.base)
            : "";
      update();
    }
    function update() {
      const l = Number(f.l?.value || 0),
        r = Number(f.r?.value || 0);
      const plan = {
        l,
        r,
        base: l + r || Number(f.base?.value || 0),
        goal: +f.goal.value,
        weeks: +f.weeks.value,
        minutes: +f.minutes.value,
        days: [...form.querySelectorAll(":checked")]
          .filter((el) => el.name === "day")
          .map((el) => +el.value),
        start: iso(new Date()),
        at: Math.max(Date.now(), (p?.at || 0) + 1),
        done: {},
      };
      const stages = level(plan.goal) - level(plan.base) + 1;
      const issue = !plan.days.length
        ? "Chọn ít nhất một ngày học."
        : !form.checkValidity()
          ? "Nhập điểm theo bước 5 và số tuần từ 1–52."
          : plan.goal < plan.base
            ? "Mục tiêu cần bằng hoặc cao hơn điểm hiện tại."
            : plan.weeks < stages
              ? "Chọn ít nhất " +
                stages +
                " tuần để mỗi chặng có một tuần luyện tập."
              : "";
      const n = plan.weeks * plan.days.length;
      $("#estimate").textContent =
        issue ||
        n +
          " buổi · " +
          ((n * plan.minutes) / 60).toLocaleString("vi-VN") +
          " giờ · " +
          (plan.base
            ? "Mốc " +
              bands[level(plan.base)][3] +
              " → " +
              bands[level(plan.goal)][3]
            : "Bắt đầu từ nền tảng, nên thi thử để cập nhật điểm.") +
          " Lịch gợi ý, không cam kết mức tăng điểm.";
      return issue ? null : plan;
    }
    f.kind.onchange = fields;
    form.oninput = update;
    form.onchange = update;
    fields();
    form.onsubmit = (e) => {
      e.preventDefault();
      const plan = update();
      if (!plan) return;
      state.plan = plan;
      save();
      dialog.close();
      open();
    };
  }
  let cursor = 0;
  function open() {
    if (!account.active()) return;
    if (!state.plan) return setup();
    cursor = next(state.plan, sessions(state.plan));
    go(5);
  }
  function select(i) {
    cursor = i;
    render(5);
  }
  function toggle() {
    const p = state.plan,
      prev = p.done[cursor];
    p.done[cursor] = [Math.max(Date.now(), (prev?.[0] || 0) + 1), !prev?.[1]];
    save();
    if (p.done[cursor][1] && count(p) < p.days.length * p.weeks)
      cursor = next(p, sessions(p));
    render(5);
  }
  function page() {
    const p = state.plan;
    if (!p) return tile();
    const list = sessions(p),
      n = list.length,
      d = p.days.length;
    cursor = Math.min(n - 1, Math.max(0, cursor));
    const { date, week, stage, topic, check, tasks } = session(p, cursor, list);
    const done = count(p);
    const title = topicNames[topic],
      story = stories.findIndex((s) => s[0] === title);
    const group = lessons.filter((l) => l.topic === title);
    const lesson = group.find((l) => !l.cards.every(seen)) || group[0];
    const parts = [
      "",
      "Mô tả ảnh",
      "Hỏi đáp",
      "Hội thoại",
      "Bài nói",
      "Hoàn thành câu",
      "Hoàn thành đoạn",
      "Đọc hiểu",
    ];
    const info = p.l
      ? "Nghe " +
        p.l +
        " (" +
        bands[level(p.l, 1)][3] +
        ") · Đọc " +
        p.r +
        " (" +
        bands[level(p.r, 2)][3] +
        ")"
      : p.base
        ? "Mức tham khảo theo tổng điểm · " + bands[level(p.base)][3]
        : "Chưa có điểm đầu vào. Hãy thi thử rồi cập nhật lịch.";
    const milestone = check && ((week + 1) % 4 === 0 || week + 1 === p.weeks);
    return `<div class="tp road">
 <div class="tp-head"><button onclick="go(0)">← Trang chủ</button><button onclick="toeic.setup()">Chỉnh lộ trình</button></div>
 <section class="tp-hero"><small>TOEIC · LISTENING & READING</small><h1>${label(p)} điểm</h1>
 <div>${info}</div><p>${done}/${n} buổi · ${p.weeks} tuần · ${p.minutes} phút/buổi</p>${bar(done, n)}
 ${done === n ? "<strong>Đã hoàn thành lịch! Hãy thi thử để kiểm tra điểm thực tế.</strong>" : ""}</section>
 <div class="tp-body"><section>
 <div class="tp-head"><button aria-label="Tuần trước" onclick="toeic.select(${(week - 1) * d})" ${week ? "" : "disabled"}>←</button>
 <select aria-label="Chọn tuần" onchange="toeic.select(+this.value)">${Array.from({ length: p.weeks }, (_, w) => `<option value="${w * d}" ${w === week ? "selected" : ""}>Tuần ${w + 1} · ${bands[session(p, w * d, list).stage][4]}</option>`).join("")}</select>
 <button aria-label="Tuần sau" onclick="toeic.select(${(week + 1) * d})" ${week + 1 === p.weeks ? "disabled" : ""}>→</button></div>
 <div class="tp-calendar">${list
   .slice(week * d, week * d + d)
   .map((day, j) => {
     const i = week * d + j;
     return `<button aria-pressed="${cursor === i}" onclick="toeic.select(${i})">${short(day)}${p.done[i]?.[1] ? " ✓" : iso(day) === iso(new Date()) ? " · Hôm nay" : ""}</button>`;
   })
   .join("")}</div>
 <small>BUỔI ${cursor + 1} · ${date.toLocaleDateString("vi-VN")} · ${check ? "TỔNG KẾT TUẦN" : "LUYỆN TẬP"}</small>
 <h2>${title}</h2>
 ${tasks
   .map(
     (
       [mins, name, part, desc],
       j,
     ) => `<div class="tp-task"><b>${name} · ${mins} phút</b>${part ? `<div>Part ${part} · ${parts[part]}</div>` : ""}<p>${desc}</p>
 <div class="tp-links">${part ? `<a href="${partURL(part)}" target="_blank" rel="noopener">Xem mẫu Part ${part} tại IIBC ↗</a>` : ""}
 ${j === 0 ? `<button onclick="play(2,${topic})">Nghe từ vựng</button>` : j === 1 ? `<button onclick="reading.open(${story})">Đọc song ngữ</button><button onclick="play(8,${topic})">Điền từ</button>` : `<button onclick="learn(${lesson.id})">Ôn thẻ</button>`}</div></div>`,
   )
   .join("")}
 ${milestone ? '<p class="tp-tip">Mốc kiểm tra · Dành riêng 120 phút làm đề thử đủ 200 câu, khoảng 45 phút Nghe và 75 phút Đọc. So sánh với lần trước.</p>' : ""}
 <button class="primary" onclick="toeic.toggle()">${p.done[cursor]?.[1] ? "Bỏ đánh dấu hoàn thành" : "Hoàn thành buổi học"}</button></section>
 <section><h2>Các chặng ôn tập</h2><p>${focus(p) === 1 ? "Ưu tiên Nghe" : focus(p) === -1 ? "Ưu tiên Đọc" : "Cân bằng Nghe và Đọc"} · 20% thời gian dành cho ôn tập.</p>
 ${bands
   .map((b, i) => {
     const weeks = Array.from({ length: p.weeks }, (_, w) => w).filter(
       (w) => session(p, w * d, list).stage === i,
     );
     return weeks.length
       ? `<button class="tp-stage" aria-pressed="${i === stage}" onclick="toeic.select(${weeks[0] * d})"><b>${b[3]} · ${b[4]}</b><span>Tuần ${weeks[0] + 1}${weeks.length > 1 ? "–" + (weeks.at(-1) + 1) : ""} · Mốc ${span(i)}</span></button>`
       : "";
   })
   .join("")}
 <small>Chặng là nội dung dự kiến. Hoàn thành buổi học không tự tăng điểm TOEIC. Bài trong app bổ trợ từ vựng và đọc hiểu. Đề mẫu IIBC có hướng dẫn bằng tiếng Nhật. <a href="${sample}" target="_blank" rel="noopener">Xem cấu trúc đề bằng tiếng Anh ↗</a></small>
 ${guide()}<button onclick="toeic.open()">Về buổi chưa hoàn thành</button></section></div></div>`;
  }
  return {
    tile,
    open,
    setup,
    select,
    toggle,
    page,
    level,
    sessions,
    session,
    focus,
  };
})();
