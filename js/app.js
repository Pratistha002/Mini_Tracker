(() => {
  const D = window.MiniTrackerDefaults;
  const STORAGE_KEY = "mini-tracker-v1";
  const STREAK_THRESHOLD = 75;
  const RESTORE_DAYS = 2;
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const titles = {
    dashboard: "Dashboard",
    today: "Today",
    month: "Month sheet",
    timetable: "Timetable",
    rotation: "Subject rotation",
    log: "Learning log",
    months: "Months"
  };

  let state;
  state = loadState();
  let view = "dashboard";
  let monthKey = firstMonthKey();
  let monthFilter = "all";
  let monthQuery = "";
  let timetableTab = "weekday";
  let modalHandler = null;

  const $ = (id) => document.getElementById(id);

  function pad(n) { return String(n).padStart(2, "0"); }
  function toISO(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function todayISO() { return toISO(new Date()); }
  function addDays(iso, days) {
    const d = parseISO(iso);
    d.setDate(d.getDate() + days);
    return toISO(d);
  }
  function monthId(year, month) { return `${year}-${pad(month)}`; }
  function daysInMonth(year, month) { return new Date(year, month, 0).getDate(); }
  function weekdayName(iso) { return WEEKDAYS[parseISO(iso).getDay()]; }
  function formatLong(iso) {
    return parseISO(iso).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  function formatShort(iso) {
    return parseISO(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }
  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function pct(part, total) { return total ? Math.round((part / total) * 1000) / 10 : 0; }
  function clampDate(iso, min, max) {
    if (iso < min) return min;
    if (iso > max) return max;
    return iso;
  }

  function calendarDayNumber(iso) {
    const start = parseISO(D.REVISION_EPOCH);
    const current = parseISO(iso);
    return Math.round((current - start) / 86400000) + 1;
  }
  function isThirdDay(iso) {
    const n = calendarDayNumber(iso);
    return n > 0 && n % 3 === 0;
  }

  function templateFor(iso) {
    const day = parseISO(iso).getDay();
    if (day === 0) return "sunday";
    if (day === 6) return "saturday";
    return "weekday";
  }

  function applyRotation(task, iso) {
    if (!task.rotation) return { ...task };
    const info = state.rotation[weekdayName(iso)];
    if (!info) return { ...task };
    const prefix = task.rotation === "test" ? "Test / Practice" : "Focused Study";
    return {
      ...task,
      activity: `${prefix}: ${info.subject}`,
      category: info.category
    };
  }

  function buildTasks(iso) {
    const kind = templateFor(iso);
    const source = clone(state.timetables[kind] || []);
    const tasks = [];
    source.forEach((task) => {
      if (task.revision === "night" && isThirdDay(iso)) {
        D.thirdDayRevision.forEach((rev) => tasks.push({ ...clone(rev), id: uid(), status: "", notes: "" }));
      } else {
        const next = applyRotation(task, iso);
        tasks.push({
          id: uid(),
          time: next.time,
          activity: next.activity,
          category: next.category || "routine",
          revision: next.revision || "",
          highlight: Boolean(next.highlight || (next.revision === "night" && isThirdDay(iso))),
          status: "",
          notes: ""
        });
      }
    });
    return tasks;
  }

  function eachDate(start, end, fn) {
    let cursor = start;
    while (cursor <= end) {
      fn(cursor);
      cursor = addDays(cursor, 1);
    }
  }

  function generateMonth({ year, month, startDate, endDate }, preserve = true) {
    const key = monthId(year, month);
    const monthStart = `${year}-${pad(month)}-01`;
    const monthEnd = `${year}-${pad(month)}-${pad(daysInMonth(year, month))}`;
    const start = clampDate(startDate || monthStart, monthStart, monthEnd);
    const end = clampDate(endDate || monthEnd, start, monthEnd);
    const previous = preserve ? state.months[key] : null;
    const days = {};
    eachDate(start, end, (iso) => {
      const fresh = buildTasks(iso);
      if (previous && previous.days[iso]) {
        const oldTasks = previous.days[iso].tasks;
        fresh.forEach((task, index) => {
          const match = oldTasks.find((old) => old.time === task.time && old.activity === task.activity) || oldTasks[index];
          if (match) {
            task.status = match.status || "";
            task.notes = match.notes || "";
          }
        });
      }
      days[iso] = {
        date: iso,
        weekday: weekdayName(iso),
        kind: templateFor(iso),
        thirdDay: isThirdDay(iso),
        tasks: fresh
      };
    });
    state.months[key] = { key, year, month, startDate: start, endDate: end, days };
    return key;
  }

  function createInitialState() {
    const initial = {
      timetables: {
        weekday: clone(D.weekday),
        saturday: clone(D.saturday),
        sunday: clone(D.sunday)
      },
      rotation: clone(D.rotation),
      months: {},
      logs: [],
      restoredDates: [],
      createdAt: new Date().toISOString()
    };
    state = initial;
    D.seedMonths.forEach((item) => generateMonth(item, false));
    return state;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed.timetables || !parsed.months) return createInitialState();
      parsed.logs = parsed.logs || [];
      parsed.restoredDates = parsed.restoredDates || [];
      parsed.rotation = parsed.rotation || clone(D.rotation);
      return parsed;
    } catch (err) {
      return createInitialState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function firstMonthKey() {
    const keys = Object.keys((state && state.months) || {}).sort();
    return keys[0] || "2026-12";
  }

  function allDays() {
    return Object.values(state.months)
      .flatMap((month) => Object.values(month.days))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  function findDay(iso) {
    for (const month of Object.values(state.months)) {
      if (month.days[iso]) return month.days[iso];
    }
    return null;
  }

  function dayStats(day) {
    const total = day.tasks.length;
    const done = day.tasks.filter((t) => t.status === "done").length;
    const skipped = day.tasks.filter((t) => t.status === "skip").length;
    const pending = total - done - skipped;
    const completion = pct(done, total);
    return { total, done, skipped, pending, completion, qualifies: completion > STREAK_THRESHOLD };
  }

  function monthStats(key) {
    const month = state.months[key];
    if (!month) return { total: 0, done: 0, skipped: 0, pending: 0, completion: 0, days: 0, consistent: 0 };
    const days = Object.values(month.days);
    const totals = days.reduce((acc, day) => {
      const s = dayStats(day);
      acc.total += s.total;
      acc.done += s.done;
      acc.skipped += s.skipped;
      acc.pending += s.pending;
      if (s.qualifies) acc.consistent += 1;
      return acc;
    }, { total: 0, done: 0, skipped: 0, pending: 0, consistent: 0 });
    return { ...totals, days: days.length, completion: pct(totals.done, totals.total), consistency: pct(totals.consistent, days.length) };
  }

  function overallStats() {
    const keys = Object.keys(state.months);
    const totals = keys.reduce((acc, key) => {
      const s = monthStats(key);
      acc.total += s.total;
      acc.done += s.done;
      acc.skipped += s.skipped;
      acc.pending += s.pending;
      acc.consistent += s.consistent;
      acc.days += s.days;
      return acc;
    }, { total: 0, done: 0, skipped: 0, pending: 0, consistent: 0, days: 0 });
    return { ...totals, completion: pct(totals.done, totals.total), consistency: pct(totals.consistent, totals.days) };
  }

  function subjectStats() {
    const map = {};
    ["maths", "english", "it", "java", "revision", "study"].forEach((id) => {
      map[id] = { id, label: (D.categories.find((c) => c.id === id) || {}).label || id, total: 0, done: 0 };
    });
    allDays().forEach((day) => {
      day.tasks.forEach((task) => {
        const id = map[task.category] ? task.category : null;
        if (!id) return;
        map[id].total += 1;
        if (task.status === "done") map[id].done += 1;
      });
    });
    return Object.values(map).map((row) => ({ ...row, completion: pct(row.done, row.total) }));
  }

  function trackedDates() {
    return allDays().map((d) => d.date);
  }

  function dayQualifies(iso) {
    if (state.restoredDates.includes(iso)) return true;
    const day = findDay(iso);
    if (!day) return false;
    return dayStats(day).qualifies;
  }

  function streakInfo() {
    const dates = trackedDates();
    if (!dates.length) {
      return { current: 0, best: 0, restore: null };
    }
    const today = todayISO();
    const todayDay = findDay(today);
    const todayOpen = Boolean(todayDay && !dayQualifies(today));

    let best = 0;
    let run = 0;
    dates.forEach((iso) => {
      if (iso > today) return;
      if (iso === today && todayOpen) return;
      if (dayQualifies(iso)) {
        run += 1;
        best = Math.max(best, run);
      } else {
        run = 0;
      }
    });

    let current = 0;
    let cursor = todayOpen ? addDays(today, -1) : today;
    if (!findDay(cursor) && cursor === today) cursor = addDays(today, -1);
    while (findDay(cursor) && dayQualifies(cursor)) {
      current += 1;
      cursor = addDays(cursor, -1);
    }

    const restore = restoreOffer(today);
    return { current, best: Math.max(best, current), restore };
  }

  function restoreOffer(today) {
    const dates = trackedDates().filter((d) => d < today);
    for (let i = dates.length - 1; i >= 0; i -= 1) {
      const iso = dates[i];
      if (dayQualifies(iso)) continue;
      const windowEnd = addDays(iso, RESTORE_DAYS);
      if (today <= windowEnd) {
        return {
          date: iso,
          until: windowEnd,
          daysLeft: Math.round((parseISO(windowEnd) - parseISO(today)) / 86400000)
        };
      }
      break;
    }
    return null;
  }

  function restoreStreak() {
    const offer = streakInfo().restore;
    if (!offer) return toast("No streak restore is available.");
    if (!state.restoredDates.includes(offer.date)) state.restoredDates.push(offer.date);
    saveState();
    render();
    toast(`Streak restored for ${formatShort(offer.date)}.`);
  }

  function setTaskStatus(iso, taskId, status) {
    const day = findDay(iso);
    if (!day) return;
    const task = day.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.status = task.status === status ? "" : status;
    saveState();
    render();
  }

  function setTaskNotes(iso, taskId, notes) {
    const day = findDay(iso);
    if (!day) return;
    const task = day.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.notes = notes;
    saveState();
  }

  function toast(message) {
    const el = $("toast");
    el.hidden = false;
    el.textContent = message;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function confirmModal(title, body, onOk) {
    $("modalTitle").textContent = title;
    $("modalBody").textContent = body;
    $("modal").hidden = false;
    modalHandler = onOk;
  }

  function tickButtons(iso, task) {
    return `
      <div class="tick">
        <button data-status="done" data-date="${iso}" data-id="${task.id}" class="${task.status === "done" ? "on-done" : ""}" title="Completed">✓</button>
        <button data-status="skip" data-date="${iso}" data-id="${task.id}" class="${task.status === "skip" ? "on-skip" : ""}" title="Skipped">–</button>
      </div>
    `;
  }

  function rowClass(task) {
    return [task.status === "done" ? "done" : "", task.status === "skip" ? "skip" : "", task.highlight ? "third" : ""].filter(Boolean).join(" ");
  }

  function kindBadge(day) {
    const label = day.kind === "sunday" ? "Sunday rest" : day.kind === "saturday" ? "Saturday" : "Weekday";
    const cls = day.kind === "sunday" ? "sun" : day.kind === "saturday" ? "sat" : "";
    return `<span class="badge ${cls}">${label}</span>${day.thirdDay ? '<span class="badge rev">Full revision day</span>' : ""}`;
  }

  function renderDashboard() {
    const overall = overallStats();
    const streak = streakInfo();
    const subjects = subjectStats();
    const months = Object.values(state.months).sort((a, b) => a.key.localeCompare(b.key));
    const today = todayISO();
    const todayDay = findDay(today);
    const todayStat = todayDay ? dayStats(todayDay) : null;
    const recent = allDays().filter((d) => d.date <= today).slice(-14);

    const restoreBanner = streak.restore ? `
      <div class="banner">
        <div>
          <strong>Streak restore available</strong>
          <div class="muted">${formatLong(streak.restore.date)} finished at 75% or below. Restore within 2 days, until ${formatShort(streak.restore.until)}.</div>
        </div>
        <button class="primary" id="restoreBtn">Restore streak</button>
      </div>` : (streak.current ? `<div class="banner ok"><strong>${streak.current}-day streak</strong><span>Keep each day above 75% to protect it.</span></div>` : "");

    $("app").innerHTML = `
      ${restoreBanner}
      <section class="hero">
        <article class="card hero-card">
          <div class="label">Current streak</div>
          <div class="value">${streak.current} day${streak.current === 1 ? "" : "s"}</div>
          <p class="hint">A day counts when more than 75% of tasks are ticked ✓. Best streak: ${streak.best}.</p>
          <div class="progress" style="margin-top:16px;background:rgba(255,255,255,0.18)"><span style="width:${todayStat ? todayStat.completion : 0}%;background:white"></span></div>
          <p class="hint">${todayDay ? `Today is ${todayStat.completion}% complete · ${todayStat.done}/${todayStat.total} tasks` : "Today is outside the generated tracker range."}</p>
        </article>
        <article class="card">
          <div class="ring-wrap">
            <div class="ring" style="--p:${overall.completion}"><b>${overall.completion}%</b></div>
            <div>
              <h3>Overall completion</h3>
              <p class="muted">${overall.done} done · ${overall.skipped} skipped · ${overall.pending} pending</p>
              <p class="muted">Daily consistency: ${overall.consistency}% of days above 75%</p>
            </div>
          </div>
        </article>
      </section>
      <section class="grid stats">
        ${months.map((m) => {
          const s = monthStats(m.key);
          return `<article class="card stat"><div class="label">${MONTH_NAMES[m.month - 1]} ${m.year}</div><div class="value">${s.completion}%</div><div class="hint">${s.done}/${s.total} tasks · ${formatShort(m.startDate)} to ${formatShort(m.endDate)}</div></article>`;
        }).join("")}
        <article class="card stat"><div class="label">Total tasks</div><div class="value">${overall.total}</div><div class="hint">${overall.days} tracked days</div></article>
        <article class="card stat"><div class="label">Completed</div><div class="value">${overall.done}</div><div class="hint">${overall.pending} still open</div></article>
      </section>
      <section class="grid two" style="margin-top:16px">
        <article class="card">
          <h3>Daily consistency</h3>
          <div class="chart">
            ${recent.map((day) => {
              const s = dayStats(day);
              const h = Math.max(6, s.completion);
              const cls = s.qualifies ? "good" : s.completion ? "low" : "";
              return `<div class="col"><div class="stick ${cls}" style="height:${h}%" title="${day.date}: ${s.completion}%"></div><small>${parseISO(day.date).getDate()}</small></div>`;
            }).join("") || '<div class="empty">Tick a few days to see the chart.</div>'}
          </div>
        </article>
        <article class="card">
          <h3>Subject-wise study progress</h3>
          <div class="bars">
            ${subjects.map((s) => `
              <div class="bar-row">
                <span>${s.label}</span>
                <div class="progress"><span style="width:${s.completion}%"></span></div>
                <b>${s.completion}%</b>
              </div>`).join("")}
          </div>
        </article>
      </section>
      <section class="card" style="margin-top:16px">
        <h3>Revision rule</h3>
        <p>Every morning at 7:45–7:50 AM is a 5-minute revision of yesterday. Every third calendar day from 1 Dec 2026, the 11:00–11:25 PM block becomes a full revision of Maths, Reasoning, English, IT Subjects, and Java + DSA. Those rows stay highlighted in yellow, and the cycle continues into January.</p>
      </section>
    `;
    const restoreBtn = $("restoreBtn");
    if (restoreBtn) restoreBtn.onclick = restoreStreak;
  }

  function renderToday() {
    const today = todayISO();
    const day = findDay(today);
    if (!day) {
      $("app").innerHTML = `<div class="card empty">Today (${formatLong(today)}) is outside your generated months. Open Months to create a tracker from a start date.</div>`;
      return;
    }
    const s = dayStats(day);
    $("app").innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <div class="day-head">
          <div>
            <h3>${formatLong(today)}</h3>
            <div class="legend">${kindBadge(day)}</div>
          </div>
          <div><b>${s.completion}%</b><div class="muted">${s.done}/${s.total} done</div></div>
        </div>
        <div class="progress"><span style="width:${s.completion}%"></span></div>
      </div>
      <div class="task-list">
        ${day.tasks.map((task) => `
          <article class="task ${rowClass(task)}">
            <div class="time">${task.time}</div>
            <div>
              <strong>${task.activity}</strong>
              <textarea data-notes="${task.id}" data-date="${today}" placeholder="Notes: what you studied or why you skipped">${task.notes || ""}</textarea>
            </div>
            ${tickButtons(today, task)}
          </article>`).join("")}
      </div>
    `;
  }

  function renderMonth() {
    const month = state.months[monthKey] || Object.values(state.months)[0];
    if (!month) {
      $("app").innerHTML = `<div class="card empty">No month generated yet.</div>`;
      return;
    }
    monthKey = month.key;
    const s = monthStats(month.key);
    const days = Object.values(month.days).sort((a, b) => a.date.localeCompare(b.date));
    $("app").innerHTML = `
      <div class="month-switch">
        ${Object.values(state.months).sort((a, b) => a.key.localeCompare(b.key)).map((m) => `
          <button class="chip ${m.key === month.key ? "active" : ""}" data-month="${m.key}">${MONTH_NAMES[m.month - 1]} ${m.year}</button>
        `).join("")}
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="day-head">
          <div>
            <h3>${MONTH_NAMES[month.month - 1]} ${month.year}</h3>
            <p class="muted">${formatLong(month.startDate)} → ${formatLong(month.endDate)} · ${s.completion}% complete</p>
          </div>
          <div class="legend">
            <span><i style="background:#16a34a"></i>Completed</span>
            <span><i style="background:#e11d48"></i>Skipped</span>
            <span><i style="background:#facc15"></i>Third-day revision</span>
          </div>
        </div>
        <div class="progress"><span style="width:${s.completion}%"></span></div>
      </div>
      <div class="filters">
        <input id="monthSearch" placeholder="Search activity or notes" value="${monthQuery}" />
        <select id="monthFilter">
          <option value="all">All tasks</option>
          <option value="pending">Pending</option>
          <option value="done">Completed</option>
          <option value="skip">Skipped</option>
          <option value="study">Study only</option>
        </select>
      </div>
      ${days.map((day) => {
        const ds = dayStats(day);
        const tasks = day.tasks.filter((task) => {
          const q = monthQuery.trim().toLowerCase();
          const matchesQuery = !q || task.activity.toLowerCase().includes(q) || (task.notes || "").toLowerCase().includes(q) || task.time.toLowerCase().includes(q);
          const matchesFilter =
            monthFilter === "all" ||
            (monthFilter === "pending" && !task.status) ||
            (monthFilter === "done" && task.status === "done") ||
            (monthFilter === "skip" && task.status === "skip") ||
            (monthFilter === "study" && ["maths", "english", "it", "java", "revision", "study", "rotation"].includes(task.category));
          return matchesQuery && matchesFilter;
        });
        if (!tasks.length) return "";
        return `
          <section class="day-block" id="day-${day.date}">
            <div class="day-head">
              <h3>${formatLong(day.date)}</h3>
              <div>${kindBadge(day)} <span class="muted">${ds.completion}%</span></div>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Time</th><th>Activity</th><th>Tick</th><th>Notes</th></tr></thead>
                <tbody>
                  ${tasks.map((task) => `
                    <tr class="${rowClass(task)}">
                      <td>${task.time}</td>
                      <td>${task.activity}</td>
                      <td>${tickButtons(day.date, task)}</td>
                      <td><input class="notes" data-notes="${task.id}" data-date="${day.date}" value="${escapeAttr(task.notes || "")}" placeholder="Add a note" /></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </section>`;
      }).join("")}
    `;
    $("monthSearch").oninput = (e) => { monthQuery = e.target.value; renderMonth(); $("monthSearch").focus(); $("monthSearch").setSelectionRange(monthQuery.length, monthQuery.length); };
    $("monthFilter").value = monthFilter;
    $("monthFilter").onchange = (e) => { monthFilter = e.target.value; renderMonth(); };
  }

  function escapeAttr(value) {
    return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function renderTimetable() {
    const rows = state.timetables[timetableTab];
    $("app").innerHTML = `
      <div class="card">
        <div class="month-switch">
          <button class="chip ${timetableTab === "weekday" ? "active" : ""}" data-tab="weekday">Monday–Friday</button>
          <button class="chip ${timetableTab === "saturday" ? "active" : ""}" data-tab="saturday">Saturday</button>
          <button class="chip ${timetableTab === "sunday" ? "active" : ""}" data-tab="sunday">Sunday</button>
        </div>
        <p class="muted">Edit the template, then apply it to today and future dates. Past ticks stay as they are. Sunday stays a rest day unless you add gym yourself.</p>
        <div class="table-wrap">
          <table class="edit-table">
            <thead><tr><th>Time</th><th>Activity</th><th>Category</th><th></th></tr></thead>
            <tbody>
              ${rows.map((row, index) => `
                <tr>
                  <td><input data-edit="time" data-index="${index}" value="${escapeAttr(row.time)}" /></td>
                  <td><input data-edit="activity" data-index="${index}" value="${escapeAttr(row.activity)}" /></td>
                  <td>
                    <select data-edit="category" data-index="${index}">
                      ${D.categories.map((c) => `<option value="${c.id}" ${row.category === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
                    </select>
                  </td>
                  <td><button class="danger" data-remove="${index}">Remove</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div class="toolbar" style="margin-top:14px">
          <button class="ghost" id="addTaskBtn">Add task</button>
          <button class="primary" id="saveTimetableBtn">Save timetable</button>
          <button class="ghost" id="applyTimetableBtn">Apply to today + future days</button>
          <button class="danger" id="resetTimetableBtn">Reset this day type</button>
        </div>
      </div>
    `;
  }

  function collectTimetableEdits() {
    const rows = state.timetables[timetableTab];
    document.querySelectorAll("[data-edit]").forEach((el) => {
      const index = Number(el.dataset.index);
      rows[index][el.dataset.edit] = el.value;
    });
  }

  function applyTimetableForward() {
    const today = todayISO();
    Object.values(state.months).forEach((month) => {
      Object.keys(month.days).forEach((iso) => {
        if (iso < today) return;
        const old = month.days[iso];
        const fresh = buildTasks(iso);
        fresh.forEach((task) => {
          const match = old.tasks.find((t) => t.time === task.time && t.activity === task.activity);
          if (match) {
            task.status = match.status;
            task.notes = match.notes;
          }
        });
        month.days[iso] = { ...old, weekday: weekdayName(iso), kind: templateFor(iso), thirdDay: isThirdDay(iso), tasks: fresh };
      });
    });
  }

  function renderRotation() {
    $("app").innerHTML = `
      <div class="card">
        <h3>Weekday 2:30–3:40 PM study and 5:00–6:00 PM test</h3>
        <p class="muted">These two blocks follow the same subject each weekday.</p>
        <div class="table-wrap">
          <table class="edit-table">
            <thead><tr><th>Day</th><th>Subject</th><th>Category</th></tr></thead>
            <tbody>
              ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => `
                <tr>
                  <td>${day}</td>
                  <td><input data-rot-subject="${day}" value="${escapeAttr(state.rotation[day].subject)}" /></td>
                  <td>
                    <select data-rot-cat="${day}">
                      ${D.categories.map((c) => `<option value="${c.id}" ${state.rotation[day].category === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
                    </select>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div class="toolbar" style="margin-top:14px">
          <button class="primary" id="saveRotationBtn">Save rotation</button>
        </div>
      </div>
    `;
  }

  function renderLog() {
    $("app").innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <h3>Add a learning note</h3>
        <form class="form-grid log-form" id="logForm">
          <label>Date<input type="date" name="date" value="${todayISO()}" required /></label>
          <label>Subject
            <select name="subject">
              <option>Maths</option><option>Reasoning</option><option>English</option>
              <option>IT Subjects</option><option>Java + DSA</option><option>Revision</option>
            </select>
          </label>
          <label>Type
            <select name="type"><option>Learned</option><option>Mistake</option><option>Revision</option></select>
          </label>
          <label>Topic<input name="topic" placeholder="e.g. Binary trees" required /></label>
          <label style="grid-column:1/-1">Notes<textarea name="notes" rows="3" placeholder="What you learned, the mistake, or how revision went"></textarea></label>
          <div><button class="primary" type="submit">Save log</button></div>
        </form>
      </div>
      <div class="card">
        <h3>Learning & revision log</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Subject</th><th>Type</th><th>Topic</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              ${state.logs.length ? state.logs.map((log) => `
                <tr>
                  <td>${log.date}</td><td>${log.subject}</td><td>${log.type}</td><td>${escapeAttr(log.topic)}</td><td>${escapeAttr(log.notes || "")}</td>
                  <td><button class="danger" data-del-log="${log.id}">Delete</button></td>
                </tr>`).join("") : `<tr><td colspan="6" class="empty">No notes yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
    $("logForm").onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      state.logs.unshift({
        id: uid(),
        date: data.get("date"),
        subject: data.get("subject"),
        type: data.get("type"),
        topic: data.get("topic"),
        notes: data.get("notes")
      });
      saveState();
      render();
      toast("Learning note saved.");
    };
  }

  function renderMonths() {
    $("app").innerHTML = `
      <div class="card" style="margin-bottom:16px">
        <h3>Create a month tracker</h3>
        <p class="muted">Choose a month and the date the timetable should start. Mini Tracker builds every day from that date using your weekday, Saturday, and Sunday templates.</p>
        <form class="form-grid" id="monthForm">
          <label>Year<input type="number" name="year" min="2024" max="2100" value="2027" required /></label>
          <label>Month
            <select name="month">${MONTH_NAMES.map((name, i) => `<option value="${i + 1}" ${i === 1 ? "selected" : ""}>${name}</option>`).join("")}</select>
          </label>
          <label>Start date<input type="date" name="startDate" value="2027-02-01" required /></label>
          <label>End date<input type="date" name="endDate" value="2027-02-28" required /></label>
          <div><button class="primary" type="submit">Generate month</button></div>
        </form>
      </div>
      <div class="card">
        <h3>Generated months</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Month</th><th>Range</th><th>Days</th><th>Completion</th><th></th></tr></thead>
            <tbody>
              ${Object.values(state.months).sort((a, b) => a.key.localeCompare(b.key)).map((m) => {
                const s = monthStats(m.key);
                return `<tr>
                  <td>${MONTH_NAMES[m.month - 1]} ${m.year}</td>
                  <td>${m.startDate} → ${m.endDate}</td>
                  <td>${s.days}</td>
                  <td>${s.completion}%</td>
                  <td>
                    <button class="ghost" data-open-month="${m.key}">Open</button>
                    <button class="danger" data-del-month="${m.key}">Delete</button>
                  </td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
        <div class="toolbar" style="margin-top:14px">
          <label class="ghost" style="display:inline-flex;align-items:center;gap:8px">Import backup<input type="file" id="importFile" accept="application/json" hidden /></label>
          <button class="danger" id="resetAllBtn">Reset tracker</button>
        </div>
      </div>
    `;
    $("monthForm").onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const year = Number(data.get("year"));
      const month = Number(data.get("month"));
      const startDate = data.get("startDate");
      const endDate = data.get("endDate");
      const key = generateMonth({ year, month, startDate, endDate }, true);
      monthKey = key;
      saveState();
      view = "month";
      render();
      toast(`${MONTH_NAMES[month - 1]} tracker created.`);
    };
    $("importFile").onchange = importBackup;
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    downloadBlob(blob, "Mini_Tracker_Backup.json");
  }

  function importBackup(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.months || !parsed.timetables) throw new Error("Invalid backup");
        state = parsed;
        saveState();
        monthKey = firstMonthKey();
        render();
        toast("Backup imported.");
      } catch (err) {
        toast("Could not import that file.");
      }
    };
    reader.readAsText(file);
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    if (!window.XLSX) {
      toast("Excel export library is still loading. Try again in a moment.");
      return;
    }
    const wb = XLSX.utils.book_new();
    const overall = overallStats();
    const dash = [
      ["Mini Tracker Dashboard"],
      ["Overall completion %", overall.completion],
      ["Total tasks", overall.total],
      ["Completed", overall.done],
      ["Skipped", overall.skipped],
      ["Pending", overall.pending],
      ["Daily consistency %", overall.consistency],
      ["Current streak", streakInfo().current],
      [],
      ["Month", "Completion %", "Done", "Total", "Start", "End"]
    ];
    Object.values(state.months).sort((a, b) => a.key.localeCompare(b.key)).forEach((m) => {
      const s = monthStats(m.key);
      dash.push([`${MONTH_NAMES[m.month - 1]} ${m.year}`, s.completion, s.done, s.total, m.startDate, m.endDate]);
    });
    dash.push([], ["Subject", "Completion %", "Done", "Total"]);
    subjectStats().forEach((s) => dash.push([s.label, s.completion, s.done, s.total]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dash), "Dashboard");

    Object.values(state.months).sort((a, b) => a.key.localeCompare(b.key)).forEach((m) => {
      const rows = [["Date", "Day", "Time", "Activity", "Status", "Notes", "Third-day revision"]];
      Object.values(m.days).sort((a, b) => a.date.localeCompare(b.date)).forEach((day) => {
        day.tasks.forEach((task) => {
          rows.push([
            day.date,
            day.weekday,
            task.time,
            task.activity,
            task.status === "done" ? "✓" : task.status === "skip" ? "–" : "",
            task.notes || "",
            day.thirdDay ? "Yes" : "No"
          ]);
        });
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), `${MONTH_NAMES[m.month - 1]} ${m.year}`.slice(0, 31));
    });

    const rot = [["Day", "Subject", "Category"]];
    Object.entries(state.rotation).forEach(([day, info]) => rot.push([day, info.subject, info.category]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rot), "Subject Rotation");

    const logs = [["Date", "Subject", "Type", "Topic", "Notes"]];
    state.logs.forEach((log) => logs.push([log.date, log.subject, log.type, log.topic, log.notes]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(logs), "Learning Log");
    XLSX.writeFile(wb, "Dec_2026_Jan_2027_Daily_Study_Tracker.xlsx");
    toast("Excel workbook downloaded.");
  }

  function bindAppEvents() {
    $("app").onclick = (e) => {
      const tick = e.target.closest("[data-status]");
      if (tick) {
        setTaskStatus(tick.dataset.date, tick.dataset.id, tick.dataset.status);
        return;
      }
      const monthBtn = e.target.closest("[data-month]");
      if (monthBtn) { monthKey = monthBtn.dataset.month; render(); return; }
      const tabBtn = e.target.closest("[data-tab]");
      if (tabBtn) { collectTimetableEdits(); timetableTab = tabBtn.dataset.tab; render(); return; }
      const removeBtn = e.target.closest("[data-remove]");
      if (removeBtn) {
        collectTimetableEdits();
        state.timetables[timetableTab].splice(Number(removeBtn.dataset.remove), 1);
        saveState();
        render();
        return;
      }
      const openMonth = e.target.closest("[data-open-month]");
      if (openMonth) { monthKey = openMonth.dataset.openMonth; view = "month"; render(); return; }
      const delMonth = e.target.closest("[data-del-month]");
      if (delMonth) {
        confirmModal("Delete month?", "This removes the generated sheet and its ticks.", () => {
          delete state.months[delMonth.dataset.delMonth];
          monthKey = firstMonthKey();
          saveState();
          render();
        });
        return;
      }
      const delLog = e.target.closest("[data-del-log]");
      if (delLog) {
        state.logs = state.logs.filter((log) => log.id !== delLog.dataset.delLog);
        saveState();
        render();
      }
    };

    $("app").onchange = (e) => {
      if (e.target.matches("[data-notes]")) {
        setTaskNotes(e.target.dataset.date, e.target.dataset.notes, e.target.value);
      }
    };
    $("app").oninput = (e) => {
      if (e.target.matches("textarea[data-notes]")) {
        setTaskNotes(e.target.dataset.date, e.target.dataset.notes, e.target.value);
      }
    };

    const addTaskBtn = $("addTaskBtn");
    if (addTaskBtn) addTaskBtn.onclick = () => {
      collectTimetableEdits();
      state.timetables[timetableTab].push({ time: "", activity: "New task", category: "routine" });
      saveState();
      render();
    };
    const saveTimetableBtn = $("saveTimetableBtn");
    if (saveTimetableBtn) saveTimetableBtn.onclick = () => {
      collectTimetableEdits();
      saveState();
      toast("Timetable saved.");
    };
    const applyTimetableBtn = $("applyTimetableBtn");
    if (applyTimetableBtn) applyTimetableBtn.onclick = () => {
      collectTimetableEdits();
      applyTimetableForward();
      saveState();
      toast("Today and future days updated.");
    };
    const resetTimetableBtn = $("resetTimetableBtn");
    if (resetTimetableBtn) resetTimetableBtn.onclick = () => {
      confirmModal("Reset timetable?", "This restores the original Mini Tracker template for the selected day type.", () => {
        state.timetables[timetableTab] = clone(D[timetableTab]);
        saveState();
        render();
      });
    };
    const saveRotationBtn = $("saveRotationBtn");
    if (saveRotationBtn) saveRotationBtn.onclick = () => {
      document.querySelectorAll("[data-rot-subject]").forEach((el) => {
        state.rotation[el.dataset.rotSubject].subject = el.value;
      });
      document.querySelectorAll("[data-rot-cat]").forEach((el) => {
        state.rotation[el.dataset.rotCat].category = el.value;
      });
      saveState();
      toast("Subject rotation saved. Apply the timetable if you want existing future days rebuilt.");
    };
    const resetAllBtn = $("resetAllBtn");
    if (resetAllBtn) resetAllBtn.onclick = () => {
      confirmModal("Reset Mini Tracker?", "This restores the original Dec 20 – Jan 31 tracker and clears ticks.", () => {
        localStorage.removeItem(STORAGE_KEY);
        state = createInitialState();
        saveState();
        monthKey = firstMonthKey();
        render();
      });
    };
  }

  function render() {
    const scrollY = window.scrollY;
    $("pageTitle").textContent = titles[view];
    $("todayLabel").textContent = formatLong(todayISO());
    $("sidebarStreak").textContent = `Streak ${streakInfo().current}`;
    document.querySelectorAll("#nav button").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
    if (view === "dashboard") renderDashboard();
    if (view === "today") renderToday();
    if (view === "month") renderMonth();
    if (view === "timetable") renderTimetable();
    if (view === "rotation") renderRotation();
    if (view === "log") renderLog();
    if (view === "months") renderMonths();
    bindAppEvents();
    $("sidebar").classList.remove("open");
    window.scrollTo(0, scrollY);
  }

  function init() {
    saveState();
    $("nav").onclick = (e) => {
      const btn = e.target.closest("button[data-view]");
      if (!btn) return;
      view = btn.dataset.view;
      render();
    };
    $("menuBtn").onclick = () => $("sidebar").classList.toggle("open");
    $("exportJsonBtn").onclick = exportJson;
    $("exportExcelBtn").onclick = exportExcel;
    $("modalCancel").onclick = () => { $("modal").hidden = true; modalHandler = null; };
    $("modalOk").onclick = () => {
      $("modal").hidden = true;
      if (modalHandler) modalHandler();
      modalHandler = null;
    };
    render();
  }

  try {
    init();
  } catch (err) {
    const main = document.getElementById("app");
    if (main) main.innerHTML = `<div class="card empty">Mini Tracker could not start: ${err.message}</div>`;
    console.error(err);
  }
})();
