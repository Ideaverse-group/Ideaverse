# Activity Points Tracker: Hackathon Project Brief

**Problem:** Tracking mandatory university activity points across categories, group minimums and valid proof documents is confusing and manual for students and faculty advisors.

**Idea:** Students upload certificates. OCR (and optionally an LLM) pre-fills event type, level and duration. A rule engine validates against official rules. Advisors approve. An audit report shows the remaining points per group.

**Tags used below:** **[V]** verified from a source, **[H]** hypothesis, **[U]** unknown.

> Anchored on KTU (Kerala). If your university differs, replace the rules and keep the architecture.

---

## 1. Context

- **[V]** KTU's older scheme required 100 activity points for 2 pass/fail credits. They do not count toward CGPA but are mandatory for the degree. Source: https://icet.ac.in/details/151/ktu-general-information
- **[V, unofficial sources]** A 2024 scheme reportedly requires 120 points for regular students, with at least 40 in each of three groups. Lateral entry (90 total, 30 per group) and PwD (60 total, 20 per group) have lower totals. Sources: https://www.ktunotes.in/?p=28426 and https://entri.app/tools/ktu-activity-point-calculator/rules/
  - **Action:** verify against the official handbook. A college page links both the 2019 and 2024 documents: https://www.stisttvm.edu.in/pages/activity_points
- **[V]** The rules list activities, points per achievement level, required evidence and minimum durations. Example college copy of the rules: https://mace.ac.in/wp-content/uploads/2025/08/RULES_FOR_ASSIGNING_ACTIVITY_POINTS.pdf
- **[V]** Colleges consolidate points each semester and enter them on the KTU portal each academic year. Source: https://www.scribd.com/document/553557411/Activity-Points

## 2. Root causes

| Cause | Status |
|---|---|
| Two schemes coexist with different totals and minimums, so rules must be versioned by admission year | [V] (follows from sources above) |
| Rules include caps, highest-level-only and no double-counting (participation and winner for the same event), which are hard to apply by hand | [V] (entri rules page) |
| Students collect certificates haphazardly and discover shortfalls in the final year | [H] |
| Advisors verify by eye with no shared checklist, so interpretation is inconsistent | [H] |
| How colleges record points today (paper, Excel, ERP) | [U] |

## 3. Current workarounds

- **[V]** Online calculators such as Entri's track progress per group, but final points depend on committee verification. https://entri.app/tools/ktu-activity-point-calculator/
- **[H]** Excel sheets, paper files and WhatsApp groups.

## 4. Existing products and research

| Product / source | What it does | URL |
|---|---|---|
| Pointify (TinkerHub hackathon 2024) | Students upload certificates, it extracts event details and date, then calculates KTU points | https://tinkerhub.frappe.cloud/thack-24/9eed7ac6c5 |
| ScoreSheets (GitHub) | Calculates activity points from certificates for KTU colleges | https://github.com/henokjackson/ScoreSheets |
| Skillvine (GitHub) | Students upload and track certificates, faculty give rejection remarks, students resubmit | https://gh.r-mj.com/alvin1904/skillvine-client |
| VTU APTS app (Karnataka, news report) | Mandatory app to track participation, reportedly built because fake certificate submissions rose | https://newskarnataka.com/education/vtu-rolls-out-app-to-stop-fake-activity-certificates-by-students/20012026/ |
| AICTE activity tracking paper (IJCA 2025) | Progressive web app for activity point tracking under AICTE guidelines | https://ijcaonline.org/archives/volume186/number73/centralized-platform-for-aicte-activity-tracking-and-event-management-for-faculty-and-student-development-program/ |

**Not found:** reliable accuracy numbers for certificate OCR or LLM extraction. Do not cite any. Measure your own.

## 5. Gaps

- **[V]** "Upload certificate, get points" already exists, so OCR plus points alone will not stand out.
- **[H]** Possible differentiators: group-minimum audit report, advisor review workflow, explainable points ("why N points"), versioned rules per scheme.
- **[U]** Whether any existing tool is actually used in colleges or is only a demo.

## 6. Proposed solution: "Verify-first" tracker

Students upload and confirm. A rule engine does the math. Advisors approve. OCR only saves typing. Nothing is auto-approved.

### Flow

1. Student uploads a certificate (PDF or image) to Supabase Storage.
2. Extraction pre-fills event name, date, duration and level (Tesseract plus regex keywords such as "National", "State", "Participation", "Winner"; optional LLM for gaps).
3. Student confirms or edits the fields.
4. Rule engine maps the claim to an activity type and returns points (caps applied) with the reason.
5. Advisor queue shows the certificate beside the extracted fields and computed points. Advisor approves, rejects with a remark, or adjusts.
6. Audit report shows approved points per group against minimums, remaining points, and a suggested next activity. Export as PDF.

### Rule engine (core of the project)

Store rules in versioned JSON, one file per scheme. Values below are **placeholders**. Copy real values from the official handbook.

```json
{
  "scheme": "ktu-2024",
  "total_required": 120,
  "groups": {
    "I":   { "min": 40, "cap": 40 },
    "II":  { "min": 40, "cap": 40 },
    "III": { "min": 40, "cap": 40 }
  },
  "activities": [
    {
      "id": "hackathon_national",
      "group": "II",
      "levels": { "participation": 10, "winner": 30 },
      "max": 40,
      "proof": ["certificate"],
      "min_duration_hours": null
    }
  ],
  "rules": ["highest_level_only", "no_participation_and_winner_same_event"]
}
```

Write the engine as a small pure Python function (`claims -> points, per-group totals, gaps`) and unit-test it. Include tests for caps, highest-level-only and group minimums.

### Stack (beginner-friendly, no paid API)

- **Frontend:** Next.js with two views (student, advisor)
- **Backend and auth:** Supabase (Postgres, Storage, row-level security so students see only their own data)
- **Extraction service:** small Python FastAPI service running Tesseract. Start with the LLM off.
- **Tables:** `students`, `claims` (status, extracted fields, confirmed fields, file path), `reviews` (advisor, decision, remark)
- **LLM (optional):** Gemini API has a Free tier, but limits depend on tier and model. Check current numbers in AI Studio: https://ai.google.dev/gemini-api/docs/rate-limits. Design the app to work with the LLM turned off.

## 7. Three solution directions considered

1. **Faculty-first verification queue (chosen base).** Manual tagging, rule engine, advisor approval. OCR only pre-fills. No paid API.
2. **Hybrid extraction with human confirmation.** Tesseract, then regex, then optional LLM, then student confirms.
3. **Rule engine and audit report as the product.** Open versioned rule sets (2019, 2024), "what do I still need?" planner, explainable audit PDFs.

## 8. Build order (cut anything that does not fit)

1. Rule engine and tests: one scheme, about 15 activity types.
2. Manual claim form, advisor queue, audit report. This is already a usable product.
3. Tesseract pre-fill (only if time remains).
4. LLM fallback (only if time remains).

## 9. Action plan: what to do now

1. **Get the official rules (today).** Download the KTU 2024 and 2019 handbooks. Pick one scheme. Copy about 15 activity types into a spreadsheet: group, levels, points, caps, proof needed.
2. **Talk to real users (this week).** Interview 5 students and 2 advisors. Ask to see how an advisor tracks points now. Record what they say and do not invent evidence.
3. **Build the rule engine first.** Turn the spreadsheet into one JSON file. Write the Python function and 10 unit tests.
4. **Add the thin app around it.** Claim form, then advisor queue, then audit report. Tesseract pre-fill last.
5. **Split the work.** One person on rule engine and tests, one on Next.js and Supabase screens, one on interviews and collecting about 20 sample certificates to test OCR.
6. **Set a cut-off.** If there is no working audit report by the end of week 2, drop OCR entirely.

## 10. Questions for real users

**Students**
- Do you know your current points per group right now?
- When did you first learn about group minimums?
- Which certificates were rejected, and why?
- Where do you store your certificates?
- How many hours have you spent chasing proofs or signatures?

**Advisors**
- How many students do you verify, and how long does it take?
- What do you check: authenticity, duration, level?
- Which rules are ambiguous or disputed?
- Would you trust auto-extracted fields, and what would you need to see?
- What happens when a certificate is suspected fake?

**Both**
- What would make you stop using this tool?
- Is there an existing tool or portal you already use?

## 11. Honest limits (state these in your pitch)

- The tool assists verification. It does **not** prove a certificate is genuine. It flags missing fields and duplicate uploads, and leaves authenticity to the advisor.
- OCR accuracy is unmeasured. Test on about 20 real certificates and report your own result.
- Rules must be checked against the official handbook before showing to anyone.
- Several sources above are unofficial (calculators, notes sites, GitHub projects, news). Treat them as pointers, not authority.

## 12. Fact / hypothesis / unknown summary

| Verified | Hypotheses | Unknowns |
|---|---|---|
| 100-point scheme exists; 2024 scheme reportedly 120 with 40 per group | Students discover shortfalls late | How colleges track points today |
| Rules include caps and highest-level-only | Advisors apply rules inconsistently | Real usage of existing tools |
| Similar tools exist (Pointify, ScoreSheets, Skillvine) | Audit and workflow are the gap | OCR accuracy on real certificates |
| VTU reportedly mandated an app over fake-certificate concerns | Faculty will prefer a review queue to raw auto-scores | Willingness of advisors to adopt a new tool |
