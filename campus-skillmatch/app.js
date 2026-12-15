/**
 * Campus SkillMatch — Pure Frontend Controller (localStorage)
 */
(function () {
  "use strict";

  const STORAGE_KEY = "campus_skillmatch_v1";
  const MAX_CERT_BYTES = 1.2 * 1024 * 1024;

  const {
    ROLES,
    PROFICIENCY_LEVELS,
    INTERESTS,
    AVAILABILITY_OPTIONS,
    GOALS,
    DEFAULT_MY_PROFILE,
    SEED_STUDENTS,
    SEED_PROJECTS,
    SEED_REQUESTS
  } = window.SKILLMATCH_DATA;

  const { scoreCandidateForStudent, scoreCandidateForProject } = window.SKILLMATCH_MATCHER;

  let state = loadState();
  let ui = {
    activeTab: "teammates", // "teammates" | "projects" | "requests" | "profile"
    search: "",
    filterRole: "ALL",
    filterInterest: "ALL",
    filterAvailability: "ALL",
    complementaryOnly: false,
    filterProjectRole: "ALL",
    pendingRequestContext: null // { mode: "invite" | "join", targetStudentId, projectId }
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

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.myProfile && Array.isArray(parsed.students)) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to seeded state
    }
    return {
      myProfile: clone(DEFAULT_MY_PROFILE),
      students: clone(SEED_STUDENTS),
      projects: clone(SEED_PROJECTS),
      requests: clone(SEED_REQUESTS)
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Trim oversized uploaded certificate payloads if storage is full
      try {
        const slim = clone(state);
        slim.myProfile.certificates = (slim.myProfile.certificates || []).map((c) => ({
          ...c,
          fileDataUrl: c.fileDataUrl && c.fileDataUrl.length > 180000 ? null : c.fileDataUrl
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch (__) {
        // Ignore
      }
    }
  }

  function getEl(id) {
    return document.getElementById(id);
  }

  function goalLabel(goalId) {
    const found = GOALS.find((g) => g.id === goalId);
    return found ? found.label : goalId;
  }

  function availLabel(availId) {
    const found = AVAILABILITY_OPTIONS.find((a) => a.id === availId);
    return found ? found.label : availId;
  }

  function levelBadgeClass(level) {
    if (level === "advanced") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (level === "intermediate") return "bg-sky-50 text-sky-700 border-sky-200";
    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  function getMyOpenProjects() {
    return state.projects.filter((p) => p.ownerId === "me" && (p.neededRoles || []).length > 0);
  }

  function isConnectedWith(personId) {
    return state.requests.some(
      (r) =>
        r.status === "accepted" &&
        ((r.fromId === "me" && r.toId === personId) || (r.toId === "me" && r.fromId === personId))
    );
  }

  function buildResumeHtml(person, isSelf) {
    const unlocked = isSelf || isConnectedWith(person.id);
    const certs = Array.isArray(person.certificates) ? person.certificates : [];
    const highlights = Array.isArray(person.highlights) ? person.highlights : [];

    const skillsHtml = (person.skills || [])
      .map(
        (s) =>
          `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold ${levelBadgeClass(
            s.level
          )}">${escapeHtml(s.role)} <span class="opacity-75 font-normal">(${escapeHtml(s.level)})</span></span>`
      )
      .join("");

    const certsHtml =
      certs.length > 0
        ? certs
            .map((cert) => {
              let preview = "";
              if (cert.fileDataUrl && cert.fileType && cert.fileType.startsWith("image/")) {
                preview = `<img src="${cert.fileDataUrl}" alt="${escapeHtml(
                  cert.title
                )}" class="mt-2 max-h-36 rounded border border-slate-200 object-contain bg-white" />`;
              } else if (cert.fileDataUrl && cert.fileType === "application/pdf") {
                preview = `<iframe src="${cert.fileDataUrl}" title="${escapeHtml(
                  cert.title
                )}" class="mt-2 w-full h-36 rounded border border-slate-200 bg-white"></iframe>`;
              }
              return `
                <div class="border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="text-xs font-bold text-slate-900">${escapeHtml(cert.title)}</div>
                      <div class="text-[11px] text-slate-500">${escapeHtml(cert.issuer)}${
                cert.date ? ` • ${escapeHtml(cert.date)}` : ""
              }</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200 shrink-0">Certificate</span>
                  </div>
                  ${
                    cert.fileName
                      ? `<div class="text-[11px] text-slate-400 mt-1">Proof: ${escapeHtml(cert.fileName)}</div>`
                      : ""
                  }
                  ${preview}
                </div>
              `;
            })
            .join("")
        : `<p class="text-xs text-slate-400 italic">No optional certificates attached yet.</p>`;

    return `
      <div class="space-y-4">
        <div class="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-extrabold text-slate-900">${escapeHtml(person.name)}</h3>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">${escapeHtml(
                person.year
              )} • ${escapeHtml(person.branch || "Engineering")}</span>
            </div>
            <p class="text-xs font-medium text-teal-700 mt-0.5">${escapeHtml(person.headline || "")}</p>
          </div>
          ${
            person.portfolioUrl
              ? `<a href="${escapeHtml(
                  person.portfolioUrl
                )}" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-sky-700 hover:underline shrink-0">Portfolio / GitHub ↗</a>`
              : ""
          }
        </div>

        <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(person.bio || "No summary added.")}</p>

        <div class="space-y-1.5">
          <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Skills &amp; Proficiency</div>
          <div class="flex flex-wrap gap-1.5">${skillsHtml || '<span class="text-xs text-slate-400">None listed</span>'}</div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <div class="text-[10px] font-bold uppercase text-slate-400">Interests</div>
            <div class="mt-1 font-medium text-slate-700">${escapeHtml((person.interests || []).join(", ") || "—")}</div>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <div class="text-[10px] font-bold uppercase text-slate-400">Availability</div>
            <div class="mt-1 font-medium text-slate-700">${escapeHtml(
              (person.availability || []).map(availLabel).join(", ") || "—"
            )}</div>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <div class="text-[10px] font-bold uppercase text-slate-400">Goal</div>
            <div class="mt-1 font-medium text-slate-700">${escapeHtml(goalLabel(person.goal))}</div>
          </div>
        </div>

        ${
          highlights.length > 0
            ? `<div class="space-y-1">
                <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Experience &amp; Project Highlights</div>
                <ul class="list-disc list-inside space-y-0.5 text-xs text-slate-700">
                  ${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
                </ul>
              </div>`
            : ""
        }

        <div class="space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Optional Certificates (${
            certs.length
          })</div>
          <div class="space-y-2">${certsHtml}</div>
        </div>

        <div class="rounded-xl p-3 text-xs border ${
          unlocked
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : "bg-slate-50 border-slate-200 text-slate-600"
        }">
          <span class="font-bold">Contact Handle:</span>
          ${
            unlocked
              ? `<span class="font-mono ml-1">${escapeHtml(person.contactHandle || "Not provided")}</span>`
              : "Hidden until a team invite or join request is accepted."
          }
        </div>
      </div>
    `;
  }

  // ---------- Populate Static Selectors & Checkboxes ----------
  function populateControls() {
    getEl("filter-role").innerHTML =
      '<option value="ALL">All Skills / Roles</option>' +
      ROLES.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join("");

    getEl("filter-interest").innerHTML =
      '<option value="ALL">All Interests</option>' +
      INTERESTS.map((i) => `<option value="${escapeHtml(i)}">${escapeHtml(i)}</option>`).join("");

    getEl("filter-availability").innerHTML =
      '<option value="ALL">Any Availability</option>' +
      AVAILABILITY_OPTIONS.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.label)}</option>`).join("");

    getEl("filter-project-role").innerHTML =
      '<option value="ALL">Filter by Missing Role (All)</option>' +
      ROLES.map((r) => `<option value="${escapeHtml(r)}">Needs: ${escapeHtml(r)}</option>`).join("");

    getEl("proj-goal").innerHTML = GOALS.map(
      (g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.label)}</option>`
    ).join("");
    getEl("proj-avail").innerHTML = AVAILABILITY_OPTIONS.map(
      (a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.label)}</option>`
    ).join("");

    getEl("proj-filled-roles").innerHTML = ROLES.map(
      (r) => `
      <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] cursor-pointer">
        <input type="checkbox" name="proj-filled" value="${escapeHtml(r)}" class="rounded text-teal-600" />
        <span>${escapeHtml(r)}</span>
      </label>`
    ).join("");

    getEl("proj-needed-roles").innerHTML = ROLES.map(
      (r) => `
      <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-amber-200 bg-amber-50/50 text-[11px] cursor-pointer">
        <input type="checkbox" name="proj-needed" value="${escapeHtml(r)}" class="rounded text-amber-600" />
        <span>${escapeHtml(r)}</span>
      </label>`
    ).join("");

    getEl("proj-interests").innerHTML = INTERESTS.map(
      (i) => `
      <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] cursor-pointer">
        <input type="checkbox" name="proj-interest" value="${escapeHtml(i)}" class="rounded text-teal-600" />
        <span>${escapeHtml(i)}</span>
      </label>`
    ).join("");

    getEl("add-skill-role").innerHTML = ROLES.map(
      (r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`
    ).join("");
    getEl("add-skill-level").innerHTML = PROFICIENCY_LEVELS.map(
      (l) => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.label)}</option>`
    ).join("");

    getEl("prof-goal").innerHTML = GOALS.map(
      (g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.label)}</option>`
    ).join("");
  }

  // ---------- Render Sections ----------
  function render() {
    renderNavAndBar();
    renderTeammatesTab();
    renderProjectsTab();
    renderRequestsTab();
    renderProfileTab();
  }

  function renderNavAndBar() {
    const pendingIncoming = state.requests.filter((r) => r.toId === "me" && r.status === "pending").length;
    getEl("nav-projects-count").textContent = String(state.projects.length);
    getEl("nav-requests-badge").textContent = String(pendingIncoming);

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === ui.activeTab;
      btn.className = active
        ? "tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-teal-700 shadow-sm transition"
        : "tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition";
    });

    ["teammates", "projects", "requests", "profile"].forEach((tab) => {
      const el = getEl(`tab-${tab}`);
      if (tab === ui.activeTab) el.classList.remove("hidden");
      else el.classList.add("hidden");
    });

    const me = state.myProfile;
    const mySkills = (me.skills || []).map((s) => `${s.role} (${s.level})`).join(", ") || "No skills set";
    const myCertCount = (me.certificates || []).length;

    getEl("active-user-bar").innerHTML = `
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-bold">Signed in locally as ${escapeHtml(
          me.name
        )} (${escapeHtml(me.year)})</span>
        <span class="text-slate-600"><strong>Your Skills:</strong> ${escapeHtml(mySkills)}</span>
        <span class="text-slate-400">•</span>
        <span class="text-slate-600"><strong>Certificates:</strong> ${myCertCount}</span>
      </div>
      <button data-action="switch-tab" data-tab="profile" type="button" class="text-xs font-semibold text-teal-700 hover:underline shrink-0">
        Edit Resume &amp; Certificates →
      </button>
    `;
  }

  function renderTeammatesTab() {
    const me = state.myProfile;
    const myOpenProjects = getMyOpenProjects();
    const q = ui.search.toLowerCase().trim();

    const scored = state.students
      .map((stu) => ({
        student: stu,
        match: scoreCandidateForStudent(me, stu, myOpenProjects)
      }))
      .filter(({ student, match }) => {
        if (ui.filterRole !== "ALL" && !(student.skills || []).some((s) => s.role === ui.filterRole)) {
          return false;
        }
        if (ui.filterInterest !== "ALL" && !(student.interests || []).includes(ui.filterInterest)) {
          return false;
        }
        if (
          ui.filterAvailability !== "ALL" &&
          !(student.availability || []).includes(ui.filterAvailability)
        ) {
          return false;
        }
        if (ui.complementaryOnly && match.complementaryRoles.length === 0) {
          return false;
        }
        if (q) {
          const hay = `${student.name} ${student.headline} ${student.bio} ${(student.skills || [])
            .map((s) => s.role)
            .join(" ")} ${(student.interests || []).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.match.totalScore - a.match.totalScore);

    getEl("teammates-count-label").textContent = `Showing ${scored.length} of ${state.students.length} campus students ranked by complementary fit`;

    const grid = getEl("teammates-grid");
    if (scored.length === 0) {
      grid.innerHTML =
        '<div class="col-span-full bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-sm text-slate-500">No students match the current filters. Try clearing one filter.</div>';
      return;
    }

    grid.innerHTML = scored
      .map(({ student, match }) => {
        const connected = isConnectedWith(student.id);
        const pendingInvite = state.requests.some(
          (r) => r.fromId === "me" && r.toId === student.id && r.status === "pending"
        );
        const certCount = (student.certificates || []).length;

        const skillsHtml = (student.skills || [])
          .map((s) => {
            const isComp = match.complementaryRoles.includes(s.role);
            return `<span class="px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
              isComp ? "bg-teal-50 text-teal-800 border-teal-200" : "bg-slate-100 text-slate-600 border-slate-200"
            }">${isComp ? "+ " : ""}${escapeHtml(s.role)} (${escapeHtml(s.level)})</span>`;
          })
          .join("");

        return `
          <article class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3 hover:border-teal-300 transition">
            <div class="space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <h3 class="text-sm font-bold text-slate-900">${escapeHtml(student.name)}</h3>
                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">${escapeHtml(
                      student.year
                    )}</span>
                    ${
                      certCount > 0
                        ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">${certCount} cert${
                            certCount > 1 ? "s" : ""
                          }</span>`
                        : ""
                    }
                  </div>
                  <p class="text-xs text-slate-500 mt-0.5 line-clamp-2">${escapeHtml(student.headline)}</p>
                </div>
                <div class="text-right shrink-0">
                  <div class="px-2.5 py-1 rounded-xl font-extrabold text-sm ${
                    match.totalScore >= 75
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }">${match.totalScore}%</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">Match</div>
                </div>
              </div>

              <div class="flex flex-wrap gap-1">${skillsHtml}</div>

              <!-- Transparent Score Breakdown -->
              <div class="bg-slate-50 border border-slate-100 rounded-xl p-2.5 space-y-1.5">
                <div class="grid grid-cols-4 gap-1 text-center text-[10px]">
                  <div class="bg-white rounded p-1 border border-slate-200"><span class="text-slate-400 block">S (40%)</span><strong>${match.breakdown.S}</strong></div>
                  <div class="bg-white rounded p-1 border border-slate-200"><span class="text-slate-400 block">I (25%)</span><strong>${match.breakdown.I}</strong></div>
                  <div class="bg-white rounded p-1 border border-slate-200"><span class="text-slate-400 block">A (20%)</span><strong>${match.breakdown.A}</strong></div>
                  <div class="bg-white rounded p-1 border border-slate-200"><span class="text-slate-400 block">G (15%)</span><strong>${match.breakdown.G}</strong></div>
                </div>
                <ul class="text-[11px] text-slate-600 space-y-0.5">
                  ${match.reasons
                    .slice(0, 3)
                    .map((r) => `<li>• ${escapeHtml(r)}</li>`)
                    .join("")}
                </ul>
              </div>
            </div>

            <div class="flex items-center gap-2 pt-1 border-t border-slate-100">
              <button data-action="view-resume" data-id="${escapeHtml(
                student.id
              )}" type="button" class="flex-1 py-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition">
                View Resume
              </button>
              ${
                connected
                  ? `<span class="flex-1 py-1.5 px-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold text-center">Connected ✓</span>`
                  : pendingInvite
                  ? `<span class="flex-1 py-1.5 px-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold text-center">Invite Pending</span>`
                  : `<button data-action="open-invite" data-id="${escapeHtml(
                      student.id
                    )}" type="button" class="flex-1 py-1.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition">
                      Invite to Team
                    </button>`
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderProjectsTab() {
    const filtered = state.projects.filter((p) => {
      if (ui.filterProjectRole === "ALL") return true;
      return (p.neededRoles || []).includes(ui.filterProjectRole);
    });

    const listEl = getEl("projects-list");
    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="col-span-full bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-sm text-slate-500">No projects currently need that role.</div>';
      return;
    }

    listEl.innerHTML = filtered
      .map((proj) => {
        const isMine = proj.ownerId === "me";
        const filledHtml = (proj.filledRoles || [])
          .map(
            (r) =>
              `<span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">✓ ${escapeHtml(
                r
              )}</span>`
          )
          .join("");
        const neededHtml =
          (proj.neededRoles || []).length > 0
            ? proj.neededRoles
                .map(
                  (r) =>
                    `<span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">Needed: ${escapeHtml(
                      r
                    )}</span>`
                )
                .join("")
            : '<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">All Roles Filled</span>';

        const alreadyApplied = state.requests.some(
          (r) => r.fromId === "me" && r.projectId === proj.id && r.status !== "declined"
        );

        return `
          <article class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3">
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wide text-teal-700">${escapeHtml(
                    proj.eventName
                  )}</span>
                  <h3 class="text-sm font-bold text-slate-900 mt-0.5">${escapeHtml(proj.title)}</h3>
                  <p class="text-[11px] text-slate-500">Posted by ${escapeHtml(proj.ownerName)}${
          isMine ? " (You)" : ""
        } • ${escapeHtml(goalLabel(proj.goal))}</p>
                </div>
              </div>
              <p class="text-xs text-slate-600">${escapeHtml(proj.description)}</p>
              <div class="space-y-1.5 pt-1">
                <div class="flex flex-wrap gap-1">${filledHtml}</div>
                <div class="flex flex-wrap gap-1">${neededHtml}</div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <button data-action="find-missing-roles" data-id="${escapeHtml(
                proj.id
              )}" type="button" class="flex-1 py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition">
                Find Missing Teammates
              </button>
              ${
                !isMine && (proj.neededRoles || []).length > 0
                  ? alreadyApplied
                    ? `<span class="py-1.5 px-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">Requested</span>`
                    : `<button data-action="request-join-project" data-id="${escapeHtml(
                        proj.id
                      )}" type="button" class="py-1.5 px-3 rounded-xl border border-teal-600 text-teal-700 hover:bg-teal-50 text-xs font-semibold transition">
                        Request to Join
                      </button>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderRequestsTab() {
    const incoming = state.requests.filter((r) => r.toId === "me");
    const outgoing = state.requests.filter((r) => r.fromId === "me");
    const accepted = state.requests.filter(
      (r) => r.status === "accepted" && (r.fromId === "me" || r.toId === "me")
    );

    getEl("incoming-count-pill").textContent = `${
      incoming.filter((r) => r.status === "pending").length
    } pending`;

    const incEl = getEl("incoming-requests-list");
    incEl.innerHTML =
      incoming.length > 0
        ? incoming
            .map((req) => {
              const badge =
                req.status === "accepted"
                  ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Accepted</span>'
                  : req.status === "declined"
                  ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Declined</span>'
                  : '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Pending</span>';

              return `
                <div class="border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="text-xs font-bold text-slate-900">${escapeHtml(req.fromName)} → ${escapeHtml(
                req.projectTitle || "Team Collaboration"
              )}</div>
                      <div class="text-[11px] text-teal-700 font-semibold">Role: ${escapeHtml(
                        req.roleRequested
                      )}</div>
                    </div>
                    ${badge}
                  </div>
                  ${req.note ? `<p class="text-xs text-slate-600 bg-slate-50 rounded p-2">"${escapeHtml(req.note)}"</p>` : ""}
                  <div class="flex flex-wrap gap-2">
                    <button data-action="view-resume" data-id="${escapeHtml(
                      req.fromId
                    )}" type="button" class="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      View Resume
                    </button>
                    ${
                      req.status === "pending"
                        ? `
                      <button data-action="respond-request" data-decision="accepted" data-id="${escapeHtml(
                        req.id
                      )}" type="button" class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Accept</button>
                      <button data-action="respond-request" data-decision="declined" data-id="${escapeHtml(
                        req.id
                      )}" type="button" class="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold">Decline</button>
                    `
                        : ""
                    }
                  </div>
                </div>
              `;
            })
            .join("")
        : '<p class="text-xs text-slate-500 py-4 text-center">No incoming requests yet.</p>';

    const outEl = getEl("outgoing-requests-list");
    outEl.innerHTML =
      outgoing.length > 0
        ? outgoing
            .map((req) => {
              const badge =
                req.status === "accepted"
                  ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Accepted</span>'
                  : req.status === "declined"
                  ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Declined</span>'
                  : '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Awaiting Reply</span>';

              return `
                <div class="border border-slate-200 rounded-xl p-3 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="text-xs font-bold text-slate-900">To ${escapeHtml(req.toName)} • ${escapeHtml(
                req.projectTitle || "Team Invite"
              )}</div>
                      <div class="text-[11px] text-slate-500">Role: ${escapeHtml(req.roleRequested)}</div>
                    </div>
                    ${badge}
                  </div>
                  ${
                    req.status === "pending"
                      ? `<div class="flex flex-wrap gap-2">
                          <button data-action="respond-request" data-decision="accepted" data-id="${escapeHtml(
                            req.id
                          )}" type="button" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-semibold">
                            Simulate Teammate Accept
                          </button>
                          <button data-action="withdraw-request" data-id="${escapeHtml(
                            req.id
                          )}" type="button" class="px-2.5 py-1 rounded-lg text-[11px] text-rose-600 hover:underline">
                            Withdraw
                          </button>
                        </div>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")
        : '<p class="text-xs text-slate-500 py-4 text-center">You have not sent any invites or join requests yet.</p>';

    const connEl = getEl("connected-teams-list");
    connEl.innerHTML =
      accepted.length > 0
        ? accepted
            .map((req) => {
              const otherId = req.fromId === "me" ? req.toId : req.fromId;
              const other = state.students.find((s) => s.id === otherId);
              return `
                <div class="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs space-y-1">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-emerald-950">${escapeHtml(other ? other.name : req.toName)}</span>
                    <span class="text-[11px] font-semibold text-emerald-700">${escapeHtml(
                      req.roleRequested
                    )} • ${escapeHtml(req.projectTitle || "Team")}</span>
                  </div>
                  <div class="text-emerald-900">
                    <strong>Contact Unlocked:</strong>
                    <span class="font-mono">${escapeHtml(
                      other ? other.contactHandle : "Shared via college handle"
                    )}</span>
                  </div>
                </div>
              `;
            })
            .join("")
        : '<p class="text-xs text-emerald-800/70 py-2">Accept a request (or simulate an accept) to unlock teammate contact details.</p>';
  }

  function renderProfileTab() {
    const me = state.myProfile;
    getEl("prof-name").value = me.name || "";
    getEl("prof-year").value = me.year || "1st Year";
    getEl("prof-branch").value = me.branch || "";
    getEl("prof-headline").value = me.headline || "";
    getEl("prof-bio").value = me.bio || "";
    getEl("prof-goal").value = me.goal || "learn-build";
    getEl("prof-portfolio").value = me.portfolioUrl || "";
    getEl("prof-contact").value = me.contactHandle || "";
    getEl("prof-highlights").value = (me.highlights || []).join("\n");

    getEl("prof-skills-chips").innerHTML =
      (me.skills || []).length > 0
        ? me.skills
            .map(
              (s, idx) => `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${levelBadgeClass(
            s.level
          )}">
            ${escapeHtml(s.role)} (${escapeHtml(s.level)})
            <button data-action="remove-my-skill" data-idx="${idx}" type="button" class="ml-0.5 text-slate-500 hover:text-rose-700 font-bold" aria-label="Remove skill">×</button>
          </span>`
            )
            .join("")
        : '<span class="text-xs text-slate-400">Add at least 1 skill below.</span>';

    getEl("prof-interests-box").innerHTML = INTERESTS.map((i) => {
      const checked = (me.interests || []).includes(i);
      return `
        <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] cursor-pointer ${
          checked ? "bg-teal-50 border-teal-300 text-teal-800 font-semibold" : "bg-slate-50 border-slate-200"
        }">
          <input type="checkbox" name="my-interest" value="${escapeHtml(i)}" ${checked ? "checked" : ""} class="rounded text-teal-600" />
          <span>${escapeHtml(i)}</span>
        </label>`;
    }).join("");

    getEl("prof-avail-box").innerHTML = AVAILABILITY_OPTIONS.map((a) => {
      const checked = (me.availability || []).includes(a.id);
      return `
        <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] cursor-pointer ${
          checked ? "bg-teal-50 border-teal-300 text-teal-800 font-semibold" : "bg-slate-50 border-slate-200"
        }">
          <input type="checkbox" name="my-avail" value="${escapeHtml(a.id)}" ${checked ? "checked" : ""} class="rounded text-teal-600" />
          <span>${escapeHtml(a.label)}</span>
        </label>`;
    }).join("");

    const certs = me.certificates || [];
    getEl("my-certs-list").innerHTML =
      certs.length > 0
        ? certs
            .map(
              (c) => `
          <div class="flex items-center justify-between gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-white text-xs">
            <div>
              <span class="font-bold text-slate-800">${escapeHtml(c.title)}</span>
              <span class="text-slate-500"> • ${escapeHtml(c.issuer)}${c.date ? ` (${escapeHtml(c.date)})` : ""}</span>
            </div>
            <button data-action="remove-my-cert" data-id="${escapeHtml(
              c.id
            )}" type="button" class="text-rose-600 hover:underline font-medium shrink-0">Remove</button>
          </div>`
            )
            .join("")
        : '<p class="text-xs text-slate-400">No certificates attached.</p>';

    getEl("my-resume-preview").innerHTML = `
      <div class="text-[11px] font-bold uppercase tracking-wide text-teal-700 mb-3">Live Resume Card Preview (What Teammates See)</div>
      ${buildResumeHtml(me, true)}
    `;
  }

  // ---------- Modals ----------
  function openMissingRoleModal(projectId) {
    const proj = state.projects.find((p) => p.id === projectId);
    if (!proj) return;

    getEl("role-match-title").textContent = `Missing-Role Matches: ${proj.title}`;
    getEl("role-match-subtitle").textContent =
      (proj.neededRoles || []).length > 0
        ? `Ranked for needed roles: ${proj.neededRoles.join(", ")}`
        : "All roles filled — showing general compatibility.";

    const ranked = state.students
      .filter((s) => s.id !== proj.ownerId)
      .map((s) => ({ student: s, match: scoreCandidateForProject(proj, s) }))
      .sort((a, b) => b.match.totalScore - a.match.totalScore);

    getEl("role-match-body").innerHTML = ranked
      .map(({ student, match }) => {
        const matchedBadges = match.matchedRoles
          .map(
            (r) =>
              `<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">Fills: ${escapeHtml(
                r.role
              )} (${escapeHtml(r.level)})</span>`
          )
          .join("");

        return `
          <div class="border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div class="space-y-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-sm font-bold text-slate-900">${escapeHtml(student.name)}</span>
                <span class="text-[11px] text-slate-500">${escapeHtml(student.year)}</span>
                <span class="px-2 py-0.5 rounded-full text-xs font-extrabold ${
                  match.totalScore >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"
                }">${match.totalScore}%</span>
              </div>
              <div class="flex flex-wrap gap-1">${
                matchedBadges || '<span class="text-[11px] text-slate-400">No exact missing-role skill match</span>'
              }</div>
              <p class="text-[11px] text-slate-600">
                <span class="font-mono text-slate-500">[S:${match.breakdown.S} I:${match.breakdown.I} A:${match.breakdown.A} G:${match.breakdown.G}]</span>
                — ${escapeHtml(match.reasons.join(" • "))}
              </p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button data-action="view-resume" data-id="${escapeHtml(
                student.id
              )}" type="button" class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Resume</button>
              <button data-action="open-invite-for-project" data-student="${escapeHtml(
                student.id
              )}" data-project="${escapeHtml(
                proj.id
              )}" type="button" class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold">Invite</button>
            </div>
          </div>
        `;
      })
      .join("");

    getEl("role-match-modal").classList.remove("hidden");
  }

  function openRequestModal({ mode, targetStudentId, projectId }) {
    ui.pendingRequestContext = { mode, targetStudentId, projectId };
    const projSelect = getEl("req-project-select");
    const roleSelect = getEl("req-role-select");
    const infoBox = getEl("request-modal-target-info");

    if (mode === "invite") {
      const stu = state.students.find((s) => s.id === targetStudentId);
      if (!stu) return;
      getEl("request-modal-title").textContent = `Invite ${stu.name} to Team`;
      infoBox.innerHTML = `Inviting <strong>${escapeHtml(stu.name)}</strong> (${escapeHtml(
        (stu.skills || []).map((s) => s.role).join(", ")
      )}).`;

      const myProjects = state.projects.filter((p) => p.ownerId === "me");
      projSelect.innerHTML =
        myProjects
          .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.title)}</option>`)
          .join("") + '<option value="__general__">General Hackathon Team-Up (No project yet)</option>';
      if (projectId && myProjects.some((p) => p.id === projectId)) {
        projSelect.value = projectId;
      }

      const candidateRoles = (stu.skills || []).map((s) => s.role);
      const roleOptions = Array.from(new Set([...candidateRoles, ...ROLES]));
      roleSelect.innerHTML = roleOptions
        .map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`)
        .join("");
      getEl("request-modal-project-wrap").classList.remove("hidden");
    } else {
      const proj = state.projects.find((p) => p.id === projectId);
      if (!proj) return;
      getEl("request-modal-title").textContent = `Request to Join: ${proj.title}`;
      infoBox.innerHTML = `Applying to <strong>${escapeHtml(proj.ownerName)}</strong>'s project (${escapeHtml(
        proj.eventName
      )}).`;
      projSelect.innerHTML = `<option value="${escapeHtml(proj.id)}">${escapeHtml(proj.title)}</option>`;
      getEl("request-modal-project-wrap").classList.add("hidden");

      const roles = (proj.neededRoles || []).length > 0 ? proj.neededRoles : ROLES;
      roleSelect.innerHTML = roles
        .map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`)
        .join("");
    }

    getEl("req-note-input").value = "";
    getEl("request-modal").classList.remove("hidden");
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.activeTab = btn.dataset.tab;
        renderNavAndBar();
      });
    });

    getEl("btn-reset-demo").addEventListener("click", () => {
      state = {
        myProfile: clone(DEFAULT_MY_PROFILE),
        students: clone(SEED_STUDENTS),
        projects: clone(SEED_PROJECTS),
        requests: clone(SEED_REQUESTS)
      };
      saveState();
      render();
    });

    // Teammate filters
    getEl("filter-search").addEventListener("input", (e) => {
      ui.search = e.target.value;
      renderTeammatesTab();
    });
    getEl("filter-role").addEventListener("change", (e) => {
      ui.filterRole = e.target.value;
      renderTeammatesTab();
    });
    getEl("filter-interest").addEventListener("change", (e) => {
      ui.filterInterest = e.target.value;
      renderTeammatesTab();
    });
    getEl("filter-availability").addEventListener("change", (e) => {
      ui.filterAvailability = e.target.value;
      renderTeammatesTab();
    });
    getEl("filter-complementary-only").addEventListener("change", (e) => {
      ui.complementaryOnly = e.target.checked;
      renderTeammatesTab();
    });
    getEl("filter-project-role").addEventListener("change", (e) => {
      ui.filterProjectRole = e.target.value;
      renderProjectsTab();
    });

    // Create Project Post
    getEl("project-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = getEl("proj-title").value.trim();
      const eventName = getEl("proj-event").value.trim();
      const description = getEl("proj-desc").value.trim();
      if (!title || !eventName || !description) return;

      const filledRoles = Array.from(
        document.querySelectorAll('input[name="proj-filled"]:checked')
      ).map((el) => el.value);
      const neededRoles = Array.from(
        document.querySelectorAll('input[name="proj-needed"]:checked')
      ).map((el) => el.value);
      const interests = Array.from(
        document.querySelectorAll('input[name="proj-interest"]:checked')
      ).map((el) => el.value);

      const newProj = {
        id: `proj-${Date.now()}`,
        title,
        eventName,
        description,
        ownerId: "me",
        ownerName: state.myProfile.name,
        filledRoles,
        neededRoles: neededRoles.length > 0 ? neededRoles : ["UI/UX (Figma)"],
        interests: interests.length > 0 ? interests : state.myProfile.interests.slice(0, 2),
        availability: [getEl("proj-avail").value],
        goal: getEl("proj-goal").value,
        createdAt: new Date().toISOString()
      };

      state.projects.unshift(newProj);
      saveState();
      getEl("project-form").reset();
      render();
    });

    // Add Skill to My Profile
    getEl("btn-add-skill").addEventListener("click", () => {
      const role = getEl("add-skill-role").value;
      const level = getEl("add-skill-level").value;
      const existing = state.myProfile.skills.find((s) => s.role === role);
      if (existing) existing.level = level;
      else state.myProfile.skills.push({ role, level });
      saveState();
      render();
    });

    // Save My Profile
    getEl("profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.myProfile.name = getEl("prof-name").value.trim() || "Student";
      state.myProfile.year = getEl("prof-year").value;
      state.myProfile.branch = getEl("prof-branch").value.trim();
      state.myProfile.headline = getEl("prof-headline").value.trim();
      state.myProfile.bio = getEl("prof-bio").value.trim();
      state.myProfile.goal = getEl("prof-goal").value;
      state.myProfile.portfolioUrl = getEl("prof-portfolio").value.trim();
      state.myProfile.contactHandle = getEl("prof-contact").value.trim();
      state.myProfile.highlights = getEl("prof-highlights").value
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      state.myProfile.interests = Array.from(
        document.querySelectorAll('input[name="my-interest"]:checked')
      ).map((el) => el.value);
      state.myProfile.availability = Array.from(
        document.querySelectorAll('input[name="my-avail"]:checked')
      ).map((el) => el.value);

      // Update ownerName on projects created by me
      state.projects.forEach((p) => {
        if (p.ownerId === "me") p.ownerName = state.myProfile.name;
      });

      saveState();
      render();
      const badge = getEl("profile-saved-badge");
      badge.classList.remove("hidden");
      setTimeout(() => badge.classList.add("hidden"), 2000);
    });

    // Attach Optional Certificate
    getEl("cert-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = getEl("cert-title").value.trim();
      const issuer = getEl("cert-issuer").value.trim();
      if (!title || !issuer) return;

      const fileInput = getEl("cert-file");
      const file = fileInput.files && fileInput.files[0];

      const pushCert = (fileName, fileType, fileDataUrl) => {
        state.myProfile.certificates = state.myProfile.certificates || [];
        state.myProfile.certificates.push({
          id: `cert-${Date.now()}`,
          title,
          issuer,
          date: getEl("cert-date").value || "",
          fileName: fileName || "",
          fileType: fileType || "none",
          fileDataUrl: fileDataUrl || null
        });
        saveState();
        getEl("cert-form").reset();
        render();
      };

      if (!file) {
        pushCert("", "none", null);
      } else if (file.size <= MAX_CERT_BYTES) {
        const reader = new FileReader();
        reader.onload = () => pushCert(file.name, file.type, reader.result);
        reader.readAsDataURL(file);
      } else {
        pushCert(file.name, file.type, URL.createObjectURL(file));
      }
    });

    // Submit Request / Invite Modal
    getEl("request-modal-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const ctx = ui.pendingRequestContext;
      if (!ctx) return;

      const projVal = getEl("req-project-select").value;
      const roleRequested = getEl("req-role-select").value;
      const note = getEl("req-note-input").value.trim();

      if (ctx.mode === "invite") {
        const stu = state.students.find((s) => s.id === ctx.targetStudentId);
        const proj = state.projects.find((p) => p.id === projVal);
        state.requests.unshift({
          id: `req-${Date.now()}`,
          type: proj ? "invite_to_project" : "invite_to_team",
          projectId: proj ? proj.id : null,
          projectTitle: proj ? proj.title : "Hackathon Team Collaboration",
          roleRequested,
          fromId: "me",
          fromName: state.myProfile.name,
          toId: stu.id,
          toName: stu.name,
          note,
          status: "pending",
          createdAt: new Date().toISOString()
        });
      } else {
        const proj = state.projects.find((p) => p.id === ctx.projectId);
        state.requests.unshift({
          id: `req-${Date.now()}`,
          type: "join_project",
          projectId: proj.id,
          projectTitle: proj.title,
          roleRequested,
          fromId: "me",
          fromName: state.myProfile.name,
          toId: proj.ownerId,
          toName: proj.ownerName,
          note,
          status: "pending",
          createdAt: new Date().toISOString()
        });
      }

      saveState();
      getEl("request-modal").classList.add("hidden");
      render();
    });

    // Close modals
    getEl("btn-close-resume-modal").addEventListener("click", () =>
      getEl("resume-modal").classList.add("hidden")
    );
    getEl("btn-close-role-modal").addEventListener("click", () =>
      getEl("role-match-modal").classList.add("hidden")
    );
    getEl("btn-close-request-modal").addEventListener("click", () =>
      getEl("request-modal").classList.add("hidden")
    );

    // Delegated clicks
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const action = target.dataset.action;

      if (action === "switch-tab") {
        ui.activeTab = target.dataset.tab;
        renderNavAndBar();
      } else if (action === "view-resume") {
        const personId = target.dataset.id;
        const person =
          personId === "me"
            ? state.myProfile
            : state.students.find((s) => s.id === personId);
        if (!person) return;
        getEl("resume-modal-title").textContent = `${person.name} — Resume Profile`;
        getEl("resume-modal-body").innerHTML = buildResumeHtml(person, personId === "me");
        getEl("resume-modal").classList.remove("hidden");
      } else if (action === "open-invite") {
        openRequestModal({ mode: "invite", targetStudentId: target.dataset.id, projectId: null });
      } else if (action === "open-invite-for-project") {
        getEl("role-match-modal").classList.add("hidden");
        openRequestModal({
          mode: "invite",
          targetStudentId: target.dataset.student,
          projectId: target.dataset.project
        });
      } else if (action === "find-missing-roles") {
        openMissingRoleModal(target.dataset.id);
      } else if (action === "request-join-project") {
        openRequestModal({ mode: "join", targetStudentId: null, projectId: target.dataset.id });
      } else if (action === "respond-request") {
        const req = state.requests.find((r) => r.id === target.dataset.id);
        if (!req) return;
        req.status = target.dataset.decision;

        // If accepted on a project, mark that missing role as Filled
        if (req.status === "accepted" && req.projectId && req.roleRequested) {
          const proj = state.projects.find((p) => p.id === req.projectId);
          if (proj) {
            proj.neededRoles = (proj.neededRoles || []).filter((r) => r !== req.roleRequested);
            if (!proj.filledRoles.includes(req.roleRequested)) {
              proj.filledRoles.push(req.roleRequested);
            }
          }
        }
        saveState();
        render();
      } else if (action === "withdraw-request") {
        state.requests = state.requests.filter((r) => r.id !== target.dataset.id);
        saveState();
        render();
      } else if (action === "remove-my-skill") {
        const idx = Number(target.dataset.idx);
        state.myProfile.skills.splice(idx, 1);
        saveState();
        render();
      } else if (action === "remove-my-cert") {
        state.myProfile.certificates = (state.myProfile.certificates || []).filter(
          (c) => c.id !== target.dataset.id
        );
        saveState();
        render();
      }
    });
  }

  function init() {
    populateControls();
    bindEvents();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
