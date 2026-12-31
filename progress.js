// Per-device daily counters merge by maximum. Answers and bookmarks use
// a timestamp so solving an old mistake also clears it on other devices.
const Progress = (() => {
  const validId = (n) => Number.isInteger(n) && n >= 0 && n < 5036;
  const stamp = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
  // New schedules replace old ones. Each session has a separate completion timestamp.
  function combinePlan(old, p) {
    if (!p || !stamp(p.at) || (old && old.at > p.at)) return old;
    const { at, start, weeks, minutes, days, base, l, r, goal } = p;
    const score = (v, max) =>
      Number.isInteger(v) && v >= 0 && v <= max && v % 5 === 0;
    if (
      !score(l, 495) ||
      !score(r, 495) ||
      !score(goal, 990) ||
      !score(base, 990) ||
      goal < 10 ||
      base > goal ||
      base === 5 ||
      ((l || r) && (!l || !r || base !== l + r)) ||
      !Number.isInteger(weeks) ||
      weeks < 1 ||
      weeks > 52 ||
      ![15, 30, 45, 60, 90, 120].includes(minutes) ||
      !Array.isArray(days) ||
      days.length < 1 ||
      days.length > 7 ||
      days.length !== new Set(days).size ||
      !days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) ||
      typeof start !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
      !Number.isFinite(Date.parse(start))
    )
      return old;
    const done = old?.at === at ? old.done : {};
    for (let i = 0; i < weeks * days.length; i++) {
      const entry = p.done?.[i];
      if (
        Array.isArray(entry) &&
        stamp(entry[0]) > (done[i]?.[0] || 0) &&
        typeof entry[1] === "boolean"
      )
        done[i] = [entry[0], entry[1]];
    }
    return {
      at,
      start,
      weeks,
      minutes,
      days: [...days],
      base,
      l,
      r,
      goal,
      done,
    };
  }
  function merge(a = {}, b = {}) {
    const out = {
      seen: [],
      plan: null,
      focus: "",
      focusAt: 0,
      fade: 45,
      fadeAt: 0,
      owned: [],
      wear: {},
      correct: [],
      read: [],
      gaps: [],
      scores: Array(9).fill(0),
      counts: {},
      answers: {},
      stars: {},
      goal: 0,
      last: 0,
      lastAt: 0,
    };
    const seen = new Set();
    for (const src of [a, b]) {
      if (!src || typeof src !== "object") continue;
      out.plan = combinePlan(out.plan, src.plan);
      for (const [key, max] of [
        ["owned", 1073],
        ["correct", 5036],
        ["read", 62],
        ["gaps", 186],
      ]) {
        if (Array.isArray(src[key]))
          out[key] = [
            ...new Set([
              ...out[key],
              ...src[key].filter(
                (n) => Number.isInteger(n) && n >= 0 && n < max,
              ),
            ]),
          ].sort((x, y) => x - y);
      }
      if (
        Number.isInteger(src.fade) &&
        src.fade >= 10 &&
        src.fade <= 100 &&
        stamp(src.fadeAt) > out.fadeAt
      ) {
        out.fade = src.fade;
        out.fadeAt = src.fadeAt;
      }
      for (const slot of [0, 2, 3, 4, 5]) {
        const entry = src.wear?.[slot];
        if (
          Array.isArray(entry) &&
          Number.isInteger(entry[1]) &&
          entry[1] >= -1 &&
          entry[1] < 1073 &&
          stamp(entry[0]) > (out.wear[slot]?.[0] || 0)
        )
          out.wear[slot] = [entry[0], entry[1]];
      }
      if (
        typeof src.focus === "string" &&
        src.focus.length <= 80 &&
        stamp(src.focusAt) > out.focusAt
      ) {
        out.focus = src.focus;
        out.focusAt = src.focusAt;
      }
      if ([6, 12, 20].includes(src.goal)) out.goal = out.goal || src.goal;
      for (const [day, ids] of Object.entries(src.stars || {})) {
        if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(day) || !Array.isArray(ids))
          continue;
        out.stars[day] = [
          ...new Set([...(out.stars[day] || []), ...ids.filter(validId)]),
        ]
          .sort((a, b) => a - b)
          .slice(0, 3);
      }
      if (Array.isArray(src.seen))
        for (const id of src.seen) if (validId(id)) seen.add(id);
      out.scores = out.scores.map((n, i) =>
        Math.max(n, stamp(src.scores?.[i])),
      );
      for (const [day, devices] of Object.entries(src.counts || {})) {
        if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(day)) continue;
        const counters = (out.counts[day] ??= {});
        for (const [id, n] of Object.entries(devices || {})) {
          if (/^[a-f0-9-]{8,64}$/.test(id))
            counters[id] = Math.max(counters[id] || 0, stamp(n));
        }
      }
      for (const [key, entry] of Object.entries(src.answers || {})) {
        if (
          !validId(Number(key)) ||
          String(Number(key)) !== key ||
          !Array.isArray(entry)
        )
          continue;
        const at = stamp(entry[0]),
          wrong = entry[1] === true;
        const old = out.answers[key];
        if (!old || at > old[0] || (at === old[0] && !wrong))
          out.answers[key] = [at, wrong];
      }
      if (
        validId(src.last) &&
        (stamp(src.lastAt) > out.lastAt ||
          (stamp(src.lastAt) === out.lastAt && src.last > out.last))
      ) {
        out.last = src.last;
        out.lastAt = stamp(src.lastAt);
      }
    }
    out.seen = [...seen].sort((x, y) => x - y);
    return out;
  }
  function hydrate(raw, device) {
    const p = merge(raw);
    if (!raw.counts)
      for (const [day, n] of Object.entries(raw.days || {}))
        p.counts[day] = { [device]: stamp(n) };
    if (!raw.answers)
      for (const id of raw.wrong || [])
        if (validId(id)) p.answers[id] = [1, true];
    p.days = Object.fromEntries(
      Object.entries(p.counts).map(([day, d]) => [
        day,
        Object.values(d).reduce((s, n) => s + n, 0),
      ]),
    );
    p.wrong = Object.keys(p.answers)
      .filter((id) => p.answers[id][1])
      .map(Number);
    p.time = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(raw.time) ? raw.time : "20:00";
    p.push = raw.push === true;
    return p;
  }
  // Optimistic concurrency: a lost race re-reads the new revision before writing.
  async function sync(store, local, mutate) {
    for (let i = 0; i < 5; i++) {
      const row = await store.read();
      const data = merge(row?.progress, local);
      if (mutate) mutate(data);
      if (row && JSON.stringify(merge(row.progress)) === JSON.stringify(data))
        return data;
      if (await store.write(row?.revision, data)) return data;
    }
    throw Error("Progress conflict");
  }
  return { merge, hydrate, sync };
})();
