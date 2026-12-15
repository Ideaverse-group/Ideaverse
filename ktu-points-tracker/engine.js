/**
 * KTU Activity Points Tracker — Deterministic Rule Engine & Offline Keyword Pre-Fill
 *
 * Pure functions that work in both Browser (window.KTU_ENGINE) and Node.js (CommonJS).
 */
(function (root) {
  "use strict";

  const rulesApi =
    typeof require === "function" && typeof module !== "undefined"
      ? require("./rules.js")
      : root.KTU_RULES;

  function normalizeEventKey(eventName) {
    return String(eventName || "")
      .toLowerCase()
      .replace(/\b(participation|participated|winner|prize|certificate|cert)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/\s+/g, " ");
  }

  function getActivityMap(activities) {
    const map = {};
    (activities || []).forEach((act) => {
      map[act.id] = act;
    });
    return map;
  }

  function resolveBasePoints(claim, activity) {
    if (
      claim.advisorAdjustedPoints !== null &&
      claim.advisorAdjustedPoints !== undefined &&
      claim.advisorAdjustedPoints !== "" &&
      !Number.isNaN(Number(claim.advisorAdjustedPoints))
    ) {
      return Math.max(0, Number(claim.advisorAdjustedPoints));
    }
    if (!activity || !activity.levels) return 0;
    const lvl = activity.levels[claim.level];
    return lvl ? lvl.points : 0;
  }

  function runEvaluationPass(passClaims, activityMap, categoryConfig) {
    const resultById = {};
    const eventGroups = {};

    // Initialize records & group by normalized event for dedupe check
    passClaims.forEach((claim) => {
      const activity = activityMap[claim.activityId] || null;
      const basePoints = resolveBasePoints(claim, activity);
      const levelMeta = activity && activity.levels ? activity.levels[claim.level] : null;
      const durationHours =
        claim.durationHours !== null && claim.durationHours !== undefined && claim.durationHours !== ""
          ? Number(claim.durationHours)
          : null;

      let durationWarning = null;
      if (activity && activity.minDurationHours) {
        if (durationHours === null || Number.isNaN(durationHours)) {
          durationWarning = `Minimum ${activity.minDurationHours}h duration required (not entered).`;
        } else if (durationHours < activity.minDurationHours) {
          durationWarning = `Entered ${durationHours}h is below minimum ${activity.minDurationHours}h.`;
        }
      }

      const record = {
        id: claim.id,
        activity,
        group: activity ? activity.group : "II",
        levelLabel: levelMeta ? levelMeta.label : claim.level,
        basePoints,
        afterDedupePoints: basePoints,
        afterActivityCapPoints: basePoints,
        finalPoints: basePoints,
        dedupedOut: false,
        activityCapped: false,
        groupCapped: false,
        durationWarning,
        reasons: []
      };

      if (
        claim.advisorAdjustedPoints !== null &&
        claim.advisorAdjustedPoints !== undefined &&
        claim.advisorAdjustedPoints !== ""
      ) {
        record.reasons.push(`Advisor adjusted base points to ${basePoints} pts.`);
      }

      resultById[claim.id] = record;

      const enforcesSameEventDedupe =
        activity &&
        Array.isArray(activity.rules) &&
        (activity.rules.includes("no_participation_and_winner_same_event") ||
          activity.rules.includes("highest_level_only"));

      const normEvent = normalizeEventKey(claim.eventName);
      if (enforcesSameEventDedupe && normEvent) {
        const key = `${claim.activityId}::${normEvent}`;
        if (!eventGroups[key]) eventGroups[key] = [];
        eventGroups[key].push(claim);
      }
    });

    // Step 1: Same-event deduplication (keep highest-scoring claim, approved preferred on tie)
    Object.values(eventGroups).forEach((groupClaims) => {
      if (groupClaims.length <= 1) return;
      const sorted = groupClaims.slice().sort((a, b) => {
        const ra = resultById[a.id];
        const rb = resultById[b.id];
        if (rb.basePoints !== ra.basePoints) return rb.basePoints - ra.basePoints;
        if (a.status !== b.status) return a.status === "approved" ? -1 : 1;
        return String(a.submittedAt || "").localeCompare(String(b.submittedAt || ""));
      });

      const keeper = sorted[0];
      const keeperRec = resultById[keeper.id];
      for (let i = 1; i < sorted.length; i++) {
        const dup = sorted[i];
        const dupRec = resultById[dup.id];
        dupRec.dedupedOut = true;
        dupRec.afterDedupePoints = 0;
        dupRec.afterActivityCapPoints = 0;
        dupRec.finalPoints = 0;
        dupRec.reasons.push(
          `Excluded (0 pts): same-event rule keeps "${keeper.eventName}" (${keeperRec.levelLabel}, ${keeperRec.basePoints} pts) instead of double-counting.`
        );
      }
    });

    // Step 2 & 3: Order claims deterministically (approved before pending, chronological)
    const orderedClaims = passClaims.slice().sort((a, b) => {
      if (a.status !== b.status) return a.status === "approved" ? -1 : 1;
      return String(a.submittedAt || "").localeCompare(String(b.submittedAt || ""));
    });

    const usedByActivity = {};
    const usedByGroup = { I: 0, II: 0, III: 0 };

    orderedClaims.forEach((claim) => {
      const rec = resultById[claim.id];
      if (rec.dedupedOut) return;

      const activity = rec.activity;
      if (!activity) {
        rec.finalPoints = 0;
        rec.reasons.push("Unknown activity type in selected ruleset.");
        return;
      }

      // Per-activity max cap
      const usedAct = usedByActivity[activity.id] || 0;
      const actCap = typeof activity.maxCap === "number" ? activity.maxCap : Infinity;
      const actHeadroom = Math.max(0, actCap - usedAct);
      rec.afterActivityCapPoints = Math.min(rec.afterDedupePoints, actHeadroom);
      usedByActivity[activity.id] = usedAct + rec.afterActivityCapPoints;

      if (rec.afterActivityCapPoints < rec.afterDedupePoints) {
        rec.activityCapped = true;
        rec.reasons.push(
          `Activity cap applied (${activity.name}: max ${actCap} pts; ${rec.afterActivityCapPoints} of ${rec.afterDedupePoints} pts counted).`
        );
      }

      // Per-group cap
      const grpCfg = categoryConfig.groups[rec.group];
      const grpCap = grpCfg && typeof grpCfg.cap === "number" ? grpCfg.cap : Infinity;
      const usedGrp = usedByGroup[rec.group] || 0;
      const grpHeadroom = Math.max(0, grpCap - usedGrp);
      rec.finalPoints = Math.min(rec.afterActivityCapPoints, grpHeadroom);
      usedByGroup[rec.group] = usedGrp + rec.finalPoints;

      if (rec.finalPoints < rec.afterActivityCapPoints) {
        rec.groupCapped = true;
        rec.reasons.push(
          `Group ${rec.group} cap reached (max ${grpCap} pts; ${rec.finalPoints} of ${rec.afterActivityCapPoints} pts counted).`
        );
      }

      if (rec.reasons.length === 0) {
        rec.reasons.push(`Full ${rec.finalPoints} pts awarded under Group ${rec.group} (${activity.name}).`);
      }
    });

    return { resultById, usedByActivity, usedByGroup };
  }

  function suggestNextActivities(groupId, remainingGap, usedByActivity, activities) {
    if (remainingGap <= 0) return [];
    return (activities || [])
      .filter((act) => act.group === groupId)
      .map((act) => {
        const used = usedByActivity[act.id] || 0;
        const headroom = Math.max(0, (act.maxCap || 0) - used);
        const levelEntries = Object.values(act.levels || {});
        const maxSingle = levelEntries.reduce((m, l) => Math.max(m, l.points), 0);
        return {
          activityId: act.id,
          name: act.name,
          headroom,
          maxSingle,
          potentialGain: Math.min(remainingGap, headroom)
        };
      })
      .filter((item) => item.headroom > 0)
      .sort((a, b) => b.potentialGain - a.potentialGain || b.maxSingle - a.maxSingle)
      .slice(0, 3);
  }

  /**
   * Main pure rule engine entry point:
   * (claims, schemeId, categoryId) -> evaluated claims, per-group totals, gaps & recommendations.
   */
  function evaluateClaims(claims, schemeId, categoryId, customRules) {
    const schemes = (customRules && customRules.SCHEMES) || rulesApi.SCHEMES;
    const activities = (customRules && customRules.ACTIVITIES) || rulesApi.ACTIVITIES;

    const scheme = schemes[schemeId] || schemes["ktu-2024"];
    const categoryConfig =
      (scheme.categories && scheme.categories[categoryId]) || scheme.categories.regular;
    const activityMap = getActivityMap(activities);
    const list = Array.isArray(claims) ? claims : [];

    const approvedClaims = list.filter((c) => c.status === "approved");
    const activeClaims = list.filter((c) => c.status === "approved" || c.status === "pending");

    const officialPass = runEvaluationPass(approvedClaims, activityMap, categoryConfig);
    const projectedPass = runEvaluationPass(activeClaims, activityMap, categoryConfig);

    const evaluatedClaims = list.map((claim) => {
      const activity = activityMap[claim.activityId] || null;
      const levelMeta = activity && activity.levels ? activity.levels[claim.level] : null;
      const basePoints = resolveBasePoints(claim, activity);
      const off = officialPass.resultById[claim.id] || null;
      const proj = projectedPass.resultById[claim.id] || null;

      let countedPoints = 0;
      let projectedPoints = 0;
      let reasons = [];
      let durationWarning = null;
      let dedupedOut = false;
      let capped = false;

      if (claim.status === "rejected") {
        reasons = [
          claim.advisorRemark
            ? `Rejected by advisor: ${claim.advisorRemark}`
            : "Rejected by advisor (0 pts)."
        ];
      } else if (claim.status === "approved" && off) {
        countedPoints = off.finalPoints;
        projectedPoints = proj ? proj.finalPoints : off.finalPoints;
        reasons = off.reasons.slice();
        durationWarning = off.durationWarning;
        dedupedOut = off.dedupedOut;
        capped = off.activityCapped || off.groupCapped;
      } else if (claim.status === "pending" && proj) {
        countedPoints = 0;
        projectedPoints = proj.finalPoints;
        reasons = [`Pending advisor review (estimated +${proj.finalPoints} pts if approved).`].concat(
          proj.dedupedOut || proj.activityCapped || proj.groupCapped ? proj.reasons : []
        );
        durationWarning = proj.durationWarning;
        dedupedOut = proj.dedupedOut;
        capped = proj.activityCapped || proj.groupCapped;
      }

      return {
        ...claim,
        activityName: activity ? activity.name : claim.activityId,
        group: activity ? activity.group : "II",
        levelLabel: levelMeta ? levelMeta.label : claim.level,
        proofRequired: activity ? activity.proof : [],
        rawPoints: basePoints,
        countedPoints,
        projectedPoints,
        dedupedOut,
        capped,
        durationWarning,
        reasons
      };
    });

    const groups = {};
    let totalApproved = 0;
    let totalProjected = 0;
    let allGroupMinsMet = true;

    ["I", "II", "III"].forEach((grpId) => {
      const grpCfg = categoryConfig.groups[grpId];
      const approved = officialPass.usedByGroup[grpId] || 0;
      const projected = projectedPass.usedByGroup[grpId] || 0;
      const pendingContribution = Math.max(0, projected - approved);
      const minRequired = grpCfg.min || 0;
      const cap = grpCfg.cap || 0;
      const remainingGap = Math.max(0, minRequired - approved);
      const minMet = approved >= minRequired;
      if (!minMet) allGroupMinsMet = false;

      totalApproved += approved;
      totalProjected += projected;

      groups[grpId] = {
        id: grpId,
        name: grpCfg.name,
        approved,
        pendingContribution,
        projected,
        minRequired,
        cap,
        remainingGap,
        minMet,
        suggestions: suggestNextActivities(
          grpId,
          remainingGap > 0 ? remainingGap : Math.max(0, cap - approved),
          officialPass.usedByActivity,
          activities
        )
      };
    });

    const cappedTotalApproved = Math.min(totalApproved, categoryConfig.totalRequired);
    const cappedTotalProjected = Math.min(totalProjected, categoryConfig.totalRequired);
    const overallRemaining = Math.max(0, categoryConfig.totalRequired - cappedTotalApproved);
    const eligible = allGroupMinsMet && cappedTotalApproved >= categoryConfig.totalRequired;

    return {
      scheme,
      category: categoryConfig,
      claims: evaluatedClaims,
      groups,
      totals: {
        approved: cappedTotalApproved,
        projected: cappedTotalProjected,
        required: categoryConfig.totalRequired,
        remaining: overallRemaining,
        pendingCount: list.filter((c) => c.status === "pending").length,
        approvedCount: approvedClaims.length,
        rejectedCount: list.filter((c) => c.status === "rejected").length,
        allGroupMinsMet,
        eligible
      }
    };
  }

  /**
   * Offline heuristic keyword pre-fill from filename and/or pasted certificate text.
   * Purely saves typing; student must still confirm fields before submission.
   */
  function extractClaimHints(fileName, extraText, customActivities) {
    const activities = customActivities || rulesApi.ACTIVITIES;
    const raw = `${fileName || ""} ${extraText || ""}`.trim();
    const lower = raw.toLowerCase();
    const matchedKeywords = [];

    // 1. Detect activity type by keyword score
    let bestActivity = null;
    let bestScore = 0;

    activities.forEach((act) => {
      let score = 0;
      (act.keywords || []).forEach((kw) => {
        if (lower.includes(kw)) {
          score += kw.length > 4 ? 2 : 1;
          matchedKeywords.push(kw);
        }
      });
      if (score > bestScore) {
        bestScore = score;
        bestActivity = act;
      }
    });

    // 2. Detect level within matched activity
    let levelGuess = bestActivity ? Object.keys(bestActivity.levels)[0] : null;
    if (bestActivity) {
      const levels = bestActivity.levels;
      if (/\b(winner|first|1st|2nd|3rd|prize|gold|award)\b/.test(lower)) {
        if (levels.winner) levelGuess = "winner";
        else if (levels.state_winner) levelGuess = "state_winner";
        else if (levels.university_winner) levelGuess = "university_winner";
        matchedKeywords.push("winner/prize");
      } else if (/\b(finalist|shortlisted|top\s*\d+)\b/.test(lower) && levels.finalist) {
        levelGuess = "finalist";
        matchedKeywords.push("finalist");
      } else if (/\b(elite|silver|topper|gold)\b/.test(lower) && levels.elite_topper) {
        levelGuess = "elite_topper";
        matchedKeywords.push("elite/topper");
      } else if (/\b(chair|secretary|president|lead)\b/.test(lower) && levels.chair) {
        levelGuess = "chair";
        matchedKeywords.push("chair/lead");
      } else if (/\b(coordinator|convenor)\b/.test(lower) && levels.coordinator) {
        levelGuess = "coordinator";
        matchedKeywords.push("coordinator");
      } else if (/\b(national)\b/.test(lower)) {
        if (levels.national) levelGuess = "national";
        else if (levels.national_camp) levelGuess = "national_camp";
        else if (levels.national_conference) levelGuess = "national_conference";
        matchedKeywords.push("national");
      } else if (/\b(state)\b/.test(lower)) {
        if (levels.state) levelGuess = "state";
        else if (levels.state_winner) levelGuess = "state_winner";
        matchedKeywords.push("state");
      } else if (/\b(inter[- ]?zone|university)\b/.test(lower)) {
        if (levels.university_zone) levelGuess = "university_zone";
        else if (levels.university_winner) levelGuess = "university_winner";
        matchedKeywords.push("university/zone");
      }
    }

    // 3. Detect duration hours
    let durationHours = null;
    const durMatch = lower.match(/(\d{1,3})\s*(?:hours?|hrs?)\b/);
    if (durMatch) {
      durationHours = Number(durMatch[1]);
      matchedKeywords.push(`${durationHours} hrs`);
    } else {
      const weekMatch = lower.match(/(\d{1,2})\s*weeks?\b/);
      if (weekMatch) {
        durationHours = Number(weekMatch[1]) * 30;
        matchedKeywords.push(`${weekMatch[1]} weeks`);
      }
    }

    // 4. Detect ISO date (YYYY-MM-DD) or DD/MM/YYYY
    let dateGuess = null;
    const isoMatch = raw.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    if (isoMatch) {
      dateGuess = isoMatch[1];
    } else {
      const dmyMatch = raw.match(/\b(\d{2})[\/-](\d{2})[\/-](20\d{2})\b/);
      if (dmyMatch) {
        dateGuess = `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
      }
    }

    // 5. Clean event name guess from filename if provided
    let eventNameGuess = "";
    if (fileName) {
      eventNameGuess = fileName
        .replace(/\.[^.]+$/, "")
        .replace(/[_-]+/g, " ")
        .replace(/\b(cert|certificate|proof|scan|img|doc)\b/gi, "")
        .replace(/\s+/g, " ")
        .trim();
    }

    return {
      activityId: bestActivity ? bestActivity.id : null,
      level: levelGuess,
      durationHours,
      dateGuess,
      eventNameGuess,
      matchedKeywords: Array.from(new Set(matchedKeywords))
    };
  }

  const api = {
    normalizeEventKey,
    evaluateClaims,
    extractClaimHints,
    suggestNextActivities
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.KTU_ENGINE = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
