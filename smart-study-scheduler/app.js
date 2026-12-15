/**
 * Smart Study Scheduler — Pure Frontend Controller (localStorage)
 */
(function () {
  "use strict";

  const STORAGE_KEY = "smart_study_scheduler_v1";

  const { DAYS, PROFILE_MODES, PRESET_CLASSES, SEED_TASKS, SEED_PEERS } = window.SCHEDULER_DATA;
  const {
    parseTimeToMinutes,
    formatMinutes,
    formatDuration,
    detectFreeGaps,
    scheduleTasksIntoGaps,
    findCommonGroupSlots
  } = window.SCHEDULER_ENGINE;

  let state = loadState();
  let ui = {
    activeTab: "planner", // "planner" | "tasks" | "group"
    taskFilter: "all"     // "all" | "pending" | "completed"
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getEl(id) {
    return document.getElementById(id);
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.classesByDay && Array.isArray(parsed.tasks)) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to presets
    }
    return {
      mode: "day_scholar",
      selectedDay: "Mon",
      classesByDay: clone(PRESET_CLASSES),
      tasks: clone(SEED_TASKS),
      selectedPeerIds: ["peer-1", "peer-2"],
      privacyFreeOnly: true,
      groupSessions: []
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function getActiveDaySchedule() {
    const modeCfg = PROFILE_MODES[state.mode] || PROFILE_MODES.day_scholar;
    const dayClasses = state.classesByDay[state.selectedDay] || [];
    const allBlocks = [...modeCfg.routineBlocks, ...dayClasses];
    const gaps = detectFreeGaps(allBlocks, modeCfg.dayStart, modeCfg.dayEnd, 15);
    const schedule = scheduleTasksIntoGaps(state.tasks, gaps, todayIso());
    return { modeCfg, dayClasses, allBlocks, gaps, schedule };
  }

  function dayFullName(dayKey) {
    const map = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };
    return map[dayKey] || dayKey;
  }

  function blockTypeBadge(type, cancelled) {
    if (cancelled) {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-700 border border-rose-200">Cancelled</span>';
    }
    if (type === "lab") {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-100 text-sky-800">Lab</span>';
    }
    if (type === "commute") {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">Commute</span>';
    }
    if (type === "routine") {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 text-slate-700">Routine</span>';
    }
    return '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">Lecture</span>';
  }

  function priorityBadge(prio) {
    if (prio === "high") return '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">HIGH</span>';
    if (prio === "medium") return '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">MED</span>';
    return '<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">LOW</span>';
  }

  // ---------- Main Render ----------
  function render() {
    const ctx = getActiveDaySchedule();
    renderHeader(ctx);
    renderPlannerTab(ctx);
    renderTasksTab(ctx);
    renderGroupTab(ctx);
  }

  function renderHeader(ctx) {
    const { modeCfg, dayClasses, gaps, schedule } = ctx;
    getEl("mode-window-pill").textContent = `${modeCfg.label}: ${formatMinutes(
      parseTimeToMinutes(modeCfg.dayStart)
    )} – ${formatMinutes(parseTimeToMinutes(modeCfg.dayEnd))}`;

    const btnDs = getEl("btn-mode-day-scholar");
    const btnHs = getEl("btn-mode-hosteller");
    if (state.mode === "day_scholar") {
      btnDs.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-violet-700 shadow-sm transition";
      btnHs.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    } else {
      btnHs.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-violet-700 shadow-sm transition";
      btnDs.className = "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    }

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === ui.activeTab;
      btn.className = active
        ? "tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-violet-700 shadow-sm transition"
        : "tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    });

    ["planner", "tasks", "group"].forEach((t) => {
      const el = getEl(`tab-${t}`);
      if (t === ui.activeTab) el.classList.remove("hidden");
      else el.classList.add("hidden");
    });

    const pendingCount = state.tasks.filter((t) => t.status === "pending").length;
    getEl("nav-tasks-badge").textContent = String(pendingCount);

    getEl("day-selector-pills").innerHTML = DAYS.map((d) => {
      const active = d === state.selectedDay;
      return `<button data-action="select-day" data-day="${d}" type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
        active
          ? "bg-violet-600 text-white border-violet-600 shadow-sm"
          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
      }">${d}</button>`;
    }).join("");

    const cancelledCount = dayClasses.filter((c) => c.cancelled).length;
    const fitCount = Object.keys(schedule.scheduledTaskMap).length;
    getEl("summary-stats-strip").innerHTML = `
      <div class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
        <span class="text-[10px] text-slate-500 block">Free Gaps</span>
        <strong class="text-slate-900">${gaps.length} (${formatDuration(schedule.totalFreeMinutes)})</strong>
      </div>
      <div class="bg-violet-50 border border-violet-200 rounded-xl px-3 py-1.5">
        <span class="text-[10px] text-violet-700 block">Study Planned</span>
        <strong class="text-violet-900">${formatDuration(schedule.utilizedMinutes)}</strong>
      </div>
      <div class="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
        <span class="text-[10px] text-emerald-700 block">Tasks Matched</span>
        <strong class="text-emerald-900">${fitCount} / ${pendingCount} pending</strong>
      </div>
      <div class="bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
        <span class="text-[10px] text-amber-700 block">Cancelled Slots</span>
        <strong class="text-amber-900">${cancelledCount} opened</strong>
      </div>
    `;
  }

  function renderPlannerTab(ctx) {
    const { allBlocks, gaps, schedule } = ctx;
    getEl("timeline-heading").textContent = `${dayFullName(state.selectedDay)} Schedule & Detected Free Gaps`;
    getEl("add-block-day-label").textContent = state.selectedDay;
    const cancelledCount = allBlocks.filter((b) => b.cancelled).length;
    getEl("cancelled-count-pill").textContent = `${gaps.length} free gaps • ${cancelledCount} cancelled`;

    // Build chronological items: occupied/cancelled blocks + free gap assignment blocks
    const items = [];
    allBlocks.forEach((b) => {
      items.push({
        kind: "block",
        startMin: parseTimeToMinutes(b.start),
        endMin: parseTimeToMinutes(b.end),
        block: b
      });
    });

    schedule.gapAssignments.forEach((slot) => {
      items.push({
        kind: "gap",
        startMin: slot.gap.startMin,
        endMin: slot.gap.endMin,
        slot
      });
    });

    items.sort((a, b) => a.startMin - b.startMin || (a.kind === "gap" ? 1 : -1));

    const timelineEl = getEl("daily-timeline-list");
    timelineEl.innerHTML = items
      .map((item) => {
        if (item.kind === "block") {
          const b = item.block;
          const timeStr = `${formatMinutes(item.startMin)} – ${formatMinutes(item.endMin)}`;
          const durStr = formatDuration(item.endMin - item.startMin);
          const canCancel = !b.locked && (b.type === "lecture" || b.type === "lab");

          return `
            <div class="rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
              b.cancelled
                ? "bg-rose-50/40 border-dashed border-rose-300 opacity-80"
                : b.locked
                ? "bg-slate-50 border-slate-200"
                : "bg-white border-slate-200"
            }">
              <div class="flex items-start gap-3">
                <div class="text-xs font-mono font-semibold text-slate-500 w-36 shrink-0 pt-0.5">${escapeHtml(
                  timeStr
                )}<span class="block text-[10px] font-sans text-slate-400">${durStr}</span></div>
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-sm font-bold ${b.cancelled ? "line-through text-slate-500" : "text-slate-900"}">${escapeHtml(
            b.title
          )}</span>
                    ${blockTypeBadge(b.type, b.cancelled)}
                    ${b.locked ? '<span class="text-[10px] text-slate-400">Routine preset</span>' : ""}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${
                  canCancel
                    ? `<button data-action="toggle-cancel-block" data-id="${escapeHtml(
                        b.id
                      )}" type="button" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                        b.cancelled
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                          : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                      }">${b.cancelled ? "Restore Class" : "Cancel Lecture"}</button>`
                    : ""
                }
                ${
                  !b.locked
                    ? `<button data-action="delete-block" data-id="${escapeHtml(
                        b.id
                      )}" type="button" class="text-xs text-slate-400 hover:text-rose-600 px-1.5">×</button>`
                    : ""
                }
              </div>
            </div>
          `;
        }

        // Free Gap Card with Matched Study Tasks
        const slot = item.slot;
        const g = slot.gap;
        const tasksHtml =
          slot.assigned.length > 0
            ? slot.assigned
                .map(
                  (t) => `
              <div class="bg-white border border-violet-200 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-xs">
                <div class="space-y-0.5">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-[11px] font-mono font-bold text-violet-700">${escapeHtml(t.allocLabel)}</span>
                    ${priorityBadge(t.priority)}
                    <span class="text-xs font-bold text-slate-900">${escapeHtml(t.title)}</span>
                    <span class="text-[11px] text-slate-500">(${t.duration}m • ${escapeHtml(t.subject)})</span>
                  </div>
                  <p class="text-[11px] text-slate-500">${escapeHtml(t.reason)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button data-action="complete-task" data-id="${escapeHtml(
                    t.id
                  )}" type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold">
                    ✓ Done
                  </button>
                  <button data-action="miss-reschedule-task" data-id="${escapeHtml(
                    t.id
                  )}" data-gap="${escapeHtml(
                    g.id
                  )}" type="button" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-semibold">
                    ↻ Missed / Reschedule
                  </button>
                </div>
              </div>`
                )
                .join("")
            : `<div class="text-xs text-emerald-800/80 italic">Open ${g.duration}-minute study gap (no matching pending task fits remaining constraints).</div>`;

        return `
          <div class="rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-mono font-bold text-emerald-800">${escapeHtml(
                  g.startLabel
                )} – ${escapeHtml(g.endLabel)}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">${escapeHtml(
                  g.gapType
                )} (${formatDuration(g.duration)})</span>
              </div>
              <span class="text-[11px] font-semibold text-emerald-700">${
                slot.remaining > 0 ? `${slot.remaining}m buffer free` : "Fully utilized"
              }</span>
            </div>
            <div class="space-y-2">${tasksHtml}</div>
          </div>
        `;
      })
      .join("");

    // Unscheduled tasks box
    const unsched = schedule.unscheduledTasks;
    getEl("unscheduled-count-badge").textContent = String(unsched.length);
    const unschedBox = getEl("unscheduled-tasks-box");
    unschedBox.innerHTML =
      unsched.length > 0
        ? unsched
            .map(
              (t) => `
          <div class="border border-amber-200 bg-amber-50/70 rounded-xl p-2.5 text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-slate-900">${escapeHtml(t.title)}</span>
              <span class="font-semibold text-amber-800 shrink-0">${t.duration}m</span>
            </div>
            <div class="text-[11px] text-amber-900">
              ${
                t.requiresDeepBlock
                  ? "Needs ≥45m uninterrupted block."
                  : (t.skippedGaps || []).length > 0
                  ? `Rescheduled past ${t.skippedGaps.length} skipped gap(s) today.`
                  : "Not enough remaining free minutes today."
              }
            </div>
            ${
              (t.skippedGaps || []).length > 0
                ? `<button data-action="clear-skips" data-id="${escapeHtml(
                    t.id
                  )}" type="button" class="text-[11px] font-semibold text-violet-700 hover:underline">Reset skipped gaps for today</button>`
                : ""
            }
          </div>`
            )
            .join("")
        : '<p class="text-xs text-emerald-700 font-medium">All pending tasks fit into today’s free gaps!</p>';
  }

  function renderTasksTab(ctx) {
    const { schedule } = ctx;
    document.querySelectorAll("#task-filter-pills button").forEach((btn) => {
      const active = btn.dataset.filter === ui.taskFilter;
      btn.className = active
        ? "px-2.5 py-1 rounded-md font-semibold bg-white text-violet-700 shadow-sm"
        : "px-2.5 py-1 rounded-md font-semibold text-slate-600 hover:text-slate-900";
    });

    const filtered = state.tasks.filter(
      (t) => ui.taskFilter === "all" || t.status === ui.taskFilter
    );

    const listEl = getEl("tasks-queue-list");
    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="text-center py-8 border border-dashed border-slate-200 rounded-xl text-sm text-slate-500">No tasks in this view.</div>';
      return;
    }

    listEl.innerHTML = filtered
      .map((t) => {
        const assignedGap = schedule.scheduledTaskMap[t.id];
        const statusHtml =
          t.status === "completed"
            ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Completed</span>'
            : assignedGap
            ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-violet-50 text-violet-700 border border-violet-200">Scheduled ${escapeHtml(
                assignedGap.startLabel
              )}</span>`
            : '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">Deferred / Unscheduled</span>';

        return `
          <div class="border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white">
            <div class="space-y-1">
              <div class="flex items-center gap-2 flex-wrap">
                ${priorityBadge(t.priority)}
                <h3 class="text-sm font-bold ${
                  t.status === "completed" ? "line-through text-slate-400" : "text-slate-900"
                }">${escapeHtml(t.title)}</h3>
                ${statusHtml}
              </div>
              <p class="text-xs text-slate-500">
                ${escapeHtml(t.subject)} • ${escapeHtml(t.category)} • <strong>${t.duration} min</strong> • Due ${escapeHtml(
          t.deadline
        )}
                ${t.requiresDeepBlock ? " • Deep block (≥45m)" : ""}
                ${t.missedCount > 0 ? ` • <span class="text-amber-700 font-semibold">Rescheduled ${t.missedCount}x</span>` : ""}
              </p>
            </div>
            <div class="flex items-center gap-2 shrink-0 text-xs">
              ${
                t.status === "pending"
                  ? `<button data-action="complete-task" data-id="${escapeHtml(
                      t.id
                    )}" type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">Done</button>`
                  : `<button data-action="reopen-task" data-id="${escapeHtml(
                      t.id
                    )}" type="button" class="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50">Reopen</button>`
              }
              <button data-action="delete-task" data-id="${escapeHtml(
                t.id
              )}" type="button" class="text-rose-600 hover:underline font-medium">Delete</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderGroupTab(ctx) {
    getEl("group-day-label").textContent = dayFullName(state.selectedDay);
    getEl("toggle-privacy-mode").checked = Boolean(state.privacyFreeOnly);

    getEl("peer-selector-list").innerHTML = SEED_PEERS.map((peer) => {
      const checked = state.selectedPeerIds.includes(peer.id);
      const modeBadge =
        peer.mode === "day_scholar"
          ? '<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-semibold">Day Scholar</span>'
          : '<span class="px-1.5 py-0.5 rounded bg-violet-50 text-violet-800 text-[10px] font-semibold">Hosteller</span>';

      return `
        <label class="flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
          checked ? "bg-violet-50/60 border-violet-300" : "bg-slate-50 border-slate-200"
        }">
          <div class="flex items-center gap-2">
            <input type="checkbox" name="peer-select" value="${escapeHtml(peer.id)}" ${
        checked ? "checked" : ""
      } class="rounded text-violet-600" />
            <span class="text-xs font-bold text-slate-900">${escapeHtml(peer.name)}</span>
          </div>
          ${modeBadge}
        </label>
      `;
    }).join("");

    const selectedPeers = SEED_PEERS.filter((p) => state.selectedPeerIds.includes(p.id));
    const commonSlots = findCommonGroupSlots(ctx.gaps, selectedPeers, state.selectedDay, 30);

    getEl("common-slots-count").textContent = `${commonSlots.length} common slot(s) found (${
      selectedPeers.length + 1
    } members)`;

    const commonEl = getEl("common-slots-list");
    commonEl.innerHTML =
      commonSlots.length > 0
        ? commonSlots
            .map(
              (slot) => `
          <div class="border border-violet-200 bg-violet-50/40 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div>
              <div class="text-sm font-bold text-violet-950">${escapeHtml(slot.label)}</div>
              <div class="text-xs text-violet-700">${formatDuration(slot.duration)} mutually free on ${escapeHtml(
                state.selectedDay
              )}</div>
            </div>
            <div class="flex items-center gap-2">
              <input id="topic-input-${escapeHtml(
                slot.id
              )}" type="text" placeholder="Topic (e.g. DSA Graphs)" class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white w-44" />
              <button data-action="lock-group-session" data-slot="${escapeHtml(
                slot.id
              )}" data-label="${escapeHtml(slot.label)}" data-dur="${
                slot.duration
              }" type="button" class="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shrink-0">
                Lock Session
              </button>
            </div>
          </div>`
            )
            .join("")
        : '<p class="text-xs text-slate-500 py-4 text-center">No overlapping 30+ minute free windows found across selected peers today. Try Hosteller mode or uncheck a busy peer.</p>';

    const sessionsEl = getEl("group-sessions-list");
    sessionsEl.innerHTML =
      (state.groupSessions || []).length > 0
        ? state.groupSessions
            .map(
              (s) => `
          <div class="border border-emerald-200 bg-emerald-50/60 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <div>
              <span class="font-bold text-emerald-950">${escapeHtml(s.day)} • ${escapeHtml(s.slotLabel)}</span>
              <span class="text-emerald-800"> — Topic: <strong>${escapeHtml(s.topic)}</strong> (${escapeHtml(
                s.members.join(", ")
              )})</span>
            </div>
            <button data-action="delete-group-session" data-id="${escapeHtml(
              s.id
            )}" type="button" class="text-rose-600 hover:underline font-medium shrink-0">Remove</button>
          </div>`
            )
            .join("")
        : '<p class="text-xs text-slate-400">No group revision sessions locked yet.</p>';

    // Peer schedule comparison (respecting privacy mode!)
    getEl("peer-schedules-preview").innerHTML = selectedPeers
      .map((peer) => {
        const busy = (peer.busyByDay && peer.busyByDay[state.selectedDay]) || [];
        const free = detectFreeGaps(busy, peer.dayStart, peer.dayEnd, 15);
        return `
          <div class="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2 text-xs">
            <div class="font-bold text-slate-900">${escapeHtml(peer.name)}</div>
            <div>
              <div class="text-[10px] font-bold uppercase text-emerald-700 mb-1">Free Windows</div>
              <ul class="space-y-0.5 text-[11px] text-emerald-900">
                ${free.map((g) => `<li>• ${escapeHtml(g.startLabel)} – ${escapeHtml(g.endLabel)}</li>`).join("")}
              </ul>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-500 mb-1">${
                state.privacyFreeOnly ? "Busy Blocks (Hidden)" : "Busy Blocks"
              }</div>
              <ul class="space-y-0.5 text-[11px] text-slate-600">
                ${busy
                  .map(
                    (b) =>
                      `<li>• ${escapeHtml(
                        formatMinutes(parseTimeToMinutes(b.start))
                      )} – ${escapeHtml(formatMinutes(parseTimeToMinutes(b.end)))}: ${
                        state.privacyFreeOnly ? "Busy" : escapeHtml(b.title)
                      }</li>`
                  )
                  .join("")}
              </ul>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    getEl("btn-mode-day-scholar").addEventListener("click", () => {
      state.mode = "day_scholar";
      saveState();
      render();
    });

    getEl("btn-mode-hosteller").addEventListener("click", () => {
      state.mode = "hosteller";
      saveState();
      render();
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.activeTab = btn.dataset.tab;
        renderHeader(getActiveDaySchedule());
      });
    });

    getEl("btn-reset-presets").addEventListener("click", () => {
      state = {
        mode: "day_scholar",
        selectedDay: "Mon",
        classesByDay: clone(PRESET_CLASSES),
        tasks: clone(SEED_TASKS),
        selectedPeerIds: ["peer-1", "peer-2"],
        privacyFreeOnly: true,
        groupSessions: []
      };
      saveState();
      render();
    });

    // Add timetable block
    getEl("block-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = getEl("block-title").value.trim();
      const type = getEl("block-type").value;
      const start = getEl("block-start").value;
      const end = getEl("block-end").value;
      if (!title || !start || !end) return;
      if (parseTimeToMinutes(end) <= parseTimeToMinutes(start)) return;

      if (!state.classesByDay[state.selectedDay]) state.classesByDay[state.selectedDay] = [];
      state.classesByDay[state.selectedDay].push({
        id: `blk-${Date.now()}`,
        title,
        type,
        start,
        end,
        cancelled: false
      });
      saveState();
      getEl("block-title").value = "";
      render();
    });

    // Add academic task
    getEl("task-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = getEl("task-title").value.trim();
      const subject = getEl("task-subject").value.trim();
      if (!title || !subject) return;

      state.tasks.unshift({
        id: `task-${Date.now()}`,
        title,
        subject,
        category: getEl("task-category").value,
        duration: Math.max(10, Number(getEl("task-duration").value) || 25),
        deadline: getEl("task-deadline").value || todayIso(),
        priority: getEl("task-priority").value,
        requiresDeepBlock: getEl("task-deep-block").checked,
        status: "pending",
        missedCount: 0,
        skippedGaps: []
      });
      saveState();
      getEl("task-form").reset();
      getEl("task-duration").value = "25";
      getEl("task-deadline").value = todayIso();
      render();
    });

    // Task filters
    getEl("task-filter-pills").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      ui.taskFilter = btn.dataset.filter;
      renderTasksTab(getActiveDaySchedule());
    });

    // Peer selection & privacy toggle
    getEl("peer-selector-list").addEventListener("change", () => {
      state.selectedPeerIds = Array.from(
        document.querySelectorAll('input[name="peer-select"]:checked')
      ).map((el) => el.value);
      saveState();
      renderGroupTab(getActiveDaySchedule());
    });

    getEl("toggle-privacy-mode").addEventListener("change", (e) => {
      state.privacyFreeOnly = e.target.checked;
      saveState();
      renderGroupTab(getActiveDaySchedule());
    });

    // Delegated button actions
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const action = target.dataset.action;

      if (action === "select-day") {
        state.selectedDay = target.dataset.day;
        saveState();
        render();
      } else if (action === "toggle-cancel-block") {
        const list = state.classesByDay[state.selectedDay] || [];
        const blk = list.find((b) => b.id === target.dataset.id);
        if (blk) {
          blk.cancelled = !blk.cancelled;
          saveState();
          render();
        }
      } else if (action === "delete-block") {
        state.classesByDay[state.selectedDay] = (
          state.classesByDay[state.selectedDay] || []
        ).filter((b) => b.id !== target.dataset.id);
        saveState();
        render();
      } else if (action === "complete-task") {
        const task = state.tasks.find((t) => t.id === target.dataset.id);
        if (task) {
          task.status = "completed";
          saveState();
          render();
        }
      } else if (action === "reopen-task") {
        const task = state.tasks.find((t) => t.id === target.dataset.id);
        if (task) {
          task.status = "pending";
          saveState();
          render();
        }
      } else if (action === "miss-reschedule-task") {
        const task = state.tasks.find((t) => t.id === target.dataset.id);
        const gapId = target.dataset.gap;
        if (task && gapId) {
          task.missedCount = (task.missedCount || 0) + 1;
          task.skippedGaps = task.skippedGaps || [];
          if (!task.skippedGaps.includes(gapId)) {
            task.skippedGaps.push(gapId);
          }
          saveState();
          render();
        }
      } else if (action === "clear-skips") {
        const task = state.tasks.find((t) => t.id === target.dataset.id);
        if (task) {
          task.skippedGaps = [];
          saveState();
          render();
        }
      } else if (action === "delete-task") {
        state.tasks = state.tasks.filter((t) => t.id !== target.dataset.id);
        saveState();
        render();
      } else if (action === "lock-group-session") {
        const slotId = target.dataset.slot;
        const inputEl = getEl(`topic-input-${slotId}`);
        const topic = inputEl && inputEl.value.trim() ? inputEl.value.trim() : "Group Revision Session";
        const peerNames = SEED_PEERS.filter((p) => state.selectedPeerIds.includes(p.id)).map(
          (p) => p.name
        );

        state.groupSessions = state.groupSessions || [];
        state.groupSessions.unshift({
          id: `grp-${Date.now()}`,
          day: state.selectedDay,
          slotLabel: target.dataset.label,
          topic,
          members: ["You", ...peerNames]
        });
        saveState();
        renderGroupTab(getActiveDaySchedule());
      } else if (action === "delete-group-session") {
        state.groupSessions = (state.groupSessions || []).filter((s) => s.id !== target.dataset.id);
        saveState();
        renderGroupTab(getActiveDaySchedule());
      }
    });
  }

  function init() {
    getEl("task-deadline").value = todayIso();
    bindEvents();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
