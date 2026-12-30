const arena = (() => {
  let dispose = () => {};
  function stop() {
    dispose();
    dispose = () => {};
  }
  function launch(mode, scope) {
    stop();
    const space = mode === 6;
    const pool = scope >= 0 ? topics.get(topicNames[scope]) : all.slice(36);
    const focus =
      scope === -1 ? shuffle(all.filter((c) => !c.sentence && seen(c))) : [];
    const deck = [],
      used = new Set();
    for (const c of [...focus, ...shuffle(pool)]) {
      const [w, v] = c.parts;
      if (used.has(w) || used.has(v)) continue;
      used.add(w);
      used.add(v);
      deck.push(c);
      if (deck.length === 9) break;
    }
    const label = scope >= 0 ? topicNames[scope] : "Tổng hợp";
    let score = 0,
      combo = 0,
      earned = 0,
      alive = true,
      timer,
      pause;
    function delay(f, ms) {
      clearTimeout(pause);
      pause = setTimeout(() => {
        if (alive && dialog.open && $(".arena")) f();
      }, ms);
    }
    dispose = () => {
      alive = false;
      clearInterval(timer);
      clearTimeout(pause);
      document.removeEventListener("visibilitychange", visibility);
    };
    function visibility() {
      if (document.hidden && timer && !paused) toggle();
    }
    let paused = false,
      toggle = () => {};
    function record(c, ok) {
      earned += recordAnswer(c.id, ok);
      if (ok) {
        score++;
        combo++;
        state.scores[mode] = Math.max(score, state.scores[mode]);
        state.wrong = state.wrong.filter((id) => id !== c.id);
        activity();
      } else {
        combo = 0;
        if (!state.wrong.includes(c.id)) state.wrong.push(c.id);
        save();
      }
    }
    function end(won) {
      stop();
      modal(
        games[mode][0],
        `<article class="finale"><div>${won ? "🏆" : "🌙"}</div><h2>${won ? "Chiến thắng!" : "Thử lại một lượt nhé!"}</h2><p>${score}/${space ? 9 : 6} ${space ? "đòn trúng" : "cặp đúng"} · +${earned} 💎</p>
 <button class="primary" onclick="play(${mode},${scope})">Chơi lại</button><button onclick="dialog.close();go(4)">Ghé shop</button></article>`,
      );
    }
    modal(
      games[mode][0],
      `<div class="arena"><div class="splash ${space ? "space" : "lagoon"}"><img src="${space ? "luna" : "mochi"}.gif" alt=""><strong>${label}</strong><p>${space ? "Vượt 3 trạm không gian. Chọn nghĩa đúng để bắn. Ba câu đúng liên tiếp tạo khiên chắn." : "Ghép 6 cặp Anh – Việt trong 60 giây. Ghép đúng liên tiếp để cộng giờ. Bạn có một lần đóng băng đồng hồ."}</p><button class="primary" id="launch">Bắt đầu ${icon("Play")}</button></div></div>`,
    );
    $("#launch").onclick = () => (space ? battle() : pairs());
    function battle() {
      let hp = 3,
        shield = false,
        turn = 0;
      const stage = $(".arena");
      stage.innerHTML = `<div class="cosmos space"><div class="a-hud"></div>
 <svg class="orbiter" viewBox="0 0 180 120" aria-hidden="true">
 <path d="M32 76L15 102L54 92M148 76L165 102L126 92" fill="#ff8274"/>
 <path d="M46 69Q47 20 90 20Q133 20 134 69" fill="#91eaff" stroke="#fff" stroke-width="4"/>
 <path d="M62 65Q60 34 90 34Q120 34 118 65" fill="#563683"/>
 <path d="M69 45L81 51M111 45L99 51" stroke="#ffef72" stroke-width="6" stroke-linecap="round"/>
 <ellipse cx="90" cy="79" rx="59" ry="21" fill="#4c2c85"/>
 <ellipse cx="90" cy="71" rx="73" ry="18" fill="#c1a2ff" stroke="white" stroke-width="3"/>
 <path d="M36 71h108" stroke="#fff7af" stroke-width="9" stroke-dasharray="2 19" stroke-linecap="round"/>
 </svg><div class="beam"></div><div id="pilot">${shop.face()}</div></div><div class="bossbox"><h2></h2><div id="battle-grid"></div><div role="status" id="verdict"></div></div>`;
      function ask() {
        if (!hp || turn === deck.length) return end(hp > 0);
        const c = deck[turn],
          round = Math.floor(turn / 3);
        $(".orbiter").style.filter = `hue-rotate(${round * 100}deg)`;
        $(".a-hud").innerHTML =
          `<b>Trạm ${round + 1}/3 · ${3 - (turn % 3)} HP</b><span>${shield ? "🛡️ " : ""}${"♥".repeat(hp)} · ${earned} 💎</span>`;
        $(".bossbox h2").textContent = c.parts[0];
        $("#verdict").textContent = combo
          ? "Chuỗi đúng ×" + combo
          : "Chọn nghĩa đúng";
        const choices = alternatives(c, pool);
        const grid = $("#battle-grid");
        grid.inert = false;
        grid.innerHTML = choices
          .map((t) => `<button>${t.parts[1]}</button>`)
          .join("");
        [...grid.children].forEach(
          (b, j) =>
            (b.onclick = () => {
              if (grid.inert) return;
              grid.inert = true;
              const ok = choices[j] === c;
              record(c, ok);
              grid.children[choices.indexOf(c)].classList.add("hit");
              let message;
              if (ok) {
                turn++;
                if (combo % 3 === 0) shield = true;
                message =
                  turn % 3 === 0
                    ? "Trạm đã được giải phóng!"
                    : "Trúng đích! ×" + combo;
              } else {
                b.classList.add("missed");
                if (!shield) hp--;
                shield = false;
                message = c.parts[0] + " · " + c.parts[1];
              }
              $("#verdict").textContent = message;
              const target = ok ? $(".orbiter") : $("#pilot");
              $(".beam").animate?.(
                [
                  { transform: "scaleY(0)", opacity: 1 },
                  { transform: "scaleY(1)", opacity: 1 },
                  { opacity: 0 },
                ],
                { duration: 440, direction: ok ? "normal" : "reverse" },
              );
              target.animate?.(
                [
                  { translate: "-8px", opacity: 0.4 },
                  { translate: "8px", opacity: 1 },
                ],
                { duration: 80, iterations: 4 },
              );
              delay(ask, ok ? 730 : 1700);
            }),
        );
      }
      ask();
    }
    function pairs() {
      let remaining = 60,
        last = performance.now(),
        chosen,
        locked = false,
        frozen = 0,
        usedIce = false;
      const stage = $(".arena");
      const tiles = shuffle(
        deck.slice(0, 6).flatMap((c) => [0, 1].map((lang) => ({ c, lang }))),
      );
      stage.innerHTML = `<div class="lagoon duo"><div class="a-hud"><strong id="timeLeft">60 s</strong><button id="ice">❄ +8 giây</button><button id="hold">Tạm dừng</button></div><progress max="60" value="60"></progress><div class="pairboard">${tiles.map(({ c, lang }) => `<button class="lang${lang}">${c.parts[lang]}</button>`).join("")}</div><div id="pair-info" role="status">Chọn một từ và nghĩa tương ứng</div></div>`;
      toggle = () => {
        paused = !paused;
        last = performance.now();
        $("#hold").textContent = paused ? "Tiếp tục" : "Tạm dừng";
        $(".pairboard").style.visibility = paused ? "hidden" : "visible";
        $("#ice").disabled = paused || usedIce;
      };
      $("#hold").onclick = toggle;
      document.addEventListener("visibilitychange", visibility);
      $("#ice").onclick = () => {
        if (usedIce) return;
        usedIce = true;
        frozen = 8;
        $("#ice").disabled = true;
      };
      timer = setInterval(() => {
        if (!dialog.open || !$(".pairboard")) return stop();
        const now = performance.now(),
          elapsed = (now - last) / 1000;
        last = now;
        if (paused || score === 6) return;
        remaining -= Math.max(0, elapsed - frozen);
        frozen = Math.max(0, frozen - elapsed);
        if (remaining <= 0) return end(false);
        $("#timeLeft").textContent =
          Math.ceil(remaining) +
          " s" +
          (frozen ? " ❄ " + Math.ceil(frozen) : "");
        $(".duo progress").value = remaining;
      }, 120);
      const buttons = [...$(".pairboard").children];
      buttons.forEach(
        (b, i) =>
          (b.onclick = () => {
            if (locked || paused || b.disabled) return;
            const t = tiles[i];
            if (chosen !== undefined)
              buttons[chosen].classList.remove("picked");
            if (chosen === i) {
              chosen = undefined;
              return;
            }
            if (chosen === undefined || tiles[chosen].lang === t.lang) {
              chosen = i;
              b.classList.add("picked");
              return;
            }
            const other = buttons[chosen],
              prev = tiles[chosen],
              ok = prev.c.id === t.c.id;
            chosen = undefined;
            record(t.lang ? prev.c : t.c, ok);
            if (ok) {
              b.disabled = other.disabled = true;
              b.classList.add("paired");
              other.classList.add("paired");
              if (combo > 1) remaining = Math.min(60, remaining + 3);
              $("#pair-info").textContent =
                `${score}/6 · Chuỗi ×${combo} ${combo > 1 ? "+3 s" : ""} · +${earned} 💎`;
              if (score === 6) delay(() => end(true), 650);
            } else {
              locked = true;
              $("#pair-info").textContent = "Chưa khớp · Thử cặp khác!";
              b.classList.add("missed");
              other.classList.add("missed");
              delay(() => {
                b.classList.remove("missed");
                other.classList.remove("missed");
                locked = false;
              }, 480);
            }
          }),
      );
    }
  }
  return { stop, launch };
})();
