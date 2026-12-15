/**
 * Campus SkillMatch — Transparent Complementary Matching Engine
 * Implements: Score = 0.40S + 0.25I + 0.20A + 0.15G
 *   S = Complementary skill / missing-role fit (0-100)
 *   I = Shared interest overlap (0-100)
 *   A = Availability compatibility (0-100)
 *   G = Project goal alignment (0-100)
 */
(function (root) {
  "use strict";

  function computeInterestScore(targetInterests, candInterests) {
    const t = Array.isArray(targetInterests) ? targetInterests : [];
    const c = Array.isArray(candInterests) ? candInterests : [];
    const shared = t.filter((item) => c.includes(item));
    if (t.length === 0) return { score: 50, shared };
    const score = Math.min(100, Math.round((shared.length / t.length) * 100));
    return { score, shared };
  }

  function computeAvailabilityScore(targetAvail, candAvail) {
    const t = Array.isArray(targetAvail) ? targetAvail : [];
    const c = Array.isArray(candAvail) ? candAvail : [];
    const shared = t.filter((item) => c.includes(item));
    if (t.length === 0) return { score: 50, shared };
    const score = shared.length > 0 ? Math.min(100, Math.round((shared.length / t.length) * 100)) : 15;
    return { score, shared };
  }

  function computeGoalScore(targetGoal, candGoal) {
    if (!targetGoal || !candGoal) return 50;
    if (targetGoal === candGoal) return 100;
    const pair = [targetGoal, candGoal].sort().join("::");
    if (pair === "learn-build::mini-project" || pair === "learn-build::win-hackathon") {
      return 65;
    }
    return 30;
  }

  function levelWeight(level) {
    if (level === "advanced") return 1.0;
    if (level === "intermediate") return 0.9;
    return 0.75;
  }

  /**
   * Scores a candidate teammate relative to the current student's profile
   * (and optionally their open project missing roles).
   */
  function scoreCandidateForStudent(myProfile, candidate, myOpenProjects) {
    const myRoles = new Set((myProfile.skills || []).map((s) => s.role));
    const candSkills = candidate.skills || [];
    const complementary = candSkills.filter((s) => !myRoles.has(s.role));
    const overlapping = candSkills.filter((s) => myRoles.has(s.role));

    const myNeededRoles = new Set();
    (myOpenProjects || []).forEach((p) => {
      (p.neededRoles || []).forEach((r) => myNeededRoles.add(r));
    });
    const fillsMyProjectRole = candSkills
      .filter((s) => myNeededRoles.has(s.role))
      .map((s) => s.role);

    let S = 20;
    if (complementary.length === 1) S = 70;
    else if (complementary.length === 2) S = 90;
    else if (complementary.length >= 3) S = 100;

    if (complementary.some((s) => s.level === "intermediate" || s.level === "advanced")) {
      S = Math.min(100, S + 5);
    }
    if (fillsMyProjectRole.length > 0) {
      S = Math.min(100, S + 10);
    }

    const interestRes = computeInterestScore(myProfile.interests, candidate.interests);
    const availRes = computeAvailabilityScore(myProfile.availability, candidate.availability);
    const G = computeGoalScore(myProfile.goal, candidate.goal);

    const totalScore = Math.round(0.4 * S + 0.25 * interestRes.score + 0.2 * availRes.score + 0.15 * G);

    const reasons = [];
    if (fillsMyProjectRole.length > 0) {
      reasons.push(`Fills missing project role: ${fillsMyProjectRole.join(", ")}`);
    } else if (complementary.length > 0) {
      reasons.push(
        `Complementary skills you lack: ${complementary.map((s) => `${s.role} (${s.level})`).join(", ")}`
      );
    } else {
      reasons.push("Overlapping skills only (low role complementarity)");
    }

    if (interestRes.shared.length > 0) {
      reasons.push(`Shared interests: ${interestRes.shared.join(", ")}`);
    }
    if (availRes.shared.length > 0) {
      reasons.push(`Matching availability: ${availRes.shared.join(", ")}`);
    } else {
      reasons.push("Different availability window");
    }
    if (G === 100) {
      reasons.push("Exact project goal alignment");
    }

    return {
      totalScore,
      breakdown: {
        S,
        I: interestRes.score,
        A: availRes.score,
        G
      },
      complementaryRoles: complementary.map((s) => s.role),
      overlappingRoles: overlapping.map((s) => s.role),
      fillsMyProjectRole,
      sharedInterests: interestRes.shared,
      sharedAvailability: availRes.shared,
      reasons
    };
  }

  /**
   * Scores a candidate specifically against a project's needed (missing) roles.
   */
  function scoreCandidateForProject(project, candidate) {
    const needed = Array.isArray(project.neededRoles) ? project.neededRoles : [];
    const candSkills = candidate.skills || [];
    const matchedSkills = candSkills.filter((s) => needed.includes(s.role));

    let S = 10;
    if (needed.length === 0) {
      S = 50;
    } else if (matchedSkills.length > 0) {
      const coverageRatio = matchedSkills.length / needed.length;
      const avgQuality =
        matchedSkills.reduce((sum, s) => sum + levelWeight(s.level), 0) / matchedSkills.length;
      const qualityFactor = project.goal === "learn-build" ? Math.max(0.9, avgQuality) : avgQuality;
      // Reward filling at least one needed role strongly, and full coverage up to 100
      S = Math.min(100, Math.round((0.45 + 0.55 * coverageRatio) * 100 * qualityFactor));
    }

    const interestRes = computeInterestScore(project.interests, candidate.interests);
    const availRes = computeAvailabilityScore(project.availability, candidate.availability);
    const G = computeGoalScore(project.goal, candidate.goal);

    const totalScore = Math.round(0.4 * S + 0.25 * interestRes.score + 0.2 * availRes.score + 0.15 * G);

    const reasons = [];
    if (matchedSkills.length > 0) {
      reasons.push(
        `Fills missing role(s): ${matchedSkills.map((s) => `${s.role} (${s.level})`).join(", ")}`
      );
    } else {
      reasons.push("Does not cover currently needed project roles");
    }
    if (interestRes.shared.length > 0) {
      reasons.push(`Shared domains: ${interestRes.shared.join(", ")}`);
    }
    if (availRes.shared.length > 0) {
      reasons.push(`Available: ${availRes.shared.join(", ")}`);
    }
    if (G === 100) {
      reasons.push("Matches project goal");
    }

    return {
      totalScore,
      breakdown: {
        S,
        I: interestRes.score,
        A: availRes.score,
        G
      },
      matchedRoles: matchedSkills,
      sharedInterests: interestRes.shared,
      sharedAvailability: availRes.shared,
      reasons
    };
  }

  const api = {
    scoreCandidateForStudent,
    scoreCandidateForProject
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.SKILLMATCH_MATCHER = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
