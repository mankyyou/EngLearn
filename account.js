const account = (() => {
  const configured = Boolean(
    window.SUPABASE_URL && window.SUPABASE_PUBLISHABLE_KEY && window.supabase,
  );
  let client,
    user = null,
    status = "",
    pending,
    version = 0,
    ready = !configured,
    timer,
    retry = 0;
  const table = "englearn_progress";
  const guest = "eng-v1";
  const key = () =>
    user ? "eng-v2:" + window.SUPABASE_URL + ":" + user.id : guest;
  const glyph =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></svg>';
  function button() {
    return (
      '<button id="account" title="Tài khoản" aria-label="Tài khoản" onclick="account.open()" class="' +
      (user ? "signed" : "") +
      '">' +
      glyph +
      "<span>" +
      (user ? "Tài khoản" : "Đăng nhập") +
      "</span></button>"
    );
  }
  function notify(message) {
    status = message;
    const box = $("#sync-status");
    if (box) box.textContent = message;
    const indicator = $("#account");
    if (indicator) indicator.title = message || "Tài khoản";
  }
  function refresh() {
    if (dialog.open) return;
    const scope = $("#scope")?.value,
      query = $("#lookup")?.value,
      topic = openedTopic;
    render();
    if (scope) $("#scope").value = scope;
    if (page === 1) {
      $("#lookup").value = query || "";
      browse(query || "", topic);
    }
  }
  function apply(data) {
    state = Progress.hydrate(data, deviceId);
    learnedIds.clear();
    state.seen.forEach((id) => learnedIds.add(id));
  }
  function persist() {
    localStorage.setItem(key(), JSON.stringify(state));
  }
  function schedule(delay = 1200) {
    clearTimeout(timer);
    if (user) timer = setTimeout(sync, delay);
  }
  function changed() {
    persist();
    if (user) {
      version++;
      notify("Đã lưu trên máy, đang chờ đồng bộ.");
      schedule();
    }
  }
  function store(uid) {
    return {
      async read() {
        const { data, error } = await client
          .from(table)
          .select("revision,progress")
          .eq("user_id", uid)
          .maybeSingle();
        if (error) throw error;
        return data;
      },
      async write(revision, progress) {
        const query = client.from(table);
        const { data, error } = revision
          ? await query
              .update({ revision: revision + 1, progress })
              .eq("user_id", uid)
              .eq("revision", revision)
              .select("revision")
          : await query.insert({ user_id: uid, progress }).select("revision");
        if (error?.code === "23505") return false;
        if (error) throw error;
        return data.length === 1;
      },
    };
  }
  async function sync() {
    if (!user) return true;
    if (pending) return pending;
    clearTimeout(timer);
    if (!navigator.onLine) {
      notify("Đang ngoại tuyến. Sẽ đồng bộ khi có mạng.");
      return false;
    }
    const session = user;
    const id = version;
    notify("Đang đồng bộ…");
    const job = Progress.sync(store(session.id), Progress.merge(state))
      .then((data) => {
        if (session !== user) return false;
        apply({
          ...Progress.merge(data, state),
          time: state.time,
          push: state.push,
        });
        persist();
        retry = 0;
        if (id !== version) {
          schedule(100);
          return false;
        }
        notify("Đã đồng bộ lúc " + new Date().toLocaleTimeString("vi-VN"));
        refresh();
        return true;
      })
      .catch((error) => {
        if (session === user) {
          notify(
            error.code === "PGRST205" || error.code === "42501"
              ? "Kiểm tra bảng và quyền truy cập trong supabase/setup.sql."
              : "Chưa đồng bộ được. Dữ liệu vẫn lưu trên máy. Hãy kiểm tra kết nối và cấu hình.",
          );
          schedule(Math.min(120000, 5000 * 2 ** retry++));
        }
        return false;
      })
      .finally(() => {
        if (pending === job) pending = null;
      });
    pending = job;
    return job;
  }
  function hasGuest() {
    const g = loadProgress(guest);
    return (
      g.seen.length ||
      g.wrong.length ||
      Object.keys(g.days).length ||
      g.scores.some(Boolean)
    );
  }
  function switchTo(next) {
    ready = true;
    if ((user?.id || null) === (next?.id || null)) {
      if (next) schedule(0);
      return;
    }
    clearTimeout(timer);
    pending = null;
    user = next;
    version++;
    status = "";
    if (dialog.open) dialog.close();
    apply(loadProgress(key()));
    render(0);
    if (user) {
      if (hasGuest()) open();
      schedule(0);
    }
  }
  function open() {
    const importOption = user && hasGuest();
    modal(
      "Tài khoản",
      `<div class="profile">
 <h2 id="identity"></h2>
 <p id="sync-status" role="status"></p>
 ${
   !ready
     ? "<p>Đang kiểm tra phiên đăng nhập…</p>"
     : user
       ? `
 ${importOption ? '<section><b>Tiến độ học thử trên máy này</b><p>Chỉ nhập nếu đây là dữ liệu của bạn. Sau khi gộp, bản học thử sẽ chuyển vào tài khoản này.</p><button id="import">Nhập tiến độ học thử</button></section>' : ""}
 <button id="sync" class="primary">Đồng bộ ngay</button>
 <button id="logout">Đăng xuất trên thiết bị này</button>`
       : configured
         ? `<p>Đăng nhập cùng một tài khoản trên máy tính và iPhone để đồng bộ từ đã học, lỗi sai, lượt học và điểm game.</p>
 <button class="primary" id="login">Đăng nhập bằng Google</button>`
         : "<p>Máy này đang lưu tiến độ học thử. Chủ ứng dụng cần cấu hình Supabase và Google để bật đồng bộ.</p>"
 }
 <button onclick="dialog.close()">${user ? "Quay lại học" : "Tiếp tục học thử"}</button></div>`,
    );
    $("#identity").textContent = user?.email || "Học thử trên thiết bị";
    notify(status);
    if ($("#login"))
      $("#login").onclick = async () => {
        const btn = $("#login");
        btn.disabled = true;
        try {
          const { error } = await client.auth.signInWithOAuth({
            provider: "google",
            options: {
              redirectTo: new URL("./", location.href).href,
              queryParams: { prompt: "select_account" },
            },
          });
          if (error) throw error;
        } catch {
          notify(
            "Không mở được Google. Kiểm tra kết nối và cấu hình đăng nhập.",
          );
          btn.disabled = false;
        }
      };
    if ($("#sync")) $("#sync").onclick = sync;
    if ($("#import"))
      $("#import").onclick = () => {
        const g = loadProgress(guest);
        // Import as a separate activity source, including repeat guest sessions.
        const source = crypto.randomUUID();
        for (const day of Object.keys(g.days))
          g.counts[day] = { [source]: g.days[day] };
        apply({
          ...Progress.merge(state, g),
          time: state.time,
          push: state.push,
        });
        changed();
        localStorage.removeItem(guest);
        open();
        sync();
      };
    if ($("#logout"))
      $("#logout").onclick = async () => {
        const btn = $("#logout"),
          current = user;
        btn.disabled = true;
        try {
          if (
            !(await sync()) &&
            !confirm(
              "Vẫn có dữ liệu chưa đồng bộ. Bản lưu trên máy sẽ được dùng lại khi bạn đăng nhập cùng tài khoản. Tiếp tục đăng xuất?",
            )
          )
            return;
          if (current !== user) return;
          const { error } = await client.auth.signOut({ scope: "local" });
          if (error) throw error;
          switchTo(null);
        } catch {
          notify("Không đăng xuất được. Hãy thử lại khi có mạng.");
        } finally {
          btn.disabled = false;
        }
      };
  }
  function init() {
    if (!configured) return;
    const url = new URL(location.href);
    const returning =
      url.searchParams.has("code") ||
      url.searchParams.has("error") ||
      url.hash.includes("error=");
    client = window.supabase.createClient(
      window.SUPABASE_URL,
      window.SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          flowType: "pkce",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    );
    client.auth.onAuthStateChange((event, session) => {
      if (!["INITIAL_SESSION", "SIGNED_IN", "SIGNED_OUT"].includes(event))
        return;
      setTimeout(() => {
        switchTo(session?.user || null);
        if (event === "INITIAL_SESSION" && returning) {
          history.replaceState(null, "", new URL("./", location.href));
          if (!session) {
            notify(
              "Đăng nhập chưa hoàn tất. Hãy thử lại trong cùng trình duyệt.",
            );
            open();
          }
        }
        if ($("#sync-status")) open();
      }, 0);
    });
    window.addEventListener("online", sync);
    window.addEventListener("pageshow", () => schedule(150));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) sync();
      else schedule(150);
    });
  }
  return { button, changed, open, init };
})();
