/**
 * KTU Activity Points Tracker — Versioned Rules & Sample Demo Data
 *
 * NOTE: Thresholds and point values for KTU 2024 and 2019 schemes are structured
 * placeholders derived from the project research brief. Verify exact point tables
 * against your official KTU academic handbook before official submission.
 */
(function (root) {
  "use strict";

  const SCHEMES = {
    "ktu-2024": {
      id: "ktu-2024",
      name: "KTU 2024 Scheme (Group Minimums)",
      shortName: "KTU 2024",
      note: "Requires minimum points in each of Groups I, II, and III (verify exact numbers with official 2024 handbook).",
      enforcesGroupMinimums: true,
      categories: {
        regular: {
          id: "regular",
          label: "Regular B.Tech",
          totalRequired: 120,
          groups: {
            I: { name: "Group I — National Initiatives & Leadership", min: 40, cap: 40 },
            II: { name: "Group II — Technical, Innovation & Entrepreneurship", min: 40, cap: 40 },
            III: { name: "Group III — Cultural, Sports & Community", min: 40, cap: 40 }
          }
        },
        lateral: {
          id: "lateral",
          label: "Lateral Entry",
          totalRequired: 90,
          groups: {
            I: { name: "Group I — National Initiatives & Leadership", min: 30, cap: 30 },
            II: { name: "Group II — Technical, Innovation & Entrepreneurship", min: 30, cap: 30 },
            III: { name: "Group III — Cultural, Sports & Community", min: 30, cap: 30 }
          }
        },
        pwd: {
          id: "pwd",
          label: "PwD Category",
          totalRequired: 60,
          groups: {
            I: { name: "Group I — National Initiatives & Leadership", min: 20, cap: 20 },
            II: { name: "Group II — Technical, Innovation & Entrepreneurship", min: 20, cap: 20 },
            III: { name: "Group III — Cultural, Sports & Community", min: 20, cap: 20 }
          }
        }
      }
    },
    "ktu-2019": {
      id: "ktu-2019",
      name: "KTU 2019 Scheme (100-Point Total)",
      shortName: "KTU 2019",
      note: "Legacy 100-point requirement for 2 pass/fail credits across categories without strict 40/40/40 group minimums.",
      enforcesGroupMinimums: false,
      categories: {
        regular: {
          id: "regular",
          label: "Regular B.Tech",
          totalRequired: 100,
          groups: {
            I: { name: "Group I — National Initiatives & Leadership", min: 0, cap: 100 },
            II: { name: "Group II — Technical, Innovation & Entrepreneurship", min: 0, cap: 100 },
            III: { name: "Group III — Cultural, Sports & Community", min: 0, cap: 100 }
          }
        },
        lateral: {
          id: "lateral",
          label: "Lateral Entry",
          totalRequired: 75,
          groups: {
            I: { name: "Group I — National Initiatives & Leadership", min: 0, cap: 75 },
            II: { name: "Group II — Technical, Innovation & Entrepreneurship", min: 0, cap: 75 },
            III: { name: "Group III — Cultural, Sports & Community", min: 0, cap: 75 }
          }
        },
        pwd: {
          id: "pwd",
          label: "PwD Category",
          totalRequired: 50,
          groups: {
            I: { name: "Group I — National Initiatives & Leadership", min: 0, cap: 50 },
            II: { name: "Group II — Technical, Innovation & Entrepreneurship", min: 0, cap: 50 },
            III: { name: "Group III — Cultural, Sports & Community", min: 0, cap: 50 }
          }
        }
      }
    }
  };

  const ACTIVITIES = [
    // Group I
    {
      id: "nss_ncc",
      name: "NSS / NCC Active Participation",
      group: "I",
      levels: {
        participation: { label: "Regular Volunteer / Cadets (2 yrs)", points: 30 },
        coordinator: { label: "Unit Leader / Senior Under Officer", points: 40 },
        national_camp: { label: "National / Republic Day Camp", points: 60 }
      },
      maxCap: 60,
      minDurationHours: 120,
      proof: ["Official NSS/NCC Certificate", "Program Officer Sign-off"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["nss", "ncc", "national service", "special camp", "republic day"]
    },
    {
      id: "club_leadership",
      name: "Professional Body / Club Leadership",
      group: "I",
      levels: {
        member: { label: "Active Core Member", points: 10 },
        coordinator: { label: "Coordinator / Joint Secretary", points: 20 },
        chair: { label: "Chairperson / Lead / Secretary", points: 30 }
      },
      maxCap: 30,
      minDurationHours: null,
      proof: ["Appointment Letter or Faculty Advisor Certificate"],
      rules: ["highest_level_only"],
      keywords: ["ieee", "iedc", "tinkerhub", "acm", "club", "chapter", "chair", "secretary", "lead"]
    },
    {
      id: "student_rep",
      name: "College Fest / Academic Committee Organizer",
      group: "I",
      levels: {
        volunteer: { label: "Event Volunteer", points: 10 },
        coordinator: { label: "Committee / Fest Coordinator", points: 20 }
      },
      maxCap: 20,
      minDurationHours: null,
      proof: ["Official College Certificate"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["volunteer", "fest", "committee", "organizer", "representative", "council"]
    },
    {
      id: "peer_mentoring",
      name: "Peer Tutoring / Remedial Mentoring",
      group: "I",
      levels: {
        mentor: { label: "Peer Mentor", points: 15 },
        lead_mentor: { label: "Lead Peer Mentor", points: 25 }
      },
      maxCap: 25,
      minDurationHours: 20,
      proof: ["Department Certificate", "Session Log"],
      rules: ["highest_level_only"],
      keywords: ["mentor", "tutor", "peer", "remedial", "bridge course"]
    },

    // Group II
    {
      id: "hackathon_national",
      name: "Hackathon / Ideathon / Design Sprint",
      group: "II",
      levels: {
        participation: { label: "Participation", points: 10 },
        finalist: { label: "State / National Finalist", points: 20 },
        winner: { label: "Winner / Top 3 Prize", points: 30 }
      },
      maxCap: 40,
      minDurationHours: 12,
      proof: ["Event Certificate", "Submission / Prize Proof"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["hackathon", "ideathon", "makeathon", "sih", "smart india", "tinkherhack", "sprint"]
    },
    {
      id: "paper_publication",
      name: "Technical Paper Presentation / Publication",
      group: "II",
      levels: {
        college: { label: "College / Inter-College Conference", points: 10 },
        national_conference: { label: "National Conference", points: 20 },
        indexed_journal: { label: "Peer-Reviewed / Indexed Journal", points: 30 }
      },
      maxCap: 40,
      minDurationHours: null,
      proof: ["Certificate / Published Paper Copy"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["paper", "conference", "journal", "publication", "ieee xplore", "research"]
    },
    {
      id: "mooc_nptel",
      name: "MOOC / NPTEL / Swayam Certification",
      group: "II",
      levels: {
        completed: { label: "Course Passed", points: 15 },
        elite_topper: { label: "Elite / Silver / Gold / Topper", points: 25 }
      },
      maxCap: 40,
      minDurationHours: 30,
      proof: ["Proctored Exam Certificate / Score Card"],
      rules: ["highest_level_only"],
      keywords: ["nptel", "swayam", "coursera", "mooc", "elite", "certification"]
    },
    {
      id: "workshop_bootcamp",
      name: "Technical Workshop / Hands-on Bootcamp",
      group: "II",
      levels: {
        participation: { label: "Participation", points: 8 },
        hands_on_project: { label: "Completed Graded Project", points: 15 }
      },
      maxCap: 30,
      minDurationHours: 16,
      proof: ["Participation Certificate with Duration"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["workshop", "bootcamp", "hands-on", "training", "seminar"]
    },
    {
      id: "internship_industrial",
      name: "Industrial Internship / In-Plant Training",
      group: "II",
      levels: {
        two_weeks: { label: "1–2 Weeks Internship", points: 15 },
        four_plus_weeks: { label: "4+ Weeks Internship", points: 25 }
      },
      maxCap: 30,
      minDurationHours: 40,
      proof: ["Internship Completion Certificate", "Brief Work Report"],
      rules: ["highest_level_only"],
      keywords: ["internship", "industrial", "inplant", "company", "trainee"]
    },
    {
      id: "patent_startup",
      name: "Patent Filing / Incubated Startup Prototype",
      group: "II",
      levels: {
        filed: { label: "Patent Published / MVP Incubated", points: 25 },
        granted_or_incubated: { label: "Patent Granted / Funded Startup", points: 40 }
      },
      maxCap: 40,
      minDurationHours: null,
      proof: ["Patent Filing Receipt or IEDC Endorsement"],
      rules: ["highest_level_only"],
      keywords: ["patent", "startup", "prototype", "incubation", "ipr"]
    },

    // Group III
    {
      id: "sports_games",
      name: "Sports & Games Representation",
      group: "III",
      levels: {
        college: { label: "College Level", points: 8 },
        university_zone: { label: "University / Inter-Zone", points: 15 },
        state: { label: "State Level", points: 25 },
        national: { label: "National Level", points: 40 }
      },
      maxCap: 40,
      minDurationHours: null,
      proof: ["Official Sports Certificate"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["sports", "athletics", "football", "cricket", "badminton", "chess", "tournament", "inter-zone"]
    },
    {
      id: "arts_cultural",
      name: "Arts / Cultural / Literary Competitions",
      group: "III",
      levels: {
        college_participation: { label: "College Level / Participation", points: 5 },
        university_winner: { label: "University Kalolsavam Winner", points: 15 },
        state_winner: { label: "State / National Winner", points: 25 }
      },
      maxCap: 30,
      minDurationHours: null,
      proof: ["Official Cultural Certificate"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["arts", "kalolsavam", "debate", "essay", "music", "dance", "cultural"]
    },
    {
      id: "community_outreach",
      name: "Community Service / Blood Donation / Relief",
      group: "III",
      levels: {
        single_drive: { label: "Single Outreach / Blood Drive", points: 10 },
        sustained_program: { label: "Sustained Outreach Program", points: 20 }
      },
      maxCap: 30,
      minDurationHours: 10,
      proof: ["NGO / Hospital / NSS Verification Letter"],
      rules: ["highest_level_only"],
      keywords: ["blood", "donation", "relief", "community", "outreach", "charity"]
    },
    {
      id: "tech_fest_competition",
      name: "Inter-College Coding Contest / Tech Quiz",
      group: "III",
      levels: {
        participation: { label: "Participation", points: 8 },
        winner: { label: "Winner / Runner-Up", points: 20 }
      },
      maxCap: 30,
      minDurationHours: null,
      proof: ["Official Event Certificate"],
      rules: ["highest_level_only", "no_participation_and_winner_same_event"],
      keywords: ["coding", "contest", "quiz", "techfest", "ctf", "competitive"]
    }
  ];

  const DEMO_CLAIMS = [
    {
      id: "demo-1",
      eventName: "Smart India Hackathon 2025",
      activityId: "hackathon_national",
      level: "winner",
      date: "2025-11-18",
      durationHours: 36,
      fileName: "SIH_2025_Winner_Certificate.pdf",
      fileType: "demo",
      fileDataUrl: null,
      status: "approved",
      advisorAdjustedPoints: null,
      advisorRemark: "Verified national prize certificate.",
      submittedAt: "2025-11-22T10:15:00Z"
    },
    {
      id: "demo-2",
      eventName: "Smart India Hackathon 2025",
      activityId: "hackathon_national",
      level: "participation",
      date: "2025-11-18",
      durationHours: 36,
      fileName: "SIH_2025_Participation_Cert.pdf",
      fileType: "demo",
      fileDataUrl: null,
      status: "approved",
      advisorAdjustedPoints: null,
      advisorRemark: "Uploaded alongside winner cert to verify dedupe rule.",
      submittedAt: "2025-11-22T10:16:00Z"
    },
    {
      id: "demo-3",
      eventName: "NPTEL Python for Data Science",
      activityId: "mooc_nptel",
      level: "elite_topper",
      date: "2025-10-12",
      durationHours: 32,
      fileName: "NPTEL_Elite_Scorecard.pdf",
      fileType: "demo",
      fileDataUrl: null,
      status: "approved",
      advisorAdjustedPoints: null,
      advisorRemark: "Elite certificate verified.",
      submittedAt: "2025-10-20T14:00:00Z"
    },
    {
      id: "demo-4",
      eventName: "NSS Annual Special Camp",
      activityId: "nss_ncc",
      level: "participation",
      date: "2025-08-15",
      durationHours: 140,
      fileName: "NSS_Special_Camp_2025.jpg",
      fileType: "demo",
      fileDataUrl: null,
      status: "approved",
      advisorAdjustedPoints: null,
      advisorRemark: "PO signature checked.",
      submittedAt: "2025-08-25T09:30:00Z"
    },
    {
      id: "demo-5",
      eventName: "KTU Inter-Zone Badminton Tournament",
      activityId: "sports_games",
      level: "university_zone",
      date: "2026-01-24",
      durationHours: 12,
      fileName: "KTU_InterZone_Badminton_Cert.jpg",
      fileType: "demo",
      fileDataUrl: null,
      status: "pending",
      advisorAdjustedPoints: null,
      advisorRemark: "",
      submittedAt: "2026-01-26T16:45:00Z"
    },
    {
      id: "demo-6",
      eventName: "IEEE One-Day Cloud Workshop",
      activityId: "workshop_bootcamp",
      level: "participation",
      date: "2026-02-05",
      durationHours: 6,
      fileName: "IEEE_Cloud_Workshop_6hrs.png",
      fileType: "demo",
      fileDataUrl: null,
      status: "pending",
      advisorAdjustedPoints: null,
      advisorRemark: "",
      submittedAt: "2026-02-06T11:10:00Z"
    }
  ];

  const api = { SCHEMES, ACTIVITIES, DEMO_CLAIMS };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.KTU_RULES = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
