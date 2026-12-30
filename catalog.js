const courseCount = lessons.length;
const topics = new Map();
const types = {
  adj: "Tính từ",
  adv: "Trạng từ",
  n: "Danh từ",
  v: "Động từ",
  "": "Cách dùng",
};
vocabulary.forEach(([word, topic, pos, vi, en], index) => {
  if (!topics.has(topic)) topics.set(topic, []);
  topics.get(topic).push({
    id: 36 + index,
    sentence: false,
    topic,
    pos,
    parts: [word, vi, en, types[pos]],
  });
});
const topicNames = [
  ...new Set([
    "Từ nền tảng",
    "Gia đình",
    "Ẩm thực",
    "Học đường",
    "Công việc",
    "Du lịch và giao thông",
    "Sức khỏe",
    "Công nghệ",
    "Thể thao",
    "Nhà cửa",
    "Động vật",
    "Cảm xúc",
    ...[...topics.keys()].sort((a, b) => a.localeCompare(b, "vi")),
  ]),
];
for (const title of topicNames) {
  const group = topics.get(title);
  const parts = Math.ceil(group.length / 10);
  for (let i = 0; i < parts; i++) {
    const cards = group.slice(
      Math.round((i * group.length) / parts),
      Math.round(((i + 1) * group.length) / parts),
    );
    cards.forEach((c) => (c.lesson = lessons.length));
    lessons.push({
      id: lessons.length,
      icon: "BookOpen",
      topic: title,
      title: title + " · " + (i + 1),
      cards,
    });
  }
}
const fold = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
function catalog() {
  return `<h1>Bài học</h1><p>5.000 từ phổ biến · ${topics.size} chủ đề · ${lessons.length} bài</p>
 ${reading.tile()}<input id="lookup" type="search" placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc chủ đề" aria-label="Tìm bài học" oninput="browse(this.value)">
 <div id="shelf"></div>
 <details><summary>Nguồn dữ liệu và cách chọn từ</summary>
 <p>EngLearn lọc 5.000 từ có nghĩa tiếng Việt theo thứ tự phổ biến từ <a href="https://github.com/aparrish/wordfreq-en-25000">wordfreq</a>. Phân nhóm tự động theo WordNet và điều chỉnh thủ công. Mỗi thẻ chọn một nghĩa, có thể chưa chính xác với mọi ngữ cảnh.</p>
 Dữ liệu từ điển: Từ điển Anh–Việt thichhoc.com (thichhoc-dict), giấy phép CC BY-SA 4.0.<br>
 <a href="https://github.com/thichhoc-org/thichhoc-dict">https://github.com/thichhoc-org/thichhoc-dict</a><br>
 Nguồn gốc: WordNet 3.1 (Princeton), CMUdict (CMU), Wiktionary.<br>
 Đã chỉnh sửa dữ liệu. <a href="sources.txt">Ghi nguồn đầy đủ</a> · <a href="vocab.js">Tải bộ từ CC BY-SA 4.0</a></details>`;
}
let openedTopic = -1;
function browse(query = "", index = -1) {
  openedTopic = index;
  const q = fold(query.trim());
  const shelf = $("#shelf");
  if (index >= 0) {
    const title = topicNames[index];
    shelf.innerHTML = `<div class="heading"><button onclick="browse()">${icon("ArrowLeft")} Chủ đề</button><button onclick="chooseGame(${index})">Chơi ôn tập ${icon("Gamepad2")}</button></div>
 <h2>${title}</h2>${library(lessons.filter((l) => l.topic === title))}`;

    return;
  }
  const hits = q
    ? all
        .filter(
          (c) =>
            c.topic && c.parts.slice(0, 2).some((s) => fold(s).includes(q)),
        )
        .sort(
          (a, b) =>
            Number(fold(b.parts[0]) === q) - Number(fold(a.parts[0]) === q),
        )
        .slice(0, 40)
    : [];
  const rows = topicNames
    .map((t, i) => {
      if (!fold(t).includes(q)) return "";
      const cards = topics.get(t),
        n = cards.filter(seen).length;
      return `<button onclick="chooseTopic(${i})"><strong>${t}</strong><small>${n}/${cards.length} từ · ${Math.ceil(cards.length / 10)} bài</small>${bar(n, cards.length)}</button>`;
    })
    .join("");
  const basics = lessons
    .slice(0, courseCount)
    .filter((l) => fold(l.title).includes(q));
  shelf.innerHTML =
    (rows ? `<h2>Chủ đề từ vựng</h2><div class="topics">${rows}</div>` : "") +
      (hits.length
        ? `<h2>Kết quả từ vựng</h2><section class="library">${hits.map((c) => `<button onclick="openWord(${c.id})"><div><strong>${c.parts[0]} · ${c.parts[1]}</strong><small>${lessons[c.lesson].title}</small></div>${icon("ChevronRight")}</button>`).join("")}</section>`
        : "") +
      (basics.length
        ? `<h2>Giao tiếp cơ bản · A1</h2>${library(basics)}`
        : "") || "<p>Chưa có kết quả. Hãy thử từ ngắn hơn.</p>";
}
function chooseTopic(i) {
  shop.choose(topicNames[i]);
  $("main").innerHTML = catalog();
  browse("", i);
  window.scrollTo(0, 0);
}
function openWord(id) {
  shop.choose(all[id].topic);
  const l = lessons[all[id].lesson];
  study(l.cards, l.title, l.cards.indexOf(all[id]));
}
function chooseGame(i) {
  modal(
    "Ôn " + topicNames[i],
    `<div class="choices">${[8, 6, 7, 3, 4, 5, 0, 2].map((m) => `<button onclick="play(${m},${i})">${games[m][0]}</button>`).join("")}</div>`,
  );
}
function scopeSelector() {
  return `<select onchange="if(this.value>=0){shop.choose(topicNames[this.value]);render(2)}" aria-label="Chủ đề chơi" id="scope"><option value="-1">Ưu tiên từ đã học</option><option value="-2">Ngẫu nhiên · 5.000 từ</option>${topicNames.map((t, i) => `<option value="${i}" ${i === shop.scope() ? "selected" : ""}>${t}</option>`).join("")}</select>`;
}
function alternatives(c, pool) {
  const set = new Set([c.parts[0], c.parts[1]]);
  const result = [c];
  for (const t of [...shuffle(pool), ...shuffle(all.slice(36, 100))]) {
    if (set.has(t.parts[0]) || set.has(t.parts[1])) continue;
    result.push(t);
    set.add(t.parts[0]);
    set.add(t.parts[1]);
    if (result.length === 4) break;
  }
  return shuffle(result);
}
