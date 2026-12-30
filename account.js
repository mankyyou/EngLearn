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
  function button() {
    return `<button class="wallet-btn" aria-label="Shop kim cương" onclick="go(4)">${shop.gem(shop.balance())}</button><button id="account-btn" aria-label="Tài khoản" onclick="account.open()">${shop.face()}</button>`;
  }
  async function purchase(i, price, balance) {
    const session = user;
    if (!session || !navigator.onLine) return false;
    if (pending) await pending;
    if (session !== user) return false;
    clearTimeout(timer);
    try {
      const data = await Progress.sync(
        store(session.id),
        Progress.merge(state),
        (merged) => {
          if (merged.owned.includes(i)) return;
          if (balance(merged) < price) throw Error("Insufficient balance");
          merged.owned.push(i);
        },
      );
      if (user !== session) return false;
      apply({
        ...Progress.merge(data, state),
        time: state.time,
        push: state.push,
      });
      persist();
      return true;
    } catch {
      schedule();
      return false;
    }
  }
  function notify(message) {
    status = message;
    const box = $("#sync-status");
    if (box) box.textContent = message;
    const indicator = $("#account-btn");
    if (indicator) indicator.title = message || "Tài khoản";
  }
  let loading = false;
  const active = () => Boolean(user && state.goal && !loading);
  function gate() {
    if (!user && typeof document !== "undefined" && document.body)
      if (typeof shop !== "undefined") shop.reset();
    if (!user) return welcome.login(!ready, configured, login, status);
    if (loading)
      return welcome.cover('<p role="status">Đang tải tiến độ học…</p>');
    welcome.setup((goal, starter) => {
      if (!user || state.goal) return;
      state.goal = goal;
      state.focus = [
        "Thời gian",
        "Ẩm thực",
        "Gia đình",
        "Mua sắm",
        "Công việc",
        "Du lịch và giao thông",
      ][starter];
      state.focusAt = Date.now();
      state.last = starter;
      state.lastAt = Date.now();
      changed();
      render(0);
      if (hasGuest()) open();
    });
  }
  async function login() {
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
      notify("Không mở được Google. Hãy kiểm tra kết nối rồi thử lại.");
      btn.disabled = false;
    }
  }
  function refresh() {
    if (loading) return;
    if (!active()) return gate();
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
    if (!user) return;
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
    if (user && user.id === next?.id) {
      schedule(0);
      return;
    }
    clearTimeout(timer);
    pending = null;
    if (typeof review !== "undefined") review.stop();
    user = next;
    version++;
    retry = 0;
    status = "";
    loading = !!user;
    if (dialog.open) dialog.close();
    dialog.innerHTML = "";
    apply(user ? loadProgress(key()) : {});
    page = 0;
    render(0);
    if (user) {
      const current = user;
      async function start() {
        if (!state.goal) await sync();
        else schedule(0);
        if (current !== user) return;
        loading = false;
        render(0);
        if (state.goal && hasGuest()) open();
      }
      start();
    }
  }
  function open() {
    if (!user) return gate();
    modal(
      "Tài khoản",
      `<div class="profile">
    <h2 id="identity"></h2><p id="sync-status" role="status"></p>
    ${hasGuest() ? '<section><b>Tiến độ cũ trên máy này</b><p>Chỉ nhập nếu đây là dữ liệu của bạn.</p><button id="import">Nhập tiến độ học thử</button></section>' : ""}
    <button id="sync" class="primary">Đồng bộ ngay</button>
    <button id="logout">Đăng xuất trên thiết bị này</button>
    <button onclick="dialog.close()">Quay lại</button></div>`,
    );
    $("#identity").textContent = user.email;
    notify(status);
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
  let authSequence = 0;
  async function checkSession(session) {
    const seq = ++authSequence;
    const candidate = session?.user;
    if (!candidate || candidate.is_anonymous) {
      switchTo(null);
      return;
    }
    if (!navigator.onLine) {
      switchTo(session.expires_at * 1000 > Date.now() ? candidate : null);
      return;
    }
    try {
      const { data, error } = await client.auth.getUser(session.access_token);
      if (seq !== authSequence) return;
      if (error || data?.user?.id !== candidate.id || data.user.is_anonymous)
        throw Error();
      switchTo(data.user);
    } catch {
      if (seq !== authSequence) return;
      switchTo(null);
      notify("Không xác nhận được tài khoản. Vui lòng đăng nhập lại.");
    }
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
      setTimeout(async () => {
        await checkSession(session);
        if (event === "INITIAL_SESSION" && returning) {
          history.replaceState(null, "", new URL("./", location.href));
          if (!session) {
            notify(
              "Đăng nhập chưa hoàn tất. Hãy thử lại trong cùng trình duyệt.",
            );
            open();
          }
        }
      }, 0);
    });
    window.addEventListener("online", sync);
    window.addEventListener("pageshow", () => schedule(150));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) sync();
      else schedule(150);
    });
  }
  return {
    button,
    purchase,
    changed,
    open,
    init,
    gate,
    active,
    signedIn: () => Boolean(user),
  };
})();
