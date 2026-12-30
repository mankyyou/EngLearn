function arcade(mode, scope) {
  const fish = mode === 3,
    mine = mode === 4;
  const valid = (c) =>
    !c.sentence && (!mine || /^[a-z]{1,12}$/i.test(c.parts[0]));
  const pool = (
    scope >= 0 ? topics.get(topicNames[scope]) : all.slice(36)
  ).filter(valid);
  const priority =
    scope === -1 ? shuffle(all.filter((c) => valid(c) && seen(c))) : [];
  const queue = [],
    used = new Set();
  for (const c of [
    ...priority,
    ...shuffle(scope === -1 ? pool.slice(0, 150) : pool),
  ].sort(
    (a, b) =>
      Number(state.wrong.includes(b.id)) - Number(state.wrong.includes(a.id)),
  )) {
    if (used.has(c.parts[0])) continue;
    queue.push(c);
    used.add(c.parts[0]);
    if (queue.length === (mode === 5 ? 10 : 5)) break;
  }
  let i = 0,
    score = 0,
    lives = 3,
    half = true,
    hint = true;
  function round() {
    const c = queue[i],
      title = games[mode][0];
    if (!c || !lives) {
      modal(
        title,
        `<article>${icon("Trophy", 52)}<h2>${!lives ? "Hết lượt" : score === queue.length ? "Xuất sắc!" : "Hoàn thành!"}</h2><p>Đúng ${score}/${i} câu · Kỷ lục ${state.scores[mode]} câu</p><button class="primary" onclick="play(${mode},${scope})">Chơi lại</button></article>`,
      );
      return;
    }
    const [word, vi, en] = c.parts;
    const choices = alternatives(c, pool);
    const scene = fish
      ? `<div class="sea">${choices.map((t, j) => `<button style="--lane:${j}" class="fish"><svg viewBox="0 0 160 58" aria-hidden="true"><path d="M33 29L6 8Q1 26 6 50L33 32" fill="currentColor"/><path d="M67 12Q73 -3 103 2L97 11" fill="currentColor"/><ellipse cx="90" cy="29" rx="65" ry="22" fill="currentColor"/><circle cx="141" cy="22" r="6" fill="white"/><circle cx="143" cy="22" r="3" fill="#10334b"/><path d="M137 32q4 5 9 0" fill="none" stroke="#10334b" stroke-width="2"/></svg><span>${t.parts[0]}</span></button>`).join("")}<div id="shot"></div></div>`
      : mine
        ? `<div id="answer"></div><div class="mine"><div id="rope"></div>${shuffle(
            [
              ...word.toLowerCase(),
              ...shuffle("abcdefghijklmnopqrstuvwxyz").slice(0, 3),
            ],
          )
            .map((ch) => `<button>${ch}</button>`)
            .join("")}</div><button id="clue">Gợi ý chữ tiếp theo</button>`
        : `<div class="ladder">${queue.map((_, j) => `<span class="${j === i ? "here" : j < i ? "past" : ""}">${j + 1}</span>`).join("")}</div>
 <div class="choices quiz">${choices.map((t, j) => `<button><b>${"ABCD"[j]}</b>${t.parts[1]}</button>`).join("")}</div>
 <div class="actions"><button id="half" ${half ? "" : "disabled"}>Loại 2 đáp án</button><button id="hint" ${hint ? "" : "disabled"}>Gợi ý tiếng Anh</button></div><small id="gloss"></small>`;
    modal(
      title,
      `<div class="hud"><b>${i + 1}/${queue.length} · ${score} đúng</b><span>${"♥".repeat(lives)}</span></div>
 <div class="arc"><small>${fish ? "Bắn cá mang từ đúng" : mine ? "Kéo từng chữ theo thứ tự" : "Chọn nghĩa đúng để lên bậc"}</small>
 <h3>${fish || mine ? vi : word}</h3>${scene}</div><div id="result" role="status"></div>`,
    );
    const area = $(".arc");
    function finish(ok) {
      const earned = recordAnswer(c.id, ok);
      const reward = ok ? festival.score(mode, c.id) : "";
      area.inert = true;
      if (ok) {
        score++;
        state.wrong = state.wrong.filter((id) => id !== c.id);
        activity();
      } else {
        if (!state.wrong.includes(c.id)) state.wrong.push(c.id);
        lives--;
      }
      state.scores[mode] = Math.max(score, state.scores[mode]);
      save();
      $(".hud").innerHTML =
        `<b>${i + 1}/${queue.length} · ${score} đúng</b><span>${"♥".repeat(lives)}</span>`;
      $("#result").innerHTML =
        `${reward}<b>${ok ? (earned ? "Chính xác! +3 💎" : "Chính xác!") : "Hãy nhớ đáp án này"}</b><button class="review">${word} — ${vi} ${icon("Volume2")}</button><button class="primary">Tiếp tục</button>`;
      $(".review").onclick = () => speak(c.id);
      $("#result .primary").onclick = () => {
        i++;
        round();
      };
      $("#result .primary").focus();
    }
    if (fish) {
      area.querySelectorAll(".fish").forEach(
        (b, j) =>
          (b.onclick = () => {
            const shot = $("#shot");
            const r = b.getBoundingClientRect(),
              s = shot.getBoundingClientRect();
            area.classList.add("freeze");
            shot.animate(
              [
                { transform: "translate(0,0)" },
                {
                  transform: `translate(${r.left + r.width / 2 - s.left}px,${r.top + r.height / 2 - s.top}px)`,
                },
              ],
              230,
            );
            b.classList.add(choices[j] === c ? "catch" : "miss");
            finish(choices[j] === c);
          }),
      );
    } else if (mine) {
      let n = 0,
        errors = 0;
      const answer = $("#answer");
      function slots() {
        answer.textContent = word.slice(0, n) + "_".repeat(word.length - n);
      }
      slots();
      const rocks = [...area.querySelectorAll(".mine button")];
      $("#clue").onclick = () =>
        rocks
          .find((b) => !b.disabled && b.textContent === word[n].toLowerCase())
          .classList.add("glow");
      rocks.forEach(
        (b) =>
          (b.onclick = () => {
            if (b.textContent !== word[n].toLowerCase()) {
              b.animate(
                [
                  { transform: "translateX(-5px)" },
                  { transform: "translateX(5px)" },
                ],
                { duration: 70, iterations: 3 },
              );
              b.classList.add("wrong-rock");
              if (++errors === 3) finish(false);
              else
                $("#clue").textContent =
                  "Còn " + (3 - errors) + " lần thử · Gợi ý";
              return;
            }
            const rope = $("#rope"),
              x = b.offsetLeft + b.offsetWidth / 2 - rope.offsetLeft,
              y = b.offsetTop + b.offsetHeight / 2;
            rope.style.transform = "rotate(" + -Math.atan2(x, y) + "rad)";
            rope.animate(
              [
                { height: "0" },
                { height: Math.hypot(x, y) + "px" },
                { height: "0" },
              ],
              450,
            );
            b.animate(
              [
                { transform: "translate(0,0)" },
                { transform: `translate(${-x}px,${-y}px)`, opacity: 0 },
              ],
              { duration: 250, delay: 190 },
            );
            b.disabled = true;
            b.classList.remove("glow");
            n++;
            slots();
            if (n === word.length) finish(true);
          }),
      );
    } else {
      const buttons = [...area.querySelectorAll(".quiz button")];
      buttons.forEach(
        (b, j) =>
          (b.onclick = () => {
            b.classList.add(choices[j] === c ? "correct" : "incorrect");
            buttons[choices.indexOf(c)].classList.add("correct");
            finish(choices[j] === c);
          }),
      );
      $("#half").onclick = () => {
        half = false;
        $("#half").disabled = true;
        shuffle(buttons.filter((_, j) => choices[j] !== c))
          .slice(0, 2)
          .forEach((b) => (b.disabled = true));
      };
      $("#hint").onclick = () => {
        hint = false;
        $("#hint").disabled = true;
        $("#gloss").textContent = en;
      };
    }
  }
  round();
}
