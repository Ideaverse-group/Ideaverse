# hackathon

Unified pure-frontend **Campus Student Companion** and three standalone hackathon web apps built from research briefs, using `HTML`, `JavaScript`, Tailwind CSS CDN, and `localStorage` (zero backend or paid APIs).

## Included Modules

1. **Unified Landing Page (`index.html`, `hub.js`)**
   - Shared student context (`localStorage`) synced across all three tools, cross-module insights, and inline workspace switcher.
2. **KTU Activity Points Tracker (`ktu-points-tracker/`)**
   - Versioned `ktu-2024` / `ktu-2019` rule engine (`Regular`, `Lateral Entry`, `PwD`), duplicate same-event exclusion, group minimums & caps, offline keyword pre-fill, certificate preview, Student/Advisor review queue, and printable Audit PDF export.
3. **Campus SkillMatch (`campus-skillmatch/`)**
   - Resume-style profiles with optional certificates, weighted complementary and missing-role matching (`Score = 0.40S + 0.25I + 0.20A + 0.15G`), project posts, and team invite/accept requests.
4. **Smart Study Scheduler (`smart-study-scheduler/`)**
   - Day Scholar vs. Hosteller routine toggles, dynamic cancelled-lecture gap detection, deadline-weighted task fitting, missed-task rescheduling, and peer common-slot overlap with privacy mode.

## Quick Local Run

```powershell
python -m http.server 8768 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8768/` in your browser.
