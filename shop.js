// Theme bundles are ordered by relevance for each story topic.
const shop = (() => {
  const groups = [
    [0, 1, 2, 9, 11, 12, 15, 16, 17, 25, 32, 33, 35, 38, 40, 52, 59],
    [3, 6, 8, 10, 18, 23, 24, 26, 28, 34, 39, 44, 45, 48, 49, 50, 53, 54, 55],
  ];
  const items = [];
  const labels = [
    "Avatar",
    "Avatar GIF",
    "Khung",
    "Hình nền",
    "Nền menu",
    "Linh vật PiP",
    "Chibi GIF",
    "Thú cưng PiP",
    "Phòng học Lofi",
  ];
  for (const [i, p] of ["bean", "mochi", "luna"].entries()) {
    const pet = ["Gấu Latte", "Ếch Mầm", "Mèo Luna"][i];
    items.push(
      [pet, 0, 10, p + ".png"],
      [pet + " · Sao nhỏ", 1, 50, p + ".gif"],
      [["Mật ong", "Ngọc lục bảo", "Ngân hà"][i], 2, 20, p],
      [["Nắng mai", "Rừng sương", "Hoàng hôn tím"][i], 3, 30, p],
    );
  }
  // Published IDs are also the keys in cloud saves. Append new collections only.
  const muses = [
    "Rina · Hồng nhung",
    "Sylvia · Nữ hoàng băng",
    "Amber · Thuyền trưởng",
    "Rei · DJ Neon",
    "Lyla · Tinh tú",
    "Marina · Thủy triều",
    "Imani · Dạ khúc",
    "Hana · Anh đào",
    "Eva · Điệp viên",
  ];
  muses.forEach((name, i) => items.push([name, 5, i ? 35 : 0, i]));
  for (const [title, file] of [
    ["Yuki", "yuki"],
    ["Wikipe-tan · Vũ điệu", "dance"],
    ["Wikipe-tan · Hoa và bướm", "flower"],
  ])
    items.push([title, 1, 25, file + ".gif"]);
  items.push(["Thế giới kỳ ảo", 3, 25, "fantasy.webp"]);
  [
    "Lối hoa anh đào",
    "Đường tàu ven biển",
    "Tokyo lên đèn",
    "Phú Sĩ",
    "Suối mùa thu",
    "Lâu đài trên mây",
    "Chiều trên mái phố",
    "Làng tuyết",
    "Hồ ngân hà",
    "Đèn lồng rừng trúc",
    "Đồi gió",
    "Thủy cung",
  ].forEach((name, i) => items.push([name, 3, 30, i]));
  const hues = [348, 22, 43, 95, 155, 185, 212, 247, 278, 315],
    tones = [
      "Hồng lựu",
      "Cam đào",
      "Hổ phách",
      "Trà xanh",
      "Ngọc bích",
      "Biển ngọc",
      "Lam ngọc",
      "Chàm",
      "Tử đinh hương",
      "Cánh sen",
    ];
  for (let i = 0; i < 50; i++)
    items.push([
      tones[i % 10] +
        " · " +
        ["Lụa", "Sóng", "Chấm bi", "Pha lê", "Bình minh"][Math.floor(i / 10)],
      4,
      10,
      i,
    ]);
  for (let i = 0; i < 200; i++)
    items.push([
      tones[i % 10] +
        " · " +
        ["Vương miện", "Mặt trời", "Cầu vồng", "Sao băng", "Đá quý"][
          Math.floor(i / 40)
        ] +
        " " +
        (1 + (Math.floor(i / 10) % 4)),
      2,
      15,
      i,
    ]);
  const kinds = [
    "Mèo",
    "Gấu",
    "Thỏ",
    "Vua rồng",
    "Cún",
    "Ếch",
    "Thiên thần",
    "Báo",
    "Mầm",
    "DJ",
    "Cáo",
    "Bướm",
  ];
  for (let i = 0; i < 720; i++)
    items.push([
      kinds[i % 12] +
        " " +
        [
          "Sora",
          "Mika",
          "Yuna",
          "Haru",
          "Mio",
          "Nami",
          "Kai",
          "Akira",
          "Ren",
          "Yuki",
        ][Math.floor(i / 12) % 10] +
        " · " +
        ["Xuân", "Hạ", "Thu", "Đông", "Bình minh", "Ánh trăng"][
          Math.floor(i / 120)
        ],
      6,
      18,
      "chibi" + i + ".gif",
    ]);

  const petStart = items.length;
  const pets =
    "Cáo Tai Nghe|Cú Mây|Mèo Bông Tuyết|Thỏ Dâu|Rồng Bạc Hà|Nhím Nấm|Sư Tử Nắng|Dơi Trăng Khuyết|Kỳ Giông Đào|Cá Voi Sóng|Gấu Trúc Học Giả|Hươu Sao|Rái Cá Biển|Kỳ Lân Pha Lê|Rùa Lá|Gấu Trúc Đỏ|Sói Bạc|Vẹt Trời Xanh|Gấu Mật Ong|Ếch Sen|Chồn Hoa|Phượng Lửa|Hải Cẩu Tuyết|Cừu Ngân Hà|Cún Quế|Hổ Chớp|Sứa Cầu Vồng|Sóc Hạt Dẻ|Chim Cánh Cụt Pháp Sư|Cá Mao Tiên|Khủng Long Mầm|Hamster Anh Đào|Công Lam|Ngựa Bay|Bạch Tuộc Tím|Chuột Bánh Răng|Cá Mập Xanh|Tanuki Lá Phong|Báo Tuyết|Bướm Đào|Tắc Kè Cầu Vồng|Báo Trăng Đêm|Cá Ngựa San Hô|Quạ Bí Ngô|Koala Mơ Ngủ|Alpaca Kẹo|Bọ Ngọc|Vịt Áo Mưa|Capybara Cà Phê|Bướm Mặt Trăng".split(
      "|",
    );
  pets.forEach((name, i) => items.push([name, 7, i ? 25 : 0, i + 9]));
  const roomStart = items.length;
  const rooms =
    "Bình minh hoa anh đào|Cà phê ven biển|Thư viện London|Nhà trên cây|Mưa đêm Tokyo|Sân thượng hoàng hôn|Lò sưởi trên núi|Gác mái ngắm sao|Nhà kính|Góc học màu hồng|Vườn lá phong|Mèo bên cửa tuyết|Thư viện trường|Chuyến tàu mùa xuân|Quán cà phê thủy cung|Phòng đĩa than".split(
      "|",
    );
  rooms.forEach((name, i) => items.push([name, 8, i ? 30 : 0, i + 12]));
  const slotOf = (type) => [0, 0, 2, 3, 4, 5, 0, 5, 3][type];
  const fade = () => state.fade ?? 45;
  function paintFade(value) {
    document.body.style.setProperty(
      "--art-opacity",
      String((100 - value) / 100),
    );
  }
  function adjust(value, commit) {
    const n = Math.max(10, Math.min(100, Math.round(Number(value))));
    if (!Number.isFinite(n)) return;
    paintFade(n);
    $("#fadeValue").textContent = n + "%";
    if (commit) {
      state.fade = n;
      state.fadeAt = Math.max(Date.now(), state.fadeAt + 1);
      save();
      document.dispatchEvent(new Event("outfit"));
    }
  }
  function controls() {
    const id = worn(3);
    return `<div class="room-settings"><div class="room-demo">${id >= 0 ? preview(id) : "<span>Chưa chọn nền</span>"}</div><div><label for="fade">Độ mờ nền <output id="fadeValue">${fade()}%</output></label><input type="range" min="10" max="100" id="fade" value="${fade()}" oninput="shop.adjust(this.value,false)" onchange="shop.adjust(this.value,true)"><small>${items[id]?.[0] || "Nền mặc định"} · 100% để ẩn nền</small></div></div>`;
  }

  const has = (i) => items[i]?.[2] === 0 || state.owned.includes(i);
  function navPaint(i) {
    const h = hues[i % 10],
      a = "hsl(" + h + " 86% 88%)",
      b = "hsl(" + ((h + 42) % 360) + " 94% 80%)";
    return [
      "linear-gradient(125deg," + a + "," + b + ")",
      "repeating-radial-gradient(ellipse at 0 130%," +
        a +
        " 0 8px," +
        b +
        " 9px 15px)",
      "radial-gradient(#fff9 2px,transparent 2px) 0 0/11px 11px," + a,
      "repeating-linear-gradient(-45deg," + a + " 0 7px," + b + " 7px 14px)",
      "radial-gradient(ellipse at 50% 110%,#fff 15%," +
        b +
        " 16% 48%," +
        a +
        " 50%)",
    ][Math.floor(i / 10)];
  }
  function rimPaint(i) {
    const a = hues[i % 10],
      step = [5, 9, 15, 30][Math.floor(i / 10) % 4];
    const stop = [
      "#fff",
      "gold",
      "hsl(" + ((a + 115) % 360) + " 84% 64%)",
      "#272141",
      "#87f9ff",
    ][Math.floor(i / 40)];
    return (
      "repeating-conic-gradient(hsl(" +
      a +
      " 85% 45%)," +
      stop +
      " " +
      step +
      "deg,hsl(" +
      a +
      " 85% 45%) " +
      step * 2 +
      "deg)"
    );
  }
  function scenery(n) {
    if (n >= 12) {
      const j = n - 12;
      return (
        "url(lofi.png) " +
        ((j % 4) * 100) / 3 +
        "% " +
        (Math.floor(j / 4) * 100) / 3 +
        "%/400% 400%"
      );
    }
    if (n === "fantasy.webp") return "url(fantasy.webp) center/cover";
    if (typeof n === "number")
      return (
        "url(views.png) " +
        ((n % 4) * 100) / 3 +
        "% " +
        Math.floor(n / 4) * 50 +
        "%/400% 300%"
      );
    return "";
  }
  function scene() {
    return items[worn(3)]?.[3];
  }
  function muse() {
    return items[worn(5)]?.[3] ?? 0;
  }
  function reset() {
    const body = document.body;
    delete body.dataset.theme;
    body.classList.remove("lofi");
    body.style.removeProperty("--menu-paint");
    body.style.removeProperty("--landscape");
    body.style.removeProperty("--art-opacity");
    category = -1;
    query = "";
    offset = 0;
  }
  function topicOf(l) {
    return (
      l?.topic ||
      [
        "Thời gian",
        "Ẩm thực",
        "Gia đình",
        "Mua sắm",
        "Công việc",
        "Du lịch và giao thông",
      ][l?.id] ||
      topicNames[0]
    );
  }
  function scope() {
    const index = topicNames.indexOf(state.focus);
    return index < 0 ? topicNames.indexOf(topicOf(lessons[state.last])) : index;
  }
  function topic() {
    return topicNames[scope()];
  }
  function story() {
    return stories.findIndex((s) => s[0] === topic());
  }
  function choose(name) {
    if (!topics.has(name) || state.focus === name) return;
    state.focus = name;
    state.focusAt = Math.max(Date.now(), state.focusAt + 1);
    save();
  }
  function style() {
    const n = story();
    const index = groups.findIndex((g) => g.includes(n));
    return index < 0 ? 2 : index;
  }
  function suggest() {
    return [8, 7, 6][style()];
  }
  function balance(s = state) {
    return (
      s.seen.length * 2 +
      s.correct.length * 3 +
      s.read.length * 5 +
      s.gaps.length * 2 +
      Object.values(s.stars).filter((v) => v.length === 3).length * 5 -
      s.owned.reduce((n, id) => n + (items[id]?.[2] || 0), 0)
    );
  }
  function equip(id) {
    if (!has(id)) return;
    const slot = slotOf(items[id][1]);
    const current = state.wear[slot];
    state.wear[slot] = [
      Math.max(Date.now(), (current?.[0] || 0) + 1),
      worn(slot) === id ? -1 : id,
    ];
    save();
    render(4);
  }
  function worn(slot) {
    const id = state.wear[slot]?.[1];
    return has(id) && items[id] && slotOf(items[id][1]) === slot
      ? id
      : slot === 5
        ? petStart
        : slot === 3 && !state.wear[3]
          ? roomStart
          : -1;
  }
  function face(id = worn(0), frame = worn(2)) {
    const src = items[id]?.[3] || "small.png";
    const rim = items[frame]?.[3];
    const still =
      src.startsWith("chibi") ||
      ["bean.gif", "mochi.gif", "luna.gif"].includes(src)
        ? src.replace(".gif", ".png")
        : src.endsWith(".gif")
          ? "small.png"
          : src;
    return `<span class="face rim-${rim ?? "none"}" style="${typeof rim === "number" ? "background:" + rimPaint(rim) : ""}"><picture><source media="(prefers-reduced-motion: reduce)" srcset="${still}"><img loading="lazy" alt="" src="${src}"></picture></span>`;
  }
  function apply() {
    const body = document.body,
      n = scene(),
      menu = items[worn(4)]?.[3];
    paintFade(fade());
    body.classList.toggle("lofi", n >= 12);
    body.dataset.theme = scenery(n) ? "landscape" : n || "";
    body.style.setProperty("--landscape", scenery(n));
    body.style.setProperty(
      "--menu-paint",
      menu === undefined ? "" : navPaint(menu),
    );
    document.dispatchEvent(new Event("outfit"));
  }
  function gem(n) {
    return `<span class="gem">💎 ${n}</span>`;
  }
  function showcase() {
    const i = style() * 4;
    return `<button class="showcase" onclick="go(4)">${face(i + 1, i + 2)}<div><small>Quà gợi ý · ${topic()}</small><strong>${items[i + 1][0]}</strong></div>${icon("ChevronRight")}</button>`;
  }
  function preview(i) {
    const [, type, , src] = items[i];
    if (type === 7) {
      const j = src - 9;
      return `<span class="muse pet" style="background-image:url(pet${j < 25 ? 1 : 2}.png);background-position:${(j % 5) * 25}% ${Math.floor((j % 25) / 5) * 25}%"></span>`;
    }
    if (type === 5)
      return `<span class="muse" style="background-position:${(src % 3) * 50}% ${Math.floor(src / 3) * 50}%"></span>`;
    if (type === 4)
      return `<span class="nav-sample" style="background:${navPaint(src)}">${icon("ShoppingBag")} Shop</span>`;
    if (slotOf(type) === 3 && scenery(src))
      return `<span class="swatch view" style="background:${scenery(src)}"></span>`;
    return type === 3
      ? `<span class="swatch" data-theme="${src}"></span>`
      : type === 2
        ? face(worn(0), i)
        : face(i);
  }
  function tile(i) {
    const [title, type, price] = items[i],
      owned = has(i),
      using = worn(slotOf(type)) === i;
    return `<button class="product" onclick="shop.inspect(${i})">${preview(i)}<small>${labels[type]}</small><b>${title}</b>${using ? "<span>Đang dùng ✓</span>" : owned ? "<span>Đã sở hữu</span>" : gem(price)}</button>`;
  }
  function inspect(i) {
    const [title, type, price] = items[i],
      owned = has(i),
      using = worn(slotOf(type)) === i;
    modal(
      labels[type],
      `<div class="detail">${preview(i)}<h2>${title}</h2>
 <p id="buyNote">${owned ? "Đã sở hữu" : balance() < price ? "Cần thêm " + gem(price - balance()) : "Sau khi mua còn " + gem(balance() - price)}</p>
 <button class="primary" id="buy">${using ? (i === petStart ? "Đang dùng" : "Tháo xuống") : owned ? "Trang bị" : balance() < price ? "Học để nhận kim cương" : "Mua và trang bị · " + gem(price)}</button></div>`,
    );
    if (slotOf(type) === 5 && using) {
      const open = document.createElement("button");
      open.textContent = "Ôn từ với linh vật";
      open.className = "primary";
      open.onclick = () => {
        dialog.close();
        review.start();
      };
      $(".detail").append(open);
    }
    const btn = $("#buy");
    if (i === petStart && using) btn.hidden = true;
    btn.onclick = async () => {
      if (!owned && balance() < price) {
        dialog.close();
        go(1);
        return;
      }
      btn.disabled = true;
      if (!owned) {
        const result = await account.purchase(i, price, balance);
        if (!btn.isConnected || !dialog.open) return;
        if (!result) {
          $("#buyNote").textContent =
            "Chưa mua được. Kiểm tra mạng, đồng bộ và số dư.";
          btn.disabled = false;
          return;
        }
      }
      dialog.close();
      equip(i);
    };
  }
  let category = -1,
    query = "",
    offset = 0;
  const size = 16;
  const choices = [
    [-1, "Tất cả"],
    [8, "Phòng học Lofi"],
    [7, "Thú cưng PiP"],
    [5, "Linh vật cũ"],
    [1, "Avatar GIF"],
    [3, "Hình nền"],
    [4, "Nền menu"],
    [2, "Khung"],
    [6, "Chibi GIF"],
    [0, "Avatar"],
    [-2, "Của tôi"],
  ];
  const ids = items.map((_, i) => i);
  const sorted = [
    ...new Set([
      ...rooms.flatMap((_, i) => [roomStart + i, petStart + i]),
      ...ids.slice(petStart),
      21,
      25,
      37,
      87,
      ...ids,
    ]),
  ];
  function results() {
    const list = sorted.filter(
      (i) =>
        (category === -1 ||
          (category === -2 ? has(i) : items[i][1] === category)) &&
        fold(items[i][0] + " " + labels[items[i][1]]).includes(
          fold(query.trim()),
        ),
    );
    const total = Math.ceil(list.length / size);
    offset = Math.min(offset, Math.max(0, total - 1));
    return `<p>${list.length} mẫu${category === 5 ? " · Chân dung anime 27–35 tuổi dùng cho Ôn từ nổi." : ""}</p>
 <div class="store-grid">${list
   .slice(offset * size, (offset + 1) * size)
   .map(tile)
   .join("")}</div>
 ${total > 1 ? `<div class="s-pages"><button ${offset ? "" : "disabled"} onclick="shop.flip(-1)">← Trước</button><span>${offset + 1} / ${total}</span><button ${offset + 1 >= total ? "disabled" : ""} onclick="shop.flip(1)">Sau →</button></div>` : list.length ? "" : "Thử tìm tên khác hoặc chọn Tất cả."}`;
  }
  function flip(d) {
    offset += d;
    $("#goods").innerHTML = results();
    $("#shop-tabs").scrollIntoView?.({ block: "start" });
  }
  function filter(n) {
    category = n;
    offset = 0;
    document
      .querySelectorAll("#shop-tabs button")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(+b.dataset.cat === n)),
      );
    $("#goods").innerHTML = results();
  }
  function search(value) {
    query = value;
    filter(category);
  }
  function page() {
    const best = [
      style() * 4 + 1,
      petStart + (story() % 50),
      roomStart + (story() % 16),
      37 + (story() % 50),
    ];
    return `<h1>Shop quà tặng</h1><div class="wallet">${face()}<div><strong>${gem(balance())}</strong><small>${items.filter((_, i) => has(i)).length} / ${items.length} mẫu đã sở hữu</small></div></div>
 ${controls()}<details class="earning"><summary>Cách kiếm kim cương</summary>Thẻ mới +2 · Trả lời đúng lần đầu mỗi thẻ trong game +3 · Đọc hiểu +5 mỗi bài · Điền từ +2 mỗi câu · Sao ngày +5. Cần mạng để mua.</details>
 <details class="earning"><summary>Gợi ý · ${topic()}</summary><div class="store-grid">${best.map(tile).join("")}</div></details>
 <div id="shop-tabs">${choices.map(([id, label]) => `<button data-cat="${id}" aria-pressed="${category === id}" onclick="shop.filter(${id})">${label}</button>`).join("")}</div>
 <input type="search" id="giftSearch" placeholder="Tìm quà theo tên" aria-label="Tìm quà" value="${query.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")}" oninput="shop.search(this.value)">
 <div id="goods">${results()}</div><a href="credits.txt" target="_blank" rel="noopener">Nguồn ảnh và giấy phép</a>`;
  }
  return {
    items,
    adjust,
    fade,
    petName: () => items[worn(5)][0],
    filter,
    search,
    flip,
    reset,
    scene,
    muse,
    topicOf,
    scope,
    topic,
    story,
    choose,
    suggest,
    balance,
    gem,
    face,
    apply,
    page,
    inspect,
    showcase,
  };
})();
