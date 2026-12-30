// Keep the controls in the page. A local video track mirrors the card for system PiP.
const review = (() => {
  let stop = () => {};
  const tile = () =>
    `<button class="reminder review-start" onclick="review.start()"><span class="tile">${icon("Layers")}</span><div><strong>Ôn từ nổi</strong><small>Picture-in-Picture · Từ đã học</small></div>${icon("ChevronRight")}</button>`;
  function start() {
    if (!account.active()) return;
    stop();
    const learned = all.filter((c) => !c.sentence && seen(c));
    if (!learned.length)
      return modal(
        "Ôn từ nổi",
        '<p>Hoàn thành ít nhất một thẻ từ vựng để bắt đầu ôn ngẫu nhiên.</p><button class="primary" onclick="dialog.close();go(1)">Chọn bài học</button>',
      );
    const box = document.createElement("div");
    box.className = "mini-review";
    box.innerHTML = `<canvas width="800" height="400" role="img"></canvas><video muted playsinline aria-hidden="true"></video><div><button data-id="pause">Dừng</button><button data-id="next">Từ khác</button><button data-id="pip">Mở PiP ↗</button><button data-id="close" aria-label="Đóng ôn từ">${icon("X", 18)}</button></div><small role="status">Đổi từ mỗi 8 giây · Chọn Mở PiP để xem ngoài app.</small>`;
    document.body.append(box);
    const el = (s) => box.querySelector(s);
    const video = el("video"),
      canvas = el("canvas"),
      ctx = canvas.getContext("2d"),
      note = el("small"),
      pip = el("[data-id=pip]"),
      pause = el("[data-id=pause]");
    // The in-page preview may animate the pet. Video uses the still portrait.
    const portrait = document.createElement("img");
    portrait.alt = "";
    box.append(portrait);
    const image = new Image();
    let drag;
    canvas.onpointerdown = (e) => {
      const r = box.getBoundingClientRect();
      drag = [e.clientX - r.left, e.clientY - r.top];
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      box.style.inset =
        Math.max(
          0,
          Math.min(innerHeight - box.offsetHeight, e.clientY - drag[1]),
        ) +
        "px auto auto " +
        Math.max(
          0,
          Math.min(innerWidth - box.offsetWidth, e.clientX - drag[0]),
        ) +
        "px";
    };
    canvas.onlostpointercapture = () => {
      drag = null;
    };
    let queue = [],
      current,
      paused = false,
      timer,
      watchdog,
      active = false;
    function draw() {
      if (!box.isConnected) return;
      const [word, vi] = current.parts;
      const palette = {
        bean: ["#fff7db", "#ffcea7"],
        mochi: ["#dbffc5", "#9fe8dd"],
        luna: ["#d4ccff", "#ffe6fb"],
      }[document.body.dataset.theme] || ["#edfff8", "#c1efe9"];
      const bg = ctx.createLinearGradient(0, 0, 800, 400);
      bg.addColorStop(0, palette[0]);
      bg.addColorStop(1, palette[1]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 800, 400);
      const face = document.querySelector("header .face");
      const src = face?.querySelector("img")?.src;
      if (src && portrait.src !== src) {
        portrait.src = window.matchMedia?.("(prefers-reduced-motion: reduce)")
          .matches
          ? src.replace(".gif", ".png")
          : src;
        image.src = src.replace(".gif", ".png");
      }
      ctx.beginPath();
      ctx.arc(142, 200, 111, 0, Math.PI * 2);
      ctx.fillStyle = face?.classList.contains("rim-luna")
        ? "#8e64db"
        : face?.classList.contains("rim-bean")
          ? "#edab2c"
          : face?.classList.contains("rim-mochi")
            ? "#0bab89"
            : "#fff";
      ctx.fill();
      if (image.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(142, 200, 100, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(image, 42, 100, 200, 200);
        ctx.restore();
      }
      ctx.textAlign = "center";
      function line(value, size, y, color) {
        ctx.fillStyle = color;
        do {
          ctx.font = "700 " + size-- + 'px "Be Vietnam Pro",sans-serif';
        } while (ctx.measureText(value).width > 494 && size > 27);
        ctx.fillText(value, 520, y, 494);
      }
      line(current.topic || "Giao tiếp cơ bản", 26, 92, "#27645d");
      line(word, 76, 211, "#182e3c");
      line(vi, 47, 295, "#075c56");
      canvas.setAttribute("aria-label", word + " · " + vi);
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused) timer = setTimeout(next, 8000);
    }
    function next() {
      if (!queue.length) {
        queue = shuffle(all.filter((c) => !c.sentence && seen(c)));
        if (queue.length > 1 && queue.at(-1) === current)
          queue.unshift(queue.pop());
      }
      current = queue.pop();
      draw();
      schedule();
    }
    image.onload = draw;
    el("[data-id=next]").onclick = next;
    pause.onclick = () => {
      paused = !paused;
      pause.textContent = paused ? "Tiếp" : "Dừng";
      schedule();
    };
    function fallback() {
      if (active || !box.isConnected) return;
      note.textContent =
        "Trình duyệt chưa mở được PiP. Bạn vẫn có thể ôn trong app.";
      pip.disabled = true;
      release();
    }
    function release() {
      clearTimeout(watchdog);
      video.pause();
      video.srcObject?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }
    function entered() {
      active = true;
      clearTimeout(watchdog);
      pip.textContent = "Thu về";
      note.textContent = "Đang ôn trong cửa sổ nổi của thiết bị.";
    }
    function leave() {
      if (!active) return;
      active = false;
      pip.textContent = "Mở PiP ↗";
      note.textContent = "Đang ôn trong app.";
    }
    function exit() {
      if (document.pictureInPictureElement === video)
        document.exitPictureInPicture().catch(() => {});
      else if (video.webkitPresentationMode === "picture-in-picture")
        video.webkitSetPresentationMode("inline");
    }
    video.onenterpictureinpicture = entered;
    video.onleavepictureinpicture = leave;
    video.addEventListener("webkitpresentationmodechanged", () =>
      video.webkitPresentationMode === "picture-in-picture"
        ? entered()
        : leave(),
    );
    pip.onclick = async () => {
      if (active) return exit();
      try {
        await video.play();
        if (!box.isConnected) return;
        watchdog = setTimeout(fallback, 3500);
        if (document.pictureInPictureEnabled && video.requestPictureInPicture)
          await video.requestPictureInPicture();
        else if (video.webkitSupportsPresentationMode?.("picture-in-picture"))
          video.webkitSetPresentationMode("picture-in-picture");
        else fallback();
      } catch {
        fallback();
      }
    };
    stop = () => {
      clearTimeout(timer);
      exit();
      box.remove();
      release();
      image.onload = null;
      stop = () => {};
    };
    el("[data-id=close]").onclick = stop;
    next();
    try {
      if (
        !canvas.captureStream ||
        !(
          (document.pictureInPictureEnabled && video.requestPictureInPicture) ||
          video.webkitSetPresentationMode
        )
      )
        return fallback();
      video.muted = true;
      video.srcObject = canvas.captureStream(2);
      draw();
      video.play().catch(() => {});
    } catch {
      fallback();
    }
  }
  return { tile, start, stop: () => stop() };
})();
