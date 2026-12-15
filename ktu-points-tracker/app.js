/**
 * KTU Activity Points Tracker — Pure Frontend Controller
 * Persists to localStorage; zero backend/API dependencies.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "ktu_activity_tracker_v1";
  const MAX_PERSIST_BYTES = 1.4 * 1024 * 1024; // ~1.4 MB safe for localStorage

  const { SCHEMES, ACTIVITIES, DEMO_CLAIMS } = window.KTU_RULES;
  const { evaluateClaims, extractClaimHints } = window.KTU_ENGINE;

  let state = loadInitialState();
  let ui = {
    activeView: "student", // "student" | "advisor"
    claimsFilter: "all",   // "all" | "approved" | "pending" | "rejected"
    selectedAdvisorId: null,
    pendingUpload: null    // { fileName, fileType, fileDataUrl, isObjectUrl }
  };

  // ---------- Helpers ----------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.claims)) {
          return {
            studentName: parsed.studentName || "Ananya Nair",
            studentReg: parsed.studentReg || "KTE24CS042",
            schemeId: SCHEMES[parsed.schemeId] ? parsed.schemeId : "ktu-2024",
            categoryId: parsed.categoryId || "regular",
            claims: parsed.claims
          };
        }
      }
    } catch (_) {
      // Fallback to demo seed
    }
    return {
      studentName: "Ananya Nair",
      studentReg: "KTE24CS042",
      schemeId: "ktu-2024",
      categoryId: "regular",
      claims: DEMO_CLAIMS.map((c) => ({ ...c }))
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // If quota exceeded due to large base64 attachment, strip heavy attachments on older items or warn
      try {
        const slimClaims = state.claims.map((c) => ({
          ...c,
          fileDataUrl: c.fileDataUrl && c.fileDataUrl.length > 200000 ? null : c.fileDataUrl
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, claims: slimClaims }));
      } catch (_) {
        // Ignore if storage unavailable
      }
    }
  }

  function getEl(id) {
    return document.getElementById(id);
  }

  function statusBadgeHtml(status) {
    if (status === "approved") {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Approved</span>';
    }
    if (status === "rejected") {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Rejected</span>';
    }
    return '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Pending Review</span>';
  }

  function renderProofContent(claim, compact) {
    const heightClass = compact ? "h-40" : "h-72";
    if (claim.fileDataUrl) {
      if (claim.fileType && claim.fileType.startsWith("image/")) {
        return `<img src="${claim.fileDataUrl}" alt="${escapeHtml(claim.fileName)}" class="max-h-full max-w-full object-contain rounded" />`;
      }
      if (claim.fileType === "application/pdf" || (claim.fileName && claim.fileName.toLowerCase().endsWith(".pdf"))) {
        return `<iframe src="${claim.fileDataUrl}" title="${escapeHtml(claim.fileName)}" class="w-full ${heightClass} rounded border-0 bg-white"></iframe>`;
      }
    }

    // Clean simulated preview for seeded demo certificates or metadata-only claims
    return `
      <div class="w-full p-5 text-center space-y-2 bg-gradient-to-br from-slate-50 to-indigo-50/40 rounded-lg border border-dashed border-slate-300">
        <div class="mx-auto w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">CERT</div>
        <p class="text-xs font-bold text-slate-800 break-all">${escapeHtml(claim.fileName || "No file attached")}</p>
        <p class="text-[11px] text-slate-500">
          ${claim.fileType === "demo"
            ? "Sample pre-seeded demo certificate. Upload a real JPG/PNG/PDF in Student Workspace to preview an actual document."
            : "Certificate metadata recorded (binary preview unavailable after reload for files >1.4 MB)."}
        </p>
      </div>
    `;
  }

  // ---------- Dropdown Population ----------
  function populateSelectors() {
    const schemeSelect = getEl("select-scheme");
    schemeSelect.innerHTML = Object.values(SCHEMES)
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`)
      .join("");
    schemeSelect.value = state.schemeId;

    populateCategories();
    populateActivities();
  }

  function populateCategories() {
    const scheme = SCHEMES[state.schemeId] || SCHEMES["ktu-2024"];
    const catSelect = getEl("select-category");
    catSelect.innerHTML = Object.values(scheme.categories)
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.label)} (${cat.totalRequired} pts)</option>`
      )
      .join("");
    if (!scheme.categories[state.categoryId]) {
      state.categoryId = "regular";
    }
    catSelect.value = state.categoryId;
  }

  function populateActivities() {
    const actSelect = getEl("claim-activity");
    const groups = { I: [], II: [], III: [] };
    ACTIVITIES.forEach((act) => {
      if (groups[act.group]) groups[act.group].push(act);
    });

    const groupTitles = {
      I: "Group I — National Initiatives & Leadership",
      II: "Group II — Technical, Innovation & Entrepreneurship",
      III: "Group III — Cultural, Sports & Community"
    };

    actSelect.innerHTML = ["I", "II", "III"]
      .map(
        (g) =>
          `<optgroup label="${escapeHtml(groupTitles[g])}">` +
          groups[g]
            .map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (Max ${a.maxCap})</option>`)
            .join("") +
          "</optgroup>"
      )
      .join("");

    populateLevels();
  }

  function populateLevels() {
    const actId = getEl("claim-activity").value;
    const act = ACTIVITIES.find((a) => a.id === actId) || ACTIVITIES[0];
    const lvlSelect = getEl("claim-level");
    lvlSelect.innerHTML = Object.entries(act.levels)
      .map(
        ([key, meta]) =>
          `<option value="${escapeHtml(key)}">${escapeHtml(meta.label)} — ${meta.points} pts</option>`
      )
      .join("");
    updateLiveRulePreview();
  }

  // ---------- Auto-Fill Logic ----------
  function runAutoFill(fileNameOverride) {
    const fileInput = getEl("claim-file");
    const file = fileInput.files && fileInput.files[0];
    const fileName = fileNameOverride !== undefined ? fileNameOverride : file ? file.name : "";
    const extraText = getEl("claim-raw-text").value || "";
    const hints = extractClaimHints(fileName, extraText);

    if (hints.activityId) {
      getEl("claim-activity").value = hints.activityId;
      populateLevels();
    }
    if (hints.level) {
      const lvlSelect = getEl("claim-level");
      if (Array.from(lvlSelect.options).some((o) => o.value === hints.level)) {
        lvlSelect.value = hints.level;
      }
    }
    if (hints.durationHours !== null) {
      getEl("claim-duration").value = hints.durationHours;
    }
    if (hints.dateGuess) {
      getEl("claim-date").value = hints.dateGuess;
    }
    if (hints.eventNameGuess && !getEl("claim-event-name").value.trim()) {
      getEl("claim-event-name").value = hints.eventNameGuess;
    }

    const badgeArea = getEl("autofill-badge-area");
    if (hints.matchedKeywords.length > 0) {
      badgeArea.classList.remove("hidden");
      badgeArea.innerHTML = `<strong>Pre-filled</strong> from keywords: <span class="font-mono">${escapeHtml(
        hints.matchedKeywords.join(", ")
      )}</span>. Please verify all fields.`;
    } else if (extraText.trim() || fileName) {
      badgeArea.classList.remove("hidden");
      badgeArea.textContent = "No strong activity keywords matched—please select fields manually.";
    } else {
      badgeArea.classList.add("hidden");
    }

    updateLiveRulePreview();
  }

  // ---------- Live Form Preview ----------
  function updateLiveRulePreview() {
    const box = getEl("live-rule-preview");
    const activityId = getEl("claim-activity").value;
    const level = getEl("claim-level").value;
    const eventName = getEl("claim-event-name").value.trim();
    const durationVal = getEl("claim-duration").value;

    const draftClaim = {
      id: "__draft__",
      eventName: eventName || "Draft Event",
      activityId,
      level,
      date: getEl("claim-date").value || new Date().toISOString().slice(0, 10),
      durationHours: durationVal === "" ? null : Number(durationVal),
      status: "pending",
      advisorAdjustedPoints: null,
      submittedAt: new Date().toISOString()
    };

    const previewEval = evaluateClaims([...state.claims, draftClaim], state.schemeId, state.categoryId);
    const evaluatedDraft = previewEval.claims.find((c) => c.id === "__draft__");
    if (!evaluatedDraft) return;

    const warnHtml = evaluatedDraft.durationWarning
      ? `<div class="text-amber-700 font-medium">⚠ ${escapeHtml(evaluatedDraft.durationWarning)}</div>`
      : "";

    const reasonHtml = evaluatedDraft.reasons
      .map((r) => `<div class="text-slate-600">• ${escapeHtml(r)}</div>`)
      .join("");

    box.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="font-semibold text-slate-800">Rule Engine Preview (Group ${escapeHtml(evaluatedDraft.group)})</span>
        <span class="font-bold ${
          evaluatedDraft.projectedPoints > 0 ? "text-indigo-700" : "text-amber-700"
        }">+${evaluatedDraft.projectedPoints} projected pts <span class="font-normal text-slate-400">(raw ${evaluatedDraft.rawPoints})</span></span>
      </div>
      ${warnHtml}
      ${reasonHtml}
    `;
  }

  // ---------- Main Render ----------
  function render() {
    const evaluation = evaluateClaims(state.claims, state.schemeId, state.categoryId);

    // Sync student inputs & header badges
    getEl("input-student-name").value = state.studentName;
    getEl("input-student-reg").value = state.studentReg;
    getEl("scheme-note-pill").textContent = evaluation.scheme.shortName;
    getEl("advisor-pending-badge").textContent = String(evaluation.totals.pendingCount);

    renderViewToggle();
    renderSummaryCards(evaluation);
    renderStudentClaims(evaluation);
    renderAdvisorWorkspace(evaluation);
    renderAuditMarkup(evaluation, getEl("print-audit-sheet"));
  }

  function renderViewToggle() {
    const btnStudent = getEl("btn-view-student");
    const btnAdvisor = getEl("btn-view-advisor");
    const studentWs = getEl("student-workspace");
    const advisorWs = getEl("advisor-workspace");

    if (ui.activeView === "student") {
      btnStudent.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-indigo-700 shadow-sm transition";
      btnAdvisor.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5";
      studentWs.classList.remove("hidden");
      advisorWs.classList.add("hidden");
    } else {
      btnAdvisor.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-indigo-700 shadow-sm transition flex items-center gap-1.5";
      btnStudent.className = "px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
      studentWs.classList.add("hidden");
      advisorWs.classList.remove("hidden");
    }
  }

  function renderSummaryCards(evaluation) {
    const t = evaluation.totals;
    getEl("overall-approved-pts").textContent = String(t.approved);
    getEl("overall-required-pts").textContent = `/ ${t.required} pts`;
    getEl("overall-projected-text").textContent =
      t.projected > t.approved
        ? `Projected with ${t.pendingCount} pending: ${t.projected} / ${t.required} pts`
        : evaluation.scheme.note;

    const statusBadge = getEl("overall-status-badge");
    if (t.eligible) {
      statusBadge.textContent = "Eligible";
      statusBadge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200";
    } else if (t.projected >= t.required && t.pendingCount > 0) {
      statusBadge.textContent = "Pending Approval";
      statusBadge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200";
    } else {
      statusBadge.textContent = "Shortfall";
      statusBadge.className = "px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200";
    }

    const approvedPct = t.required > 0 ? Math.min(100, Math.round((t.approved / t.required) * 100)) : 0;
    const pendingDelta = Math.max(0, t.projected - t.approved);
    const pendingPct = t.required > 0 ? Math.min(100 - approvedPct, Math.round((pendingDelta / t.required) * 100)) : 0;

    getEl("overall-bar-approved").style.width = `${approvedPct}%`;
    getEl("overall-bar-pending").style.width = `${pendingPct}%`;
    getEl("overall-remaining-text").textContent =
      t.remaining > 0 ? `${t.remaining} approved pts remaining` : "Total requirement met";
    getEl("overall-counts-text").textContent = `${t.approvedCount} approved • ${t.pendingCount} pending`;

    // Render 3 Group Cards
    const container = getEl("group-cards-container");
    container.innerHTML = ["I", "II", "III"]
      .map((grpId) => {
        const g = evaluation.groups[grpId];
        const hasMin = g.minRequired > 0;
        const denominator = hasMin ? g.minRequired : g.cap;
        const pct = denominator > 0 ? Math.min(100, Math.round((g.approved / denominator) * 100)) : 0;
        const pendPct = denominator > 0 ? Math.min(100 - pct, Math.round((g.pendingContribution / denominator) * 100)) : 0;

        const badge = hasMin
          ? g.minMet
            ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Min Met</span>'
            : `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Need ${g.remainingGap}</span>`
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">Flexible</span>';

        const suggestionsHtml =
          g.suggestions.length > 0 && (g.remainingGap > 0 || (!hasMin && g.approved < g.cap))
            ? `<div class="pt-2 border-t border-slate-100 space-y-1">
                <div class="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Suggested Next</div>
                ${g.suggestions
                  .slice(0, 2)
                  .map(
                    (s) =>
                      `<div class="text-[11px] text-slate-600 flex justify-between gap-2">
                        <span class="truncate">${escapeHtml(s.name)}</span>
                        <span class="font-semibold text-indigo-600 shrink-0">+up to ${s.potentialGain}</span>
                      </div>`
                  )
                  .join("")}
              </div>`
            : `<div class="pt-2 border-t border-slate-100 text-[11px] text-emerald-700 font-medium">Group requirement satisfied.</div>`;

        return `
          <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-800">Group ${escapeHtml(g.id)}</span>
                ${badge}
              </div>
              <p class="text-[11px] text-slate-500 mt-0.5 line-clamp-1" title="${escapeHtml(g.name)}">${escapeHtml(
                g.name.replace(/^Group [I]+ — /, "")
              )}</p>
              <div class="mt-2 flex items-baseline gap-1">
                <span class="text-2xl font-extrabold text-slate-900">${g.approved}</span>
                <span class="text-xs text-slate-500">
                  ${hasMin ? `/ ${g.minRequired} min` : "pts"} (cap ${g.cap})
                </span>
              </div>
              ${
                g.pendingContribution > 0
                  ? `<p class="text-[11px] text-amber-700">+${g.pendingContribution} pts pending</p>`
                  : `<p class="text-[11px] text-slate-400">No pending points</p>`
              }
            </div>
            <div class="space-y-2">
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div class="bg-indigo-600 h-full transition-all" style="width: ${pct}%"></div>
                <div class="bg-amber-300 h-full transition-all" style="width: ${pendPct}%"></div>
              </div>
              ${suggestionsHtml}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderStudentClaims(evaluation) {
    // Update filter tabs styling
    const filterButtons = document.querySelectorAll("#claims-filter-tabs button");
    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === ui.claimsFilter;
      btn.className = active
        ? "px-2.5 py-1 rounded-md font-semibold bg-white text-indigo-700 shadow-sm"
        : "px-2.5 py-1 rounded-md font-semibold text-slate-600 hover:text-slate-900";
    });

    const filtered = evaluation.claims.filter(
      (c) => ui.claimsFilter === "all" || c.status === ui.claimsFilter
    );

    const listEl = getEl("student-claims-list");
    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="text-center py-10 px-4 border border-dashed border-slate-200 rounded-xl text-sm text-slate-500">
          No claims match this filter. Submit a certificate on the left or click <strong>Load Demo</strong>.
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((claim) => {
        const ptsText =
          claim.status === "approved"
            ? `<span class="text-lg font-extrabold text-emerald-700">${claim.countedPoints}</span><span class="text-xs text-slate-400"> / ${claim.rawPoints} raw</span>`
            : claim.status === "pending"
            ? `<span class="text-lg font-extrabold text-amber-600">+${claim.projectedPoints}</span><span class="text-xs text-slate-400"> est.</span>`
            : `<span class="text-lg font-extrabold text-rose-600">0</span><span class="text-xs text-slate-400"> pts</span>`;

        const reasonsHtml = claim.reasons
          .map((r) => `<li class="text-xs text-slate-600">${escapeHtml(r)}</li>`)
          .join("");

        const durWarnHtml = claim.durationWarning
          ? `<div class="text-xs text-amber-700 font-medium mt-1">⚠ ${escapeHtml(claim.durationWarning)}</div>`
          : "";

        const remarkHtml =
          claim.advisorRemark && claim.status !== "rejected"
            ? `<div class="text-xs text-slate-500 mt-1"><span class="font-semibold">Advisor note:</span> ${escapeHtml(
                claim.advisorRemark
              )}</div>`
            : "";

        return `
          <article class="border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition space-y-2.5 bg-white">
            <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-bold">Group ${escapeHtml(
                    claim.group
                  )}</span>
                  <h3 class="text-sm font-bold text-slate-900">${escapeHtml(claim.eventName)}</h3>
                  ${statusBadgeHtml(claim.status)}
                </div>
                <p class="text-xs text-slate-500">
                  ${escapeHtml(claim.activityName)} • <span class="font-medium text-slate-700">${escapeHtml(
          claim.levelLabel
        )}</span>
                  ${claim.date ? ` • ${escapeHtml(claim.date)}` : ""}
                  ${claim.durationHours ? ` • ${escapeHtml(claim.durationHours)} hrs` : ""}
                </p>
              </div>
              <div class="text-left sm:text-right shrink-0">
                ${ptsText}
              </div>
            </div>

            <div class="bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
              <ul class="list-disc list-inside space-y-0.5">${reasonsHtml}</ul>
              ${durWarnHtml}
              ${remarkHtml}
            </div>

            <div class="flex items-center justify-between pt-1 text-xs">
              <button data-action="view-proof" data-id="${escapeHtml(
                claim.id
              )}" type="button" class="text-indigo-600 hover:text-indigo-800 font-semibold">
                View Proof (${escapeHtml(claim.fileName || "metadata")})
              </button>
              <button data-action="delete-claim" data-id="${escapeHtml(
                claim.id
              )}" type="button" class="text-rose-600 hover:text-rose-800 font-medium">
                Delete
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderAdvisorWorkspace(evaluation) {
    const ordered = evaluation.claims.slice().sort((a, b) => {
      const rank = { pending: 0, approved: 1, rejected: 2 };
      return (rank[a.status] ?? 3) - (rank[b.status] ?? 3);
    });

    getEl("queue-count-label").textContent = `${evaluation.totals.pendingCount} pending / ${ordered.length} total`;

    const queueEl = getEl("advisor-queue-list");
    if (ordered.length === 0) {
      queueEl.innerHTML = '<p class="text-xs text-slate-500 py-6 text-center">No claims in queue.</p>';
      getEl("advisor-detail-pane").innerHTML =
        '<p class="text-sm text-slate-500 py-12 text-center">Claims submitted by students will appear here for side-by-side certificate verification.</p>';
      return;
    }

    if (!ui.selectedAdvisorId || !ordered.some((c) => c.id === ui.selectedAdvisorId)) {
      ui.selectedAdvisorId = ordered[0].id;
    }

    queueEl.innerHTML = ordered
      .map((c) => {
        const selected = c.id === ui.selectedAdvisorId;
        return `
          <button data-action="select-advisor-claim" data-id="${escapeHtml(c.id)}" type="button"
            class="w-full text-left p-3 rounded-xl border transition ${
              selected
                ? "border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500"
                : "border-slate-200 hover:bg-slate-50"
            }">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-900 truncate">${escapeHtml(c.eventName)}</span>
              ${statusBadgeHtml(c.status)}
            </div>
            <div class="text-[11px] text-slate-500 mt-1 flex justify-between">
              <span class="truncate">${escapeHtml(c.activityName)}</span>
              <span class="font-semibold text-slate-700 shrink-0 ml-2">Grp ${escapeHtml(c.group)} • ${c.rawPoints} pts</span>
            </div>
          </button>
        `;
      })
      .join("");

    const active = ordered.find((c) => c.id === ui.selectedAdvisorId);
    renderAdvisorDetail(active);
  }

  function renderAdvisorDetail(claim) {
    const pane = getEl("advisor-detail-pane");
    if (!claim) return;

    const proofChecklistHtml = (claim.proofRequired || [])
      .map((p) => `<li class="text-xs text-slate-600">✓ Verify: ${escapeHtml(p)}</li>`)
      .join("");

    const ruleChecksHtml = claim.reasons
      .map((r) => `<li class="text-xs text-slate-700">${escapeHtml(r)}</li>`)
      .join("");

    pane.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- Left: Certificate Proof -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Uploaded Proof</h3>
            <span class="text-[11px] text-slate-500 truncate max-w-[180px]">${escapeHtml(claim.fileName || "None")}</span>
          </div>
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 min-h-[260px] flex items-center justify-center">
            ${renderProofContent(claim, false)}
          </div>
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
            <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Required Proof Checklist</div>
            <ul class="space-y-0.5">${proofChecklistHtml || '<li class="text-xs text-slate-500">Certificate</li>'}</ul>
          </div>
        </div>

        <!-- Right: Claimed Fields, Rule Checks & Advisor Decision -->
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wide text-indigo-600">Group ${escapeHtml(claim.group)}</span>
              <h3 class="text-base font-bold text-slate-900">${escapeHtml(claim.eventName)}</h3>
              <p class="text-xs text-slate-500">${escapeHtml(claim.activityName)} — ${escapeHtml(claim.levelLabel)}</p>
            </div>
            ${statusBadgeHtml(claim.status)}
          </div>

          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-lg bg-slate-50 border border-slate-200 p-2">
              <div class="text-[10px] text-slate-500 uppercase">Date</div>
              <div class="text-xs font-bold text-slate-800 mt-0.5">${escapeHtml(claim.date || "—")}</div>
            </div>
            <div class="rounded-lg bg-slate-50 border border-slate-200 p-2">
              <div class="text-[10px] text-slate-500 uppercase">Duration</div>
              <div class="text-xs font-bold text-slate-800 mt-0.5">${claim.durationHours ? `${escapeHtml(claim.durationHours)} hrs` : "—"}</div>
            </div>
            <div class="rounded-lg bg-indigo-50 border border-indigo-200 p-2">
              <div class="text-[10px] text-indigo-700 uppercase">Rule Score</div>
              <div class="text-xs font-extrabold text-indigo-900 mt-0.5">${
                claim.status === "approved" ? claim.countedPoints : claim.projectedPoints
              } pts</div>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Automated Rule Engine Checks</div>
            ${
              claim.durationWarning
                ? `<div class="text-xs text-amber-800 bg-amber-100/70 border border-amber-200 rounded px-2 py-1 font-medium">⚠ ${escapeHtml(
                    claim.durationWarning
                  )}</div>`
                : '<div class="text-xs text-emerald-700 font-medium">✓ Duration check passed.</div>'
            }
            <ul class="list-disc list-inside space-y-0.5">${ruleChecksHtml}</ul>
          </div>

          <div class="space-y-3 pt-2 border-t border-slate-200">
            <div>
              <label for="advisor-adjust-pts" class="block text-xs font-semibold text-slate-700 mb-1">
                Points Override (leave blank to use rule default: ${claim.rawPoints} pts)
              </label>
              <input id="advisor-adjust-pts" type="number" min="0" step="1" value="${
                claim.advisorAdjustedPoints !== null && claim.advisorAdjustedPoints !== undefined
                  ? escapeHtml(claim.advisorAdjustedPoints)
                  : ""
              }" placeholder="${claim.rawPoints}" class="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div>
              <label for="advisor-remark-input" class="block text-xs font-semibold text-slate-700 mb-1">Advisor Remark</label>
              <textarea id="advisor-remark-input" rows="2" placeholder="e.g. Verified sign-off / Rejected: missing event date" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500">${escapeHtml(
                claim.advisorRemark || ""
              )}</textarea>
            </div>

            <div class="flex flex-wrap gap-2">
              <button data-action="advisor-decide" data-decision="approved" data-id="${escapeHtml(
                claim.id
              )}" type="button" class="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition">
                Approve
              </button>
              <button data-action="advisor-decide" data-decision="rejected" data-id="${escapeHtml(
                claim.id
              )}" type="button" class="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition">
                Reject
              </button>
              <button data-action="advisor-decide" data-decision="pending" data-id="${escapeHtml(
                claim.id
              )}" type="button" class="py-2 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition">
                Reset Pending
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ---------- Audit Report Markup (Print & Preview Modal) ----------
  function renderAuditMarkup(evaluation, targetEl) {
    const t = evaluation.totals;
    const nowStr = new Date().toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });

    const groupRows = ["I", "II", "III"]
      .map((grpId) => {
        const g = evaluation.groups[grpId];
        const minDisplay = g.minRequired > 0 ? g.minRequired : "—";
        const statusText = g.minRequired > 0 ? (g.minMet ? "MET" : `SHORTFALL (-${g.remainingGap})`) : "TRACKED";
        return `
          <tr class="border-b border-slate-200">
            <td class="py-2 px-3 font-semibold">${escapeHtml(g.name)}</td>
            <td class="py-2 px-3 text-right font-bold">${g.approved}</td>
            <td class="py-2 px-3 text-right text-slate-600">${g.pendingContribution}</td>
            <td class="py-2 px-3 text-right text-slate-600">${minDisplay}</td>
            <td class="py-2 px-3 text-right text-slate-600">${g.cap}</td>
            <td class="py-2 px-3 text-right font-semibold ${g.minMet ? "text-emerald-700" : "text-rose-700"}">${statusText}</td>
          </tr>
        `;
      })
      .join("");

    const approvedList = evaluation.claims.filter((c) => c.status === "approved");
    const claimRows =
      approvedList.length > 0
        ? approvedList
            .map(
              (c, idx) => `
          <tr class="border-b border-slate-200 text-xs">
            <td class="py-2 px-2.5 text-slate-500">${idx + 1}</td>
            <td class="py-2 px-2.5 font-semibold text-slate-900">${escapeHtml(c.eventName)}</td>
            <td class="py-2 px-2.5 text-slate-700">${escapeHtml(c.activityName)} (${escapeHtml(c.levelLabel)})</td>
            <td class="py-2 px-2.5 text-center font-semibold">Grp ${escapeHtml(c.group)}</td>
            <td class="py-2 px-2.5 text-right font-bold">${c.countedPoints}</td>
            <td class="py-2 px-2.5 text-slate-600">${escapeHtml(c.reasons[0] || "")}</td>
          </tr>
        `
            )
            .join("")
        : `<tr><td colspan="6" class="py-4 text-center text-xs text-slate-500">No advisor-approved claims recorded yet.</td></tr>`;

    const gapSummary = ["I", "II", "III"]
      .filter((id) => evaluation.groups[id].remainingGap > 0)
      .map((id) => {
        const g = evaluation.groups[id];
        const topSug = g.suggestions.map((s) => `${s.name} (up to +${s.potentialGain})`).join(", ");
        return `<li class="text-xs text-slate-700"><strong>Group ${id}:</strong> Need ${g.remainingGap} more approved pts.${
          topSug ? ` Suggested: ${escapeHtml(topSug)}.` : ""
        }</li>`;
      })
      .join("");

    targetEl.innerHTML = `
      <div class="space-y-5 text-slate-900">
        <div class="flex items-start justify-between border-b-2 border-slate-800 pb-3">
          <div>
            <h2 class="text-lg font-extrabold tracking-tight">KTU Activity Points Audit Report</h2>
            <p class="text-xs text-slate-600">${escapeHtml(evaluation.scheme.name)} • ${escapeHtml(
      evaluation.category.label
    )}</p>
          </div>
          <div class="text-right text-xs">
            <div class="font-bold">Generated: ${escapeHtml(nowStr)}</div>
            <div class="font-semibold ${t.eligible ? "text-emerald-700" : "text-rose-700"}">
              Status: ${t.eligible ? "ELIGIBLE FOR PASS CREDITS" : `SHORTFALL (${t.remaining} PTS REMAINING)`}
            </div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
          <div><span class="text-slate-500">Student Name:</span> <strong class="block text-sm">${escapeHtml(
            state.studentName || "—"
          )}</strong></div>
          <div><span class="text-slate-500">Register No.:</span> <strong class="block text-sm">${escapeHtml(
            state.studentReg || "—"
          )}</strong></div>
          <div><span class="text-slate-500">Approved / Required:</span> <strong class="block text-sm">${t.approved} / ${
      t.required
    } pts</strong></div>
        </div>

        <div>
          <h3 class="text-xs font-bold uppercase tracking-wide text-slate-600 mb-2">1. Group-Wise Audit Summary</h3>
          <table class="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
            <thead class="bg-slate-100 text-slate-700">
              <tr>
                <th class="py-2 px-3 text-left">Group</th>
                <th class="py-2 px-3 text-right">Approved</th>
                <th class="py-2 px-3 text-right">Pending</th>
                <th class="py-2 px-3 text-right">Minimum</th>
                <th class="py-2 px-3 text-right">Group Cap</th>
                <th class="py-2 px-3 text-right">Audit Status</th>
              </tr>
            </thead>
            <tbody>${groupRows}</tbody>
          </table>
        </div>

        <div>
          <h3 class="text-xs font-bold uppercase tracking-wide text-slate-600 mb-2">2. Itemized Approved Claims (${
            approvedList.length
          })</h3>
          <table class="w-full border border-slate-200 rounded-lg overflow-hidden">
            <thead class="bg-slate-100 text-slate-700 text-[11px]">
              <tr>
                <th class="py-2 px-2.5 text-left">#</th>
                <th class="py-2 px-2.5 text-left">Event</th>
                <th class="py-2 px-2.5 text-left">Activity &amp; Level</th>
                <th class="py-2 px-2.5 text-center">Group</th>
                <th class="py-2 px-2.5 text-right">Counted</th>
                <th class="py-2 px-2.5 text-left">Rule Note</th>
              </tr>
            </thead>
            <tbody>${claimRows}</tbody>
          </table>
        </div>

        ${
          gapSummary
            ? `<div class="border border-amber-200 bg-amber-50 rounded-lg p-3 space-y-1">
                <div class="text-xs font-bold text-amber-900">3. Remaining Shortfalls &amp; Recommended Next Activities</div>
                <ul class="list-disc list-inside space-y-0.5">${gapSummary}</ul>
              </div>`
            : ""
        }

        <div class="pt-4 border-t border-slate-200 flex items-end justify-between text-[11px] text-slate-500">
          <div class="max-w-md">
            <strong>Disclaimer:</strong> Rule thresholds and activity caps must be verified against official KTU circulars. This tool assists calculation and review; physical/digital authenticity remains with the faculty advisor.
          </div>
          <div class="text-right pt-6">
            <div class="w-44 border-t border-slate-400 pt-1 font-semibold text-slate-700">Faculty Advisor Signature</div>
          </div>
        </div>
      </div>
    `;
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    getEl("input-student-name").addEventListener("input", (e) => {
      state.studentName = e.target.value;
      saveState();
    });
    getEl("input-student-reg").addEventListener("input", (e) => {
      state.studentReg = e.target.value;
      saveState();
    });

    getEl("select-scheme").addEventListener("change", (e) => {
      state.schemeId = e.target.value;
      populateCategories();
      saveState();
      render();
    });

    getEl("select-category").addEventListener("change", (e) => {
      state.categoryId = e.target.value;
      saveState();
      render();
    });

    getEl("btn-view-student").addEventListener("click", () => {
      ui.activeView = "student";
      renderViewToggle();
    });

    getEl("btn-view-advisor").addEventListener("click", () => {
      ui.activeView = "advisor";
      render();
    });

    getEl("btn-print-audit").addEventListener("click", () => window.print());
    getEl("btn-modal-print").addEventListener("click", () => window.print());

    getEl("btn-preview-audit").addEventListener("click", () => {
      const evaluation = evaluateClaims(state.claims, state.schemeId, state.categoryId);
      renderAuditMarkup(evaluation, getEl("audit-preview-modal-body"));
      getEl("audit-preview-modal").classList.remove("hidden");
    });

    getEl("btn-close-audit-modal").addEventListener("click", () => {
      getEl("audit-preview-modal").classList.add("hidden");
    });

    getEl("btn-close-proof-modal").addEventListener("click", () => {
      getEl("proof-modal").classList.add("hidden");
    });

    getEl("btn-load-demo").addEventListener("click", () => {
      state.claims = DEMO_CLAIMS.map((c) => ({ ...c }));
      state.studentName = "Ananya Nair";
      state.studentReg = "KTE24CS042";
      saveState();
      render();
    });

    getEl("btn-reset-all").addEventListener("click", () => {
      state.claims = [];
      ui.selectedAdvisorId = null;
      saveState();
      render();
    });

    // File upload + instant preview + keyword pre-fill
    getEl("claim-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const wrap = getEl("form-cert-preview-wrap");
      const body = getEl("form-cert-preview-body");
      getEl("form-cert-filename").textContent = file.name;
      wrap.classList.remove("hidden");

      const finishPreview = (dataUrl, isObjectUrl) => {
        ui.pendingUpload = {
          fileName: file.name,
          fileType: file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/png"),
          fileDataUrl: dataUrl,
          isObjectUrl
        };
        body.innerHTML = renderProofContent(ui.pendingUpload, true);
        getEl("file-size-note").textContent = isObjectUrl
          ? "Large file (>1.4 MB): previews in this session only."
          : "Certificate attached and stored locally for advisor review.";
        runAutoFill(file.name);
      };

      if (file.size <= MAX_PERSIST_BYTES) {
        const reader = new FileReader();
        reader.onload = () => finishPreview(reader.result, false);
        reader.readAsDataURL(file);
      } else {
        const objUrl = URL.createObjectURL(file);
        finishPreview(objUrl, true);
      }
    });

    getEl("btn-clear-file").addEventListener("click", () => {
      getEl("claim-file").value = "";
      ui.pendingUpload = null;
      getEl("form-cert-preview-wrap").classList.add("hidden");
      getEl("form-cert-preview-body").innerHTML = "";
    });

    getEl("btn-run-autofill").addEventListener("click", () => runAutoFill());
    getEl("claim-activity").addEventListener("change", populateLevels);
    ["claim-level", "claim-event-name", "claim-duration", "claim-date"].forEach((id) => {
      getEl(id).addEventListener("input", updateLiveRulePreview);
      getEl(id).addEventListener("change", updateLiveRulePreview);
    });

    // Submit Claim
    getEl("claim-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const eventName = getEl("claim-event-name").value.trim();
      if (!eventName) return;

      const durationRaw = getEl("claim-duration").value;
      const newClaim = {
        id: `claim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        eventName,
        activityId: getEl("claim-activity").value,
        level: getEl("claim-level").value,
        date: getEl("claim-date").value,
        durationHours: durationRaw === "" ? null : Number(durationRaw),
        fileName: ui.pendingUpload ? ui.pendingUpload.fileName : "Manual_Entry_No_File",
        fileType: ui.pendingUpload ? ui.pendingUpload.fileType : "none",
        fileDataUrl: ui.pendingUpload ? ui.pendingUpload.fileDataUrl : null,
        status: "pending",
        advisorAdjustedPoints: null,
        advisorRemark: "",
        submittedAt: new Date().toISOString()
      };

      state.claims.unshift(newClaim);
      ui.selectedAdvisorId = newClaim.id;
      saveState();

      // Reset form cleanly
      getEl("claim-form").reset();
      getEl("claim-date").value = new Date().toISOString().slice(0, 10);
      ui.pendingUpload = null;
      getEl("form-cert-preview-wrap").classList.add("hidden");
      getEl("autofill-badge-area").classList.add("hidden");
      populateLevels();
      render();
    });

    // Filter tabs
    getEl("claims-filter-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      ui.claimsFilter = btn.dataset.filter;
      const evaluation = evaluateClaims(state.claims, state.schemeId, state.categoryId);
      renderStudentClaims(evaluation);
    });

    // Delegated actions on claims list & advisor workspace
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const action = target.dataset.action;
      const id = target.dataset.id;

      if (action === "delete-claim") {
        state.claims = state.claims.filter((c) => c.id !== id);
        if (ui.selectedAdvisorId === id) ui.selectedAdvisorId = null;
        saveState();
        render();
      } else if (action === "view-proof") {
        const evaluation = evaluateClaims(state.claims, state.schemeId, state.categoryId);
        const claim = evaluation.claims.find((c) => c.id === id);
        if (!claim) return;
        getEl("proof-modal-title").textContent = claim.eventName;
        getEl("proof-modal-subtitle").textContent = `${claim.activityName} • ${claim.fileName || "No file"}`;
        getEl("proof-modal-body").innerHTML = renderProofContent(claim, false);
        getEl("proof-modal").classList.remove("hidden");
      } else if (action === "select-advisor-claim") {
        ui.selectedAdvisorId = id;
        const evaluation = evaluateClaims(state.claims, state.schemeId, state.categoryId);
        renderAdvisorWorkspace(evaluation);
      } else if (action === "advisor-decide") {
        const decision = target.dataset.decision;
        const idx = state.claims.findIndex((c) => c.id === id);
        if (idx === -1) return;

        const adjInput = getEl("advisor-adjust-pts");
        const remarkInput = getEl("advisor-remark-input");
        const adjVal = adjInput ? adjInput.value.trim() : "";

        state.claims[idx] = {
          ...state.claims[idx],
          status: decision,
          advisorAdjustedPoints: adjVal === "" ? null : Math.max(0, Number(adjVal)),
          advisorRemark: remarkInput ? remarkInput.value.trim() : ""
        };
        saveState();
        render();
      }
    });
  }

  // ---------- Bootstrap ----------
  function init() {
    populateSelectors();
    getEl("claim-date").value = new Date().toISOString().slice(0, 10);
    bindEvents();
    render();
    updateLiveRulePreview();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
