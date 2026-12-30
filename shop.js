// Theme bundles are ordered by relevance for each story topic.
const shop = (() => {
  const groups = [
    [0, 1, 2, 9, 11, 12, 15, 16, 17, 25, 32, 33, 35, 38, 40, 52, 59],
    [3, 6, 8, 10, 18, 23, 24, 26, 28, 34, 39, 44, 45, 48, 49, 50, 53, 54, 55],
  ];
  const items = [];
  const labels = ["Avatar", "Avatar GIF", "Khung", "Hình nền"];
  for (const [i, p] of ["bean", "mochi", "luna"].entries()) {
    const pet = ["Gấu Latte", "Ếch Mầm", "Mèo Luna"][i];
    items.push(
      [pet, 0, 10, p + ".png"],
      [pet + " · Sao nhỏ", 1, 50, p + ".gif"],
      [["Mật ong", "Ngọc lục bảo", "Ngân hà"][i], 2, 20, p],
      [["Nắng mai", "Rừng sương", "Hoàng hôn tím"][i], 3, 30, p],
    );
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
    if (!state.owned.includes(id)) return;
    const slot = items[id][1] === 1 ? 0 : items[id][1];
    const current = state.wear[slot];
    state.wear[slot] = [
      Math.max(Date.now(), (current?.[0] || 0) + 1),
      current?.[1] === id ? -1 : id,
    ];
    save();
    render(4);
  }
  function worn(slot) {
    const id = state.wear[slot]?.[1];
    return state.owned.includes(id) ? id : -1;
  }
  function face(id = worn(0), frame = worn(2)) {
    const src = items[id]?.[3] || "small.png";
    return `<span class="face rim-${items[frame]?.[3] || "none"}"><picture><source media="(prefers-reduced-motion: reduce)" srcset="${src.replace(".gif", ".png")}"><img alt="" src="${src}"></picture></span>`;
  }
  function apply() {
    document.body.dataset.theme = items[worn(3)]?.[3] || "";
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
    return type === 3
      ? `<span class="swatch" data-theme="${src}"></span>`
      : type === 2
        ? face(worn(0), i)
        : face(i);
  }
  function tile(i) {
    const [title, type, price] = items[i],
      owned = state.owned.includes(i),
      using = worn(type === 1 ? 0 : type) === i;
    return `<button class="product" onclick="shop.inspect(${i})">${preview(i)}<small>${labels[type]}</small><b>${title}</b>${using ? "<span>Đang dùng ✓</span>" : owned ? "<span>Đã sở hữu</span>" : gem(price)}</button>`;
  }
  function inspect(i) {
    const [title, type, price] = items[i],
      owned = state.owned.includes(i),
      using = worn(type === 1 ? 0 : type) === i;
    modal(
      labels[type],
      `<div class="detail">${preview(i)}<h2>${title}</h2>
 <p id="buyNote">${owned ? "Đã sở hữu" : balance() < price ? "Cần thêm " + gem(price - balance()) : "Sau khi mua còn " + gem(balance() - price)}</p>
 <button class="primary" id="buy">${using ? "Tháo xuống" : owned ? "Trang bị" : balance() < price ? "Học để nhận kim cương" : "Mua và trang bị · " + gem(price)}</button></div>`,
    );
    const btn = $("#buy");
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
  function page() {
    const best = items
      .map((_, i) => i)
      .filter((i) => Math.floor(i / 4) === style());
    return `<h1>Shop quà tặng</h1><div class="wallet">${face()}<div><strong>${gem(balance())}</strong><small>${state.owned.length} vật phẩm đã sở hữu</small></div></div>
 <details class="earning"><summary>Cách kiếm kim cương</summary>Thẻ mới +2 · Trả lời đúng lần đầu mỗi thẻ trong game +3 · Đọc hiểu +5 mỗi bài · Điền từ +2 mỗi câu · Sao ngày +5. Kim cương chỉ dùng trong app. Cần mạng để mua.</details>
 <h2>Dành cho bạn · ${topic()}</h2><div class="store-grid">${best.map(tile).join("")}</div>
 <h2>Khám phá thêm</h2><div class="store-grid">${items.map((_, i) => (best.includes(i) ? "" : tile(i))).join("")}</div>`;
  }
  return {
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
