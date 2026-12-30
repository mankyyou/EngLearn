const reading = (() => {
  const lines = (s) => s.match(/[^.!?]+[.!?]/g).map((t) => t.trim());
  const clean = (s) => s.replace(/[\[\]]/g, "");
  const cards = stories.flatMap(([topic, title, en, vi], i) =>
    lines(en).map((line, j) => ({
      id: i * 3 + j,
      topic,
      vi: lines(vi)[j],
      line,
      word: line.match(/\[(.*?)\]/)[1],
    })),
  );
  const clusters = [
    [0, 14, 19, 20, 23, 34, 39, 41, 43, 49, 53, 54, 56, 58],
    [1, 9, 11, 16, 25, 32, 52, 55, 59],
    [2, 12, 15, 24, 33, 35, 38, 51],
    [3, 4, 7, 13, 22, 30, 36, 40, 46, 57],
    [5, 18, 21, 26, 45, 47, 48, 61],
    [6, 8, 10, 17, 28, 44, 50],
    [27, 29, 31, 37, 42, 60],
  ];
  function deck(scope, random) {
    const index =
      scope >= 0 ? stories.findIndex((s) => s[0] === topicNames[scope]) : -1;
    if (index < 0)
      return random ? shuffle(cards).slice(0, 10) : cards.slice(0, 10);
    const cluster = clusters.find((group) => group.includes(index));
    const others = cards.filter(
      (c) =>
        cluster.includes(Math.floor(c.id / 3)) && c.topic !== topicNames[scope],
    );
    const result = [
      ...cards.slice(index * 3, index * 3 + 3),
      ...(random ? shuffle(others) : others).slice(0, 7),
    ];
    return random ? shuffle(result) : result;
  }
  function speakText(text) {
    if (!window.speechSynthesis)
      return alert("Thiết bị chưa hỗ trợ đọc tiếng Anh.");
    speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = "en-US";
    msg.rate = 0.87;
    speechSynthesis.speak(msg);
  }
  function tile(i = shop.story()) {
    const [topic, title, en] = stories[i];
    return `<button class="readtile" onclick="reading.open(${i})"><span>${icon("BookOpen", 24)}</span><div><small>BÀI ĐỌC · ${topic}</small><strong>${title} ${state.read.includes(i) ? "✓" : ""}</strong><small>${clean(lines(en)[0])}</small></div>${icon("ChevronRight")}</button>`;
  }
  function open(i) {
    if (!account.active()) return;
    const [topic, title, en, vi] = stories[i];
    shop.choose(topic);
    const task = cards[i * 3 + 2];
    const answers = shuffle([
      task.word,
      ...shuffle([
        ...new Set(
          cards.filter((c) => c.word !== task.word).map((c) => c.word),
        ),
      ]).slice(0, 2),
    ]);
    modal(
      "Bài đọc · " + topic,
      `<div class="reader"><h2>${title}</h2>
 <button id="voice">${icon("Volume2")} Nghe cả bài</button>
 <div class="story">${lines(en)
   .map(
     (l, j) =>
       `<div>${l.replace(/\[(.*?)\]/g, "<mark>$1</mark>")}<small hidden>${lines(vi)[j]}</small></div>`,
   )
   .join("")}</div>
 <button id="translate">Hiện bản dịch</button>
 <h3>Đọc hiểu · Từ nào còn thiếu?</h3><p>${task.line.replace(/\[.*?\]/, "_____")}</p>
 <div class="chips">${answers.map((t) => `<button>${t}</button>`).join("")}</div>
 <p role="status" id="feedback"></p>
 <button class="primary" onclick="play(8,${topicNames.indexOf(topic)})">Chơi điền từ ${icon("ArrowRight")}</button></div>`,
    );
    $("#voice").onclick = () => speakText(clean(en));
    $("#translate").onclick = (e) => {
      const show = $(".story small").hidden;
      dialog
        .querySelectorAll(".story small")
        .forEach((el) => (el.hidden = !show));
      e.currentTarget.textContent = show ? "Ẩn bản dịch" : "Hiện bản dịch";
    };
    dialog.querySelectorAll(".chips button").forEach(
      (b) =>
        (b.onclick = () => {
          b.disabled = true;
          if (b.textContent !== task.word) {
            $("#feedback").textContent = "Đọc lại câu cuối và thử lại nhé.";
            return;
          }
          const fresh = !state.read.includes(i);
          if (fresh) {
            state.read.push(i);
            activity();
          }
          $(".chips").inert = true;
          $("#feedback").textContent =
            "Chính xác! " + (fresh ? "+5 💎" : "Bạn đã hoàn thành bài này.");
        }),
    );
  }
  function cloze(scope, random = true, hard = false) {
    window.speechSynthesis?.cancel();
    if (!account.active()) return;
    const list = deck(scope, random);
    let step = 0,
      solved = 0,
      earned = 0,
      hint = false;
    const used = new Set();
    const bank = shuffle(list.map((_, i) => i));
    modal(
      "Điền từ song ngữ",
      `<div class="cloze"><div class="cl-controls"><button id="order">${random ? "Ngẫu nhiên" : "Theo thứ tự"}</button><button id="difficulty">${hard ? "Nâng cao" : "Cơ bản"}</button></div>
 <small>${scope < 0 ? "Tổng hợp" : topicNames[scope] + " và chủ đề liên quan"} · Đổi chế độ sẽ tạo lượt mới.</small>
 <div class="stick"><button id="hintWord">Gợi ý</button><b id="progress"></b><div id="track"></div><div id="bankWords" class="chips"></div><div id="feedback" role="status">${hard ? "Gõ" : "Chọn"} từ cho câu màu xanh. Dùng gợi ý sẽ mất điểm câu đó.</div></div>
 <div class="sheet">${list.map((c, i) => `<div class="line"><span>${i + 1}. ${c.vi}</span><div>${c.line.replace(/\[.*?\]/, '<b class="hole">_____</b>')}</div></div>`).join("")}</div></div>`,
    );
    $("#order").onclick = () => cloze(scope, !random, hard);
    $("#difficulty").onclick = () => cloze(scope, random, !hard);
    $("#hintWord").onclick = () => {
      const word = list[step].word;
      $("#feedback").textContent = hint
        ? "Đáp án là " + word + ". Chọn hoặc nhập lại để nhớ từ."
        : word[0] + "… · " + word.length + " chữ cái";
      hint = true;
    };
    const rows = [...dialog.querySelectorAll(".line")];
    function show() {
      $("#progress").textContent =
        step + "/10 · " + solved + " đúng · +" + earned + " 💎";
      $("#track").innerHTML = bar(step, 10);
      rows.forEach((r, j) => r.classList.toggle("now", j === step));
      if (step === 10) {
        state.scores[8] = Math.max(state.scores[8], solved);
        save();
        modal(
          "Điền từ song ngữ",
          `<article>${icon("Trophy", 46)}<h2>Đúng ${solved}/10 câu</h2><p>Nhận ${earned} 💎</p><button id="again" class="primary">Lượt tiếp theo</button></article><div class="sheet">${rows.map((r) => r.outerHTML).join("")}</div>`,
        );
        $("#again").onclick = () => cloze(scope, true, hard);
        return;
      }
      const box = $("#bankWords");
      if (hard) {
        box.innerHTML =
          '<form><input required aria-label="Nhập từ còn thiếu" placeholder="Nhập từ tiếng Anh" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Kiểm tra</button></form>';
        box.querySelector("form").onsubmit = (e) => {
          e.preventDefault();
          const input = box.querySelector("input");
          if (input.value.trim()) answer(input.value.trim());
        };
        if (step) box.querySelector("input").focus({ preventScroll: true });
      } else {
        box.innerHTML = bank
          .map(
            (index) =>
              `<button ${used.has(index) ? "disabled" : ""}>${list[index].word}</button>`,
          )
          .join("");
        box
          .querySelectorAll("button")
          .forEach(
            (b, j) => (b.onclick = () => answer(b.textContent, bank[j])),
          );
      }
      const row = rows[step],
        y = row.getBoundingClientRect().top,
        limit = $(".stick").getBoundingClientRect().bottom;
      if (
        y < limit ||
        row.getBoundingClientRect().bottom >
          dialog.getBoundingClientRect().bottom - 16
      )
        dialog.scrollTop += y - limit - 8;
    }
    function answer(text, index) {
      const c = list[step],
        ok = c.word.toLowerCase() === text.toLowerCase();
      const hole = rows[step].querySelector(".hole");
      if (!ok) {
        hint = true;
        $("#feedback").textContent =
          "Chưa đúng. Từ bắt đầu bằng " + c.word[0] + ". Thử lại nhé!";
        return;
      }
      const fresh = !state.gaps.includes(c.id);
      if (fresh) {
        state.gaps.push(c.id);
        earned += 2;
      }
      if (!hint) solved++;
      hole.textContent = c.word;
      hole.classList.add(hint ? "assisted" : "correct");
      if (!hard) used.add(index);
      step++;
      hint = false;
      state.scores[8] = Math.max(state.scores[8], solved);
      activity();
      $("#feedback").textContent = c.word + " ✓ " + (fresh ? "+2 💎" : "");
      show();
    }
    show();
  }
  return { tile, open, cloze, cards, deck };
})();
