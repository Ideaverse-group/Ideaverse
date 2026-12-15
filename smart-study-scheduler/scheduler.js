/**
 * Smart Study Scheduler — Pure Deterministic Gap, Task & Group Overlap Engine
 */
(function (root) {
  "use strict";

  function parseTimeToMinutes(hhmm) {
    const parts = String(hhmm || "00:00").split(":");
    const h = Number(parts[0]) || 0;
    const m = Number(parts[1]) || 0;
    return h * 60 + m;
  }

  function formatMinutes(totalMin) {
    const clamped = Math.max(0, Math.min(24 * 60, Math.round(totalMin)));
    const h24 = Math.floor(clamped / 60);
    const m = clamped % 60;
    const suffix = h24 >= 12 && h24 < 24 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  function formatDuration(mins) {
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h} hr` : `${h} hr ${m}m`;
  }

  /**
   * Subtracts active (non-cancelled) blocks from [dayStart, dayEnd]
   * and returns free gaps >= minGapMin.
   */
  function detectFreeGaps(blocks, dayStartStr, dayEndStr, minGapMin) {
    const minLen = typeof minGapMin === "number" ? minGapMin : 15;
    const dayStart = parseTimeToMinutes(dayStartStr || "07:00");
    const dayEnd = parseTimeToMinutes(dayEndStr || "22:00");

    const activeIntervals = (blocks || [])
      .filter((b) => !b.cancelled)
      .map((b) => ({
        start: Math.max(dayStart, parseTimeToMinutes(b.start)),
        end: Math.min(dayEnd, parseTimeToMinutes(b.end))
      }))
      .filter((iv) => iv.end > iv.start)
      .sort((a, b) => a.start - b.start);

    // Merge overlapping occupied intervals
    const merged = [];
    activeIntervals.forEach((iv) => {
      if (merged.length === 0 || iv.start > merged[merged.length - 1].end) {
        merged.push({ ...iv });
      } else {
        merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, iv.end);
      }
    });

    const gaps = [];
    let cursor = dayStart;
    merged.forEach((busy) => {
      if (busy.start > cursor) {
        const dur = busy.start - cursor;
        if (dur >= minLen) {
          gaps.push(buildGapObject(cursor, busy.start));
        }
      }
      cursor = Math.max(cursor, busy.end);
    });

    if (dayEnd > cursor) {
      const dur = dayEnd - cursor;
      if (dur >= minLen) {
        gaps.push(buildGapObject(cursor, dayEnd));
      }
    }

    return gaps;
  }

  function buildGapObject(startMin, endMin) {
    const duration = endMin - startMin;
    let gapType = "Deep-work block";
    if (duration <= 35) gapType = "Micro-gap";
    else if (duration <= 75) gapType = "Medium block";

    return {
      id: `gap-${startMin}-${endMin}`,
      startMin,
      endMin,
      startLabel: formatMinutes(startMin),
      endLabel: formatMinutes(endMin),
      duration,
      gapType
    };
  }

  function computeTaskUrgency(task, todayIso) {
    const prioWeights = { high: 60, medium: 35, low: 15 };
    const prioScore = prioWeights[task.priority] || 25;

    let daysLeft = 7;
    if (task.deadline) {
      const todayMs = new Date(`${todayIso}T00:00:00`).getTime();
      const dueMs = new Date(`${task.deadline}T00:00:00`).getTime();
      if (!Number.isNaN(todayMs) && !Number.isNaN(dueMs)) {
        daysLeft = Math.round((dueMs - todayMs) / 86400000);
      }
    }

    let deadlineScore = 0;
    if (daysLeft <= 0) deadlineScore = 65;
    else if (daysLeft === 1) deadlineScore = 50;
    else if (daysLeft === 2) deadlineScore = 35;
    else if (daysLeft === 3) deadlineScore = 22;
    else deadlineScore = Math.max(0, 18 - daysLeft * 2);

    const missedBoost = (task.missedCount || 0) * 25;
    return {
      urgencyScore: prioScore + deadlineScore + missedBoost,
      daysLeft
    };
  }

  /**
   * Matches pending tasks into detected free gaps using deadline urgency,
   * deep-block constraints, and skipped-gap rescheduling exclusions.
   */
  function scheduleTasksIntoGaps(tasks, gaps, todayIso) {
    const today = todayIso || new Date().toISOString().slice(0, 10);
    const pending = (tasks || [])
      .filter((t) => t.status === "pending")
      .map((t) => {
        const { urgencyScore, daysLeft } = computeTaskUrgency(t, today);
        return { ...t, urgencyScore, daysLeft };
      })
      .sort((a, b) => b.urgencyScore - a.urgencyScore || a.duration - b.duration);

    const gapState = (gaps || []).map((g) => ({
      gap: g,
      remaining: g.duration,
      cursorMin: g.startMin,
      assigned: []
    }));

    const unscheduledTasks = [];
    const scheduledTaskMap = {};

    pending.forEach((task) => {
      const skipped = new Set(task.skippedGaps || []);
      let placed = false;

      for (let i = 0; i < gapState.length; i++) {
        const slot = gapState[i];
        if (skipped.has(slot.gap.id)) continue;
        if (task.requiresDeepBlock && slot.gap.duration < 45) continue;

        if (task.duration <= slot.remaining) {
          const allocStart = slot.cursorMin;
          const allocEnd = allocStart + task.duration;
          const dueText =
            task.daysLeft <= 0
              ? "Due today/overdue"
              : task.daysLeft === 1
              ? "Due tomorrow"
              : `Due in ${task.daysLeft}d`;

          const reasonParts = [
            `${task.priority.toUpperCase()} priority`,
            dueText,
            `Fits ${slot.gap.gapType.toLowerCase()}`
          ];
          if (task.missedCount > 0) {
            reasonParts.unshift(`Rescheduled (${task.missedCount}x missed)`);
          }

          slot.assigned.push({
            ...task,
            allocStartMin: allocStart,
            allocEndMin: allocEnd,
            allocLabel: `${formatMinutes(allocStart)} – ${formatMinutes(allocEnd)}`,
            gapId: slot.gap.id,
            reason: reasonParts.join(" • ")
          });
          slot.cursorMin = allocEnd;
          slot.remaining -= task.duration;
          scheduledTaskMap[task.id] = slot.gap;
          placed = true;
          break;
        }
      }

      if (!placed) {
        unscheduledTasks.push(task);
      }
    });

    const totalFreeMinutes = (gaps || []).reduce((sum, g) => sum + g.duration, 0);
    const utilizedMinutes = gapState.reduce(
      (sum, s) => sum + (s.gap.duration - s.remaining),
      0
    );

    return {
      gapAssignments: gapState,
      unscheduledTasks,
      scheduledTaskMap,
      totalFreeMinutes,
      utilizedMinutes
    };
  }

  /**
   * Computes common overlapping free slots (>= minSlotMinutes) across myGaps and selected peers.
   */
  function findCommonGroupSlots(myGaps, selectedPeers, dayKey, minSlotMinutes) {
    const minLen = typeof minSlotMinutes === "number" ? minSlotMinutes : 30;
    let common = (myGaps || []).map((g) => ({ start: g.startMin, end: g.endMin }));

    (selectedPeers || []).forEach((peer) => {
      const peerBusy = (peer.busyByDay && peer.busyByDay[dayKey]) || [];
      const peerGaps = detectFreeGaps(peerBusy, peer.dayStart, peer.dayEnd, 15);

      const nextCommon = [];
      common.forEach((a) => {
        peerGaps.forEach((b) => {
          const s = Math.max(a.start, b.startMin);
          const e = Math.min(a.end, b.endMin);
          if (e - s >= minLen) {
            nextCommon.push({ start: s, end: e });
          }
        });
      });
      common = nextCommon;
    });

    return common
      .sort((a, b) => a.start - b.start)
      .map((iv) => ({
        id: `common-${iv.start}-${iv.end}`,
        startMin: iv.start,
        endMin: iv.end,
        duration: iv.end - iv.start,
        label: `${formatMinutes(iv.start)} – ${formatMinutes(iv.end)}`
      }));
  }

  const api = {
    parseTimeToMinutes,
    formatMinutes,
    formatDuration,
    detectFreeGaps,
    scheduleTasksIntoGaps,
    findCommonGroupSlots
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.SCHEDULER_ENGINE = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
