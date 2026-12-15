/**
 * Campus Student Companion — Unified Landing Page & Shared Context Sync
 * Bridges:
 *   1. ktu-points-tracker (ktu_activity_tracker_v1)
 *   2. campus-skillmatch  (campus_skillmatch_v1)
 *   3. smart-study-scheduler (smart_study_scheduler_v1)
 */
(function () {
  "use strict";

  const CTX_KEY = "campus_student_context_v1";
  const KTU_KEY = "ktu_activity_tracker_v1";
  const SM_KEY = "campus_skillmatch_v1";
  const SS_KEY = "smart_study_scheduler_v1";

  const MODULE_META = {
    ktu: {
      title: "1. KTU Activity Points Tracker",
      src: "./ktu-points-tracker/index.html"
    },
    skillmatch: {
      title: "2. Campus SkillMatch",
      src: "./campus-skillmatch/index.html"
    },
    scheduler: {
      title: "3. Smart Study Scheduler",
      src: "./smart-study-scheduler/index.html"
    }
  };

  let activeView = "overview"; // "overview" | "ktu" | "skillmatch" | "scheduler"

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

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function ensureStoresInitialized() {
    let ktu = readJson(KTU_KEY);
    if (!ktu || !Array.isArray(ktu.claims)) {
      ktu = {
        studentName: "Ananya Nair",
        studentReg: "KTE24CS042",
        schemeId: "ktu-2024",
        categoryId: "regular",
        claims: clone(window.KTU_RULES.DEMO_CLAIMS)
      };
      writeJson(KTU_KEY, ktu);
    }

    let sm = readJson(SM_KEY);
    if (!sm || !sm.myProfile || !Array.isArray(sm.students)) {
      const profile = clone(window.SKILLMATCH_DATA.DEFAULT_MY_PROFILE);
      profile.name = ktu.studentName || profile.name;
      sm = {
        myProfile: profile,
        students: clone(window.SKILLMATCH_DATA.SEED_STUDENTS),
        projects: clone(window.SKILLMATCH_DATA.SEED_PROJECTS),
        requests: clone(window.SKILLMATCH_DATA.SEED_REQUESTS)
      };
      writeJson(SM_KEY, sm);
    }

    let ss = readJson(SS_KEY);
    if (!ss || !ss.classesByDay || !Array.isArray(ss.tasks)) {
      ss = {
        mode: "day_scholar",
        selectedDay: "Mon",
        classesByDay: clone(window.SCHEDULER_DATA.PRESET_CLASSES),
        tasks: clone(window.SCHEDULER_DATA.SEED_TASKS),
        selectedPeerIds: ["peer-1", "peer-2"],
        privacyFreeOnly: true,
        groupSessions: []
      };
      writeJson(SS_KEY, ss);
    }

    // Read unified context (or seed from existing stores)
    let ctx = readJson(CTX_KEY);
    if (!ctx) {
      ctx = {
        studentName: ktu.studentName || sm.myProfile.name || "Ananya Nair",
        studentReg: ktu.studentReg || "KTE24CS042",
        year: sm.myProfile.year || "2nd Year",
        branch: sm.myProfile.branch || "CSE",
        schemeId: ktu.schemeId || "ktu-2024",
        categoryId: ktu.categoryId || "regular",
        routineMode: ss.mode || "day_scholar",
        selectedDay: ss.selectedDay || "Mon"
      };
      writeJson(CTX_KEY, ctx);
    } else {
      // Pull latest module-side changes (e.g., if user edited inside a sub-app)
      ctx.studentName = ktu.studentName || sm.myProfile.name || ctx.studentName;
      ctx.studentReg = ktu.studentReg || ctx.studentReg;
      ctx.schemeId = ktu.schemeId || ctx.schemeId;
      ctx.categoryId = ktu.categoryId || ctx.categoryId;
      ctx.year = sm.myProfile.year || ctx.year;
      ctx.branch = sm.myProfile.branch || ctx.branch;
      ctx.routineMode = ss.mode || ctx.routineMode;
      ctx.selectedDay = ss.selectedDay || ctx.selectedDay;
      writeJson(CTX_KEY, ctx);
    }

    return { ctx, ktu, sm, ss };
  }

  function applyContextToAllStores(patch) {
    const stores = ensureStoresInitialized();
    const ctx = { ...stores.ctx, ...patch };
    writeJson(CTX_KEY, ctx);

    // Sync to KTU Tracker
    stores.ktu.studentName = ctx.studentName;
    stores.ktu.studentReg = ctx.studentReg;
    stores.ktu.schemeId = ctx.schemeId;
    stores.ktu.categoryId = ctx.categoryId;
    writeJson(KTU_KEY, stores.ktu);

    // Sync to Campus SkillMatch
    stores.sm.myProfile.name = ctx.studentName;
    stores.sm.myProfile.year = ctx.year;
    stores.sm.myProfile.branch = ctx.branch;
    stores.sm.projects.forEach((p) => {
      if (p.ownerId === "me") p.ownerName = ctx.studentName;
    });
    writeJson(SM_KEY, stores.sm);

    // Sync to Smart Study Scheduler
    stores.ss.mode = ctx.routineMode;
    stores.ss.selectedDay = ctx.selectedDay;
    writeJson(SS_KEY, stores.ss);

    render();

    const ind = getEl("hub-sync-indicator");
    ind.textContent = `Synced at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
  }

  // ---------- Render Overview & Live Cross-Module Telemetry ----------
  function render() {
    const { ctx, ktu, sm, ss } = ensureStoresInitialized();

    // Sync header nav active state
    document.querySelectorAll(".hub-nav-btn").forEach((btn) => {
      const active = btn.dataset.hubView === activeView;
      btn.className = active
        ? "hub-nav-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-sm transition"
        : "hub-nav-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    });

    if (activeView === "overview") {
      getEl("hub-overview").classList.remove("hidden");
      getEl("hub-workspace-frame-wrap").classList.add("hidden");
    } else {
      getEl("hub-overview").classList.add("hidden");
      getEl("hub-workspace-frame-wrap").classList.remove("hidden");
    }

    // Populate Shared Student Context Inputs
    getEl("ctx-name").value = ctx.studentName;
    getEl("ctx-reg").value = ctx.studentReg;
    getEl("ctx-year").value = ctx.year;
    getEl("ctx-branch").value = ctx.branch;
    getEl("ctx-scheme").value = ctx.schemeId;
    getEl("ctx-category").value = ctx.categoryId;
    getEl("ctx-routine-mode").value = ctx.routineMode;
    getEl("ctx-day").value = ctx.selectedDay;

    // 1. Evaluate KTU Activity Points
    const ktuEval = window.KTU_ENGINE.evaluateClaims(ktu.claims, ktu.schemeId, ktu.categoryId);
    renderKtuCard(ktuEval);

    // 2. Evaluate Campus SkillMatch
    const myOpenProjects = sm.projects.filter((p) => p.ownerId === "me" && (p.neededRoles || []).length > 0);
    const topMatches = sm.students
      .map((s) => ({
        student: s,
        match: window.SKILLMATCH_MATCHER.scoreCandidateForStudent(sm.myProfile, s, myOpenProjects)
      }))
      .sort((a, b) => b.match.totalScore - a.match.totalScore);
    const pendingIncomingReq = sm.requests.filter((r) => r.toId === "me" && r.status === "pending").length;
    const missingRolesTotal = sm.projects.reduce((acc, p) => acc + (p.neededRoles || []).length, 0);
    renderSkillMatchCard(sm, topMatches, pendingIncomingReq, missingRolesTotal);

    // 3. Evaluate Smart Study Scheduler
    const modeCfg = window.SCHEDULER_DATA.PROFILE_MODES[ss.mode] || window.SCHEDULER_DATA.PROFILE_MODES.day_scholar;
    const dayClasses = (ss.classesByDay && ss.classesByDay[ss.selectedDay]) || [];
    const allBlocks = [...modeCfg.routineBlocks, ...dayClasses];
    const gaps = window.SCHEDULER_ENGINE.detectFreeGaps(allBlocks, modeCfg.dayStart, modeCfg.dayEnd, 15);
    const todayIso = new Date().toISOString().slice(0, 10);
    const sched = window.SCHEDULER_ENGINE.scheduleTasksIntoGaps(ss.tasks, gaps, todayIso);
    const selectedPeers = window.SCHEDULER_DATA.SEED_PEERS.filter((p) =>
      (ss.selectedPeerIds || []).includes(p.id)
    );
    const commonSlots = window.SCHEDULER_ENGINE.findCommonGroupSlots(gaps, selectedPeers, ss.selectedDay, 30);
    renderSchedulerCard(ss, modeCfg, dayClasses, gaps, sched, commonSlots);

    // 4. Cross-Module Insights
    renderCrossInsights(ctx, ktuEval, topMatches, gaps, sched, commonSlots);
  }

  function renderKtuCard(ktuEval) {
    const t = ktuEval.totals;
    const badge = getEl("card-ktu-badge");
    if (t.eligible) {
      badge.textContent = "Eligible";
      badge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200";
    } else {
      badge.textContent = `${t.remaining} pts gap`;
      badge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200";
    }

    const pct = t.required > 0 ? Math.min(100, Math.round((t.approved / t.required) * 100)) : 0;
    const groupRows = ["I", "II", "III"]
      .map((id) => {
        const g = ktuEval.groups[id];
        return `
          <div class="bg-slate-50 border border-slate-200 rounded-lg p-2 text-center">
            <div class="text-[10px] font-bold text-slate-500">Grp ${id}</div>
            <div class="text-xs font-extrabold text-slate-900">${g.approved}${g.minRequired ? `/${g.minRequired}` : ""}</div>
            <div class="text-[10px] ${g.remainingGap > 0 ? "text-rose-600 font-semibold" : "text-emerald-700"}">
              ${g.remainingGap > 0 ? `Need ${g.remainingGap}` : "Met"}
            </div>
          </div>`;
      })
      .join("");

    getEl("card-ktu-metrics").innerHTML = `
      <div class="flex items-baseline justify-between">
        <div>
          <span class="text-2xl font-extrabold text-slate-900">${t.approved}</span>
          <span class="text-xs text-slate-500">/ ${t.required} approved pts</span>
        </div>
        <span class="text-xs font-semibold text-amber-700">${t.pendingCount} pending review</span>
      </div>
      <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div class="bg-indigo-600 h-full" style="width: ${pct}%"></div>
      </div>
      <div class="grid grid-cols-3 gap-2">${groupRows}</div>
      <p class="text-[11px] text-slate-500">Scheme: <strong>${escapeHtml(ktuEval.scheme.shortName)}</strong> • ${escapeHtml(
      ktuEval.category.label
    )}</p>
    `;
  }

  function renderSkillMatchCard(sm, topMatches, pendingIncomingReq, missingRolesTotal) {
    const badge = getEl("card-sm-badge");
    badge.textContent = `${pendingIncomingReq} incoming`;
    badge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200";

    const top = topMatches[0];
    const topHtml = top
      ? `<div class="bg-teal-50/70 border border-teal-200 rounded-xl p-2.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="font-bold text-teal-950">Top Fit: ${escapeHtml(top.student.name)}</span>
            <span class="font-extrabold text-teal-700">${top.match.totalScore}%</span>
          </div>
          <div class="text-[11px] text-teal-800 mt-0.5 truncate">${escapeHtml(top.match.reasons[0] || "")}</div>
        </div>`
      : "";

    getEl("card-sm-metrics").innerHTML = `
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-500">Peers</div>
          <div class="text-sm font-extrabold text-slate-900">${sm.students.length}</div>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-500">Projects</div>
          <div class="text-sm font-extrabold text-slate-900">${sm.projects.length}</div>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-500">Open Roles</div>
          <div class="text-sm font-extrabold text-amber-700">${missingRolesTotal}</div>
        </div>
      </div>
      ${topHtml}
      <p class="text-[11px] text-slate-500">Profile: <strong>${escapeHtml(
        sm.myProfile.year
      )} ${escapeHtml(sm.myProfile.branch)}</strong> • ${(sm.myProfile.certificates || []).length} cert(s) attached</p>
    `;
  }

  function renderSchedulerCard(ss, modeCfg, dayClasses, gaps, sched, commonSlots) {
    const badge = getEl("card-ss-badge");
    badge.textContent = modeCfg.label;
    badge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-violet-50 text-violet-700 border border-violet-200";

    const pendingTasks = ss.tasks.filter((t) => t.status === "pending").length;
    const fitCount = Object.keys(sched.scheduledTaskMap).length;
    const cancelledCount = dayClasses.filter((c) => c.cancelled).length;

    getEl("card-ss-metrics").innerHTML = `
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-500">${escapeHtml(ss.selectedDay)} Gaps</div>
          <div class="text-sm font-extrabold text-slate-900">${gaps.length}</div>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-500">Free Time</div>
          <div class="text-sm font-extrabold text-violet-700">${window.SCHEDULER_ENGINE.formatDuration(
            sched.totalFreeMinutes
          )}</div>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-500">Tasks Fit</div>
          <div class="text-sm font-extrabold text-emerald-700">${fitCount}/${pendingTasks}</div>
        </div>
      </div>
      <div class="bg-violet-50/70 border border-violet-200 rounded-xl p-2.5 text-xs">
        <div class="font-bold text-violet-950">Peer Revision Windows: ${commonSlots.length} slot(s) on ${escapeHtml(
      ss.selectedDay
    )}</div>
        <div class="text-[11px] text-violet-800 mt-0.5">${
          commonSlots[0]
            ? `Next common slot: ${escapeHtml(commonSlots[0].label)}`
            : "Adjust peers or switch routine mode to find overlap."
        }</div>
      </div>
      <p class="text-[11px] text-slate-500">Cancelled classes today: <strong>${cancelledCount}</strong> • Planned study: <strong>${window.SCHEDULER_ENGINE.formatDuration(
      sched.utilizedMinutes
    )}</strong></p>
    `;
  }

  function renderCrossInsights(ctx, ktuEval, topMatches, gaps, sched, commonSlots) {
    const gapGroups = ["I", "II", "III"].filter((id) => ktuEval.groups[id].remainingGap > 0);
    const ktuLine =
      gapGroups.length > 0
        ? `KTU gaps in Group ${gapGroups.join(" & ")} (${ktuEval.totals.remaining} pts left to ${ktuEval.totals.required})`
        : `KTU target (${ktuEval.totals.required} pts) satisfied`;

    const top = topMatches[0];
    const smLine = top
      ? `SkillMatch top complementary teammate is ${top.student.name} (${top.match.totalScore}%)`
      : "Update SkillMatch skills for recommendations";

    const ssLine = `${gaps.length} free gaps on ${ctx.selectedDay} (${window.SCHEDULER_ENGINE.formatDuration(
      sched.totalFreeMinutes
    )} as ${ctx.routineMode === "hosteller" ? "Hosteller" : "Day Scholar"}) and ${commonSlots.length} common peer study slot(s)`;

    getEl("cross-module-insights").innerHTML = `
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div class="space-y-1">
          <div class="text-[11px] font-bold uppercase tracking-wider text-indigo-300">Cross-Module Student Summary — ${escapeHtml(
            ctx.studentName
          )} (${escapeHtml(ctx.studentReg)})</div>
          <p class="text-xs sm:text-sm text-slate-100 leading-relaxed">
            <strong>${escapeHtml(ktuLine)}.</strong> ${escapeHtml(smLine)} — and you have <strong>${escapeHtml(
      ssLine
    )}</strong> to build projects or revise with peers.
          </p>
        </div>
        <button data-hub-view="ktu" type="button" class="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold shrink-0 transition">
          Launch Audit Workspace →
        </button>
      </div>
    `;
  }

  function switchHubView(view) {
    activeView = view;
    if (view === "overview") {
      render();
      return;
    }

    const meta = MODULE_META[view];
    if (!meta) return;
    getEl("workspace-frame-title").textContent = meta.title;
    getEl("workspace-frame-ext").href = meta.src;

    // Reload iframe so it picks up the latest synced shared localStorage context
    const iframe = getEl("hub-module-iframe");
    iframe.src = meta.src;
    render();
  }

  // ---------- Events ----------
  function bindEvents() {
    ["ctx-name", "ctx-reg", "ctx-branch"].forEach((id) => {
      getEl(id).addEventListener("input", () => {
        applyContextToAllStores({
          studentName: getEl("ctx-name").value.trim() || "Student",
          studentReg: getEl("ctx-reg").value.trim(),
          branch: getEl("ctx-branch").value.trim()
        });
      });
    });

    ["ctx-year", "ctx-scheme", "ctx-category", "ctx-routine-mode", "ctx-day"].forEach((id) => {
      getEl(id).addEventListener("change", () => {
        applyContextToAllStores({
          year: getEl("ctx-year").value,
          schemeId: getEl("ctx-scheme").value,
          categoryId: getEl("ctx-category").value,
          routineMode: getEl("ctx-routine-mode").value,
          selectedDay: getEl("ctx-day").value
        });
      });
    });

    document.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-hub-view]");
      if (viewBtn) {
        switchHubView(viewBtn.dataset.hubView);
      }
    });

    getEl("btn-back-overview").addEventListener("click", () => switchHubView("overview"));

    getEl("btn-hub-reset-all").addEventListener("click", () => {
      localStorage.removeItem(CTX_KEY);
      localStorage.removeItem(KTU_KEY);
      localStorage.removeItem(SM_KEY);
      localStorage.removeItem(SS_KEY);
      ensureStoresInitialized();
      if (activeView !== "overview") {
        switchHubView(activeView);
      } else {
        render();
      }
    });

    // Refresh Overview telemetry when returning from an embedded module or another tab
    window.addEventListener("storage", () => {
      if (activeView === "overview") render();
    });
    window.addEventListener("focus", () => {
      if (activeView === "overview") render();
    });
  }

  function init() {
    ensureStoresInitialized();
    bindEvents();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
