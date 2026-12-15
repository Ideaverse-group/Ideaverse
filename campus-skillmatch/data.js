/**
 * Campus SkillMatch — Taxonomy & Seeded Campus Profiles / Projects
 * Seed data prevents cold-start during local demos and club showcases.
 */
(function (root) {
  "use strict";

  const ROLES = [
    "Frontend",
    "Backend",
    "Python / AI",
    "UI/UX (Figma)",
    "Mobile App",
    "Data / ML",
    "IoT / Hardware",
    "Docs & Presenter"
  ];

  const PROFICIENCY_LEVELS = [
    { id: "beginner", label: "Beginner" },
    { id: "intermediate", label: "Intermediate" },
    { id: "advanced", label: "Advanced" }
  ];

  const INTERESTS = [
    "Campus Tech",
    "AI / ML",
    "Web & SaaS",
    "EdTech",
    "FinTech",
    "HealthTech",
    "Sustainability",
    "Developer Tools"
  ];

  const AVAILABILITY_OPTIONS = [
    { id: "weekends", label: "Weekends" },
    { id: "evenings", label: "Weekday Evenings" },
    { id: "full-hackathon", label: "24–48h Hackathon Sprint" }
  ];

  const GOALS = [
    { id: "learn-build", label: "Learn & Build Together" },
    { id: "win-hackathon", label: "Win / Ship Polished Demo" },
    { id: "mini-project", label: "Semester Mini-Project" }
  ];

  const DEFAULT_MY_PROFILE = {
    id: "me",
    name: "Aarav Menon",
    year: "1st Year",
    branch: "CSE",
    headline: "1st-year Python & CLI builder looking for UI/UX and Frontend teammates",
    bio: "Built small Python automation scripts and basic Flask routes in semester 1. Excited to team up with designers and frontend devs for my first campus hackathon.",
    skills: [
      { role: "Python / AI", level: "beginner" },
      { role: "Backend", level: "beginner" }
    ],
    interests: ["Campus Tech", "AI / ML", "EdTech"],
    availability: ["weekends", "full-hackathon"],
    goal: "learn-build",
    portfolioUrl: "https://github.com/aarav-menon-demo",
    highlights: [
      "Built CLI Timetable Parser in Python (1st Sem Mini-Project)",
      "Active member, College Coding Club"
    ],
    contactHandle: "Discord: aarav.m#1042 | +91-98xxx-xx101",
    certificates: [
      {
        id: "cert-me-1",
        title: "Python Foundations Bootcamp",
        issuer: "Campus Coding Club",
        date: "2025-10-14",
        fileName: "Python_Bootcamp_Cert.pdf",
        fileType: "demo",
        fileDataUrl: null
      }
    ]
  };

  const SEED_STUDENTS = [
    {
      id: "stu-1",
      name: "Diya Krishnan",
      year: "2nd Year",
      branch: "CSE",
      headline: "UI/UX Designer (Figma) + Design Systems for student apps",
      bio: "Designed wireframes and interactive prototypes for 2 college tech fests. Love turning rough ideas into clean pitch-ready UI.",
      skills: [
        { role: "UI/UX (Figma)", level: "advanced" },
        { role: "Frontend", level: "intermediate" },
        { role: "Docs & Presenter", level: "intermediate" }
      ],
      interests: ["Campus Tech", "EdTech", "HealthTech"],
      availability: ["weekends", "full-hackathon"],
      goal: "learn-build",
      portfolioUrl: "https://figma.com/@diya-krishnan-demo",
      highlights: [
        "Best UI Design Award — Inter-College Ideathon 2025",
        "Design Lead, IEDC Campus Cell"
      ],
      contactHandle: "Discord: diya.ux#4410 | WhatsApp: +91-98xxx-xx202",
      certificates: [
        {
          id: "cert-s1-1",
          title: "Best UI/UX Prototype — Ideathon 2025",
          issuer: "IEDC Kerala",
          date: "2025-11-02",
          fileName: "IEDC_Best_UI_2025.png",
          fileType: "demo",
          fileDataUrl: null
        }
      ]
    },
    {
      id: "stu-2",
      name: "Rohan Varghese",
      year: "2nd Year",
      branch: "IT",
      headline: "React & Tailwind Frontend Developer",
      bio: "Fast at building responsive dashboards and wiring REST/Supabase APIs during 24-hour hackathons.",
      skills: [
        { role: "Frontend", level: "intermediate" },
        { role: "UI/UX (Figma)", level: "beginner" }
      ],
      interests: ["Web & SaaS", "Campus Tech", "Developer Tools"],
      availability: ["weekends", "evenings", "full-hackathon"],
      goal: "win-hackathon",
      portfolioUrl: "https://github.com/rohan-v-demo",
      highlights: [
        "Finalist, TinkerHub Campus Hack 2025",
        "Built College Bus Tracker PWA"
      ],
      contactHandle: "Discord: rohan.dev#8821",
      certificates: [
        {
          id: "cert-s2-1",
          title: "TinkerHub Hackathon Finalist",
          issuer: "TinkerHub",
          date: "2025-09-20",
          fileName: "TinkerHub_Finalist.pdf",
          fileType: "demo",
          fileDataUrl: null
        }
      ]
    },
    {
      id: "stu-3",
      name: "Meera Nair",
      year: "1st Year",
      branch: "ECE",
      headline: "Pitch Presenter, Product Research & Documentation",
      bio: "Strong at user interviews, structuring pitch decks, and live Q&A with hackathon judges.",
      skills: [
        { role: "Docs & Presenter", level: "advanced" },
        { role: "UI/UX (Figma)", level: "beginner" }
      ],
      interests: ["EdTech", "Sustainability", "Campus Tech"],
      availability: ["weekends", "evenings"],
      goal: "learn-build",
      portfolioUrl: "https://linkedin.com/in/meera-nair-demo",
      highlights: [
        "1st Place — Technical Paper & Pitch Contest",
        "Coordinator, Debate & Literary Club"
      ],
      contactHandle: "WhatsApp: +91-97xxx-xx309",
      certificates: []
    },
    {
      id: "stu-4",
      name: "Karthik S",
      year: "2nd Year",
      branch: "CSE (AI)",
      headline: "Data / ML & FastAPI Backend Engineer",
      bio: "Comfortable building Python APIs, SQLite/Postgres schemas, and lightweight NLP/classification pipelines.",
      skills: [
        { role: "Data / ML", level: "intermediate" },
        { role: "Backend", level: "intermediate" },
        { role: "Python / AI", level: "advanced" }
      ],
      interests: ["AI / ML", "HealthTech", "Developer Tools"],
      availability: ["full-hackathon", "weekends"],
      goal: "win-hackathon",
      portfolioUrl: "https://github.com/karthik-ml-demo",
      highlights: [
        "NPTEL Elite — Machine Learning Foundations",
        "Built Resume Keyword Extractor API"
      ],
      contactHandle: "Discord: karthik.py#3190",
      certificates: [
        {
          id: "cert-s4-1",
          title: "NPTEL ML Foundations (Elite)",
          issuer: "NPTEL / IIT",
          date: "2025-10-28",
          fileName: "NPTEL_ML_Elite.pdf",
          fileType: "demo",
          fileDataUrl: null
        }
      ]
    },
    {
      id: "stu-5",
      name: "Fathima Zahra",
      year: "1st Year",
      branch: "CSE",
      headline: "Beginner Frontend & CSS Animations Enthusiast",
      bio: "Learning React and Tailwind CSS. Looking for supportive 1st/2nd-year teams to ship my first mini-project.",
      skills: [
        { role: "Frontend", level: "beginner" },
        { role: "Docs & Presenter", level: "intermediate" }
      ],
      interests: ["Campus Tech", "Web & SaaS", "EdTech"],
      availability: ["weekends", "evenings"],
      goal: "learn-build",
      portfolioUrl: "https://github.com/fathima-z-demo",
      highlights: ["Completed Responsive Web Design Track"],
      contactHandle: "Discord: fathima.z#5504",
      certificates: []
    },
    {
      id: "stu-6",
      name: "Nikhil Thomas",
      year: "3rd Year",
      branch: "EEE",
      headline: "IoT / ESP32 Prototyping & Mobile App (Flutter)",
      bio: "Interested in hardware-software campus solutions—smart energy, attendance, and lab equipment monitoring.",
      skills: [
        { role: "IoT / Hardware", level: "advanced" },
        { role: "Mobile App", level: "intermediate" }
      ],
      interests: ["Sustainability", "HealthTech", "Campus Tech"],
      availability: ["weekends", "full-hackathon"],
      goal: "mini-project",
      portfolioUrl: "https://github.com/nikhil-iot-demo",
      highlights: ["Winner — Hardware Track Smart Campus Hack"],
      contactHandle: "WhatsApp: +91-94xxx-xx612",
      certificates: [
        {
          id: "cert-s6-1",
          title: "Smart Campus Hardware Track Winner",
          issuer: "IEEE Student Branch",
          date: "2025-08-19",
          fileName: "IEEE_Hardware_Winner.jpg",
          fileType: "demo",
          fileDataUrl: null
        }
      ]
    },
    {
      id: "stu-7",
      name: "Sneha Raj",
      year: "2nd Year",
      branch: "CSE",
      headline: "Node.js / Supabase Backend & Auth Specialist",
      bio: "Can set up Postgres schemas, RLS rules, and REST endpoints quickly so frontend teammates can integrate fast.",
      skills: [
        { role: "Backend", level: "advanced" },
        { role: "Frontend", level: "beginner" }
      ],
      interests: ["FinTech", "Web & SaaS", "Developer Tools"],
      availability: ["evenings", "full-hackathon"],
      goal: "win-hackathon",
      portfolioUrl: "https://github.com/sneha-raj-demo",
      highlights: ["2x Hackathon Finalist (Backend Lead)"],
      contactHandle: "Discord: sneha.be#7742",
      certificates: []
    },
    {
      id: "stu-8",
      name: "Adithya Prakash",
      year: "1st Year",
      branch: "AI & DS",
      headline: "Beginner Data Viz + Presentation Deck Builder",
      bio: "Comfortable with Python Pandas, Plotly charts, and storytelling for non-technical judges.",
      skills: [
        { role: "Data / ML", level: "beginner" },
        { role: "Docs & Presenter", level: "intermediate" }
      ],
      interests: ["AI / ML", "FinTech", "Sustainability"],
      availability: ["weekends", "evenings"],
      goal: "mini-project",
      portfolioUrl: "",
      highlights: ["Data Storytelling Workshop Participant"],
      contactHandle: "Discord: adithya.p#2099",
      certificates: []
    },
    {
      id: "stu-9",
      name: "Lakshmi Menon",
      year: "2nd Year",
      branch: "CSE",
      headline: "Flutter Mobile Developer & UI Prototyper",
      bio: "Shipped two cross-platform mobile apps with local storage and Firebase Auth.",
      skills: [
        { role: "Mobile App", level: "advanced" },
        { role: "UI/UX (Figma)", level: "intermediate" }
      ],
      interests: ["HealthTech", "EdTech", "Campus Tech"],
      availability: ["weekends", "full-hackathon"],
      goal: "win-hackathon",
      portfolioUrl: "https://github.com/lakshmi-flutter-demo",
      highlights: ["Play Store Indie Student App Publisher"],
      contactHandle: "Discord: lakshmi.app#9108",
      certificates: [
        {
          id: "cert-s9-1",
          title: "Google Flutter Study Jam Top Builder",
          issuer: "GDG on Campus",
          date: "2025-11-11",
          fileName: "GDG_Flutter_TopBuilder.png",
          fileType: "demo",
          fileDataUrl: null
        }
      ]
    },
    {
      id: "stu-10",
      name: "Vishnu Dev",
      year: "2nd Year",
      branch: "ECE",
      headline: "Python Scripting + Embedded Sensor Integration",
      bio: "Looking to team up with web/mobile devs who need sensor data streams or Python backends.",
      skills: [
        { role: "Python / AI", level: "intermediate" },
        { role: "IoT / Hardware", level: "intermediate" }
      ],
      interests: ["Sustainability", "Developer Tools", "AI / ML"],
      availability: ["evenings", "weekends"],
      goal: "learn-build",
      portfolioUrl: "https://github.com/vishnu-dev-demo",
      highlights: ["Campus Robotics Club Member"],
      contactHandle: "WhatsApp: +91-95xxx-xx803",
      certificates: []
    }
  ];

  const SEED_PROJECTS = [
    {
      id: "proj-1",
      title: "Smart Campus Assistant",
      eventName: "IEDC Campus Ideathon 2026",
      description:
        "A lightweight campus helper that matches day-scholar bus timings, lab deadlines, and club announcements in one place.",
      ownerId: "stu-2",
      ownerName: "Rohan Varghese",
      filledRoles: ["Frontend", "Docs & Presenter"],
      neededRoles: ["Backend", "UI/UX (Figma)"],
      interests: ["Campus Tech", "Web & SaaS"],
      availability: ["weekends", "full-hackathon"],
      goal: "win-hackathon",
      createdAt: "2026-02-10T09:00:00Z"
    },
    {
      id: "proj-2",
      title: "Peer Notes & Exam Question Matcher",
      eventName: "1st-Year Mini-Project Sprint",
      description:
        "Organize semester notes by module and let juniors find seniors' annotated past paper breakdowns.",
      ownerId: "stu-1",
      ownerName: "Diya Krishnan",
      filledRoles: ["UI/UX (Figma)"],
      neededRoles: ["Python / AI", "Frontend", "Backend"],
      interests: ["EdTech", "Campus Tech", "AI / ML"],
      availability: ["weekends", "full-hackathon"],
      goal: "learn-build",
      createdAt: "2026-02-11T14:30:00Z"
    },
    {
      id: "proj-3",
      title: "Hostel Mess Food-Waste Predictor",
      eventName: "Green Campus Sustainability Hack",
      description:
        "Track daily mess headcount check-ins to forecast meal prep quantities and reduce hostel food waste.",
      ownerId: "stu-6",
      ownerName: "Nikhil Thomas",
      filledRoles: ["IoT / Hardware", "Mobile App"],
      neededRoles: ["Data / ML", "Docs & Presenter"],
      interests: ["Sustainability", "Campus Tech"],
      availability: ["weekends"],
      goal: "mini-project",
      createdAt: "2026-02-12T11:15:00Z"
    },
    {
      id: "proj-4",
      title: "First-Aid & Campus SOS Triage Guide",
      eventName: "TinkerHub HealthTech Weekend",
      description:
        "Offline-first mobile web guide for hostel emergencies with quick campus clinic routing.",
      ownerId: "stu-9",
      ownerName: "Lakshmi Menon",
      filledRoles: ["Mobile App", "UI/UX (Figma)"],
      neededRoles: ["Backend", "Docs & Presenter"],
      interests: ["HealthTech", "Campus Tech"],
      availability: ["weekends", "full-hackathon"],
      goal: "win-hackathon",
      createdAt: "2026-02-13T16:00:00Z"
    }
  ];

  const SEED_REQUESTS = [
    {
      id: "req-demo-1",
      type: "invite_to_team", // "join_project" | "invite_to_project" | "invite_to_team"
      projectId: null,
      projectTitle: "Smart Campus Ideathon Team",
      roleRequested: "Python / AI",
      fromId: "stu-3",
      fromName: "Meera Nair",
      toId: "me",
      toName: "Aarav Menon",
      note: "I handle pitch & research and saw your Python + Campus Tech profile. Want to team up and look for a UI/UX designer together?",
      status: "pending", // "pending" | "accepted" | "declined"
      createdAt: "2026-02-14T10:00:00Z"
    }
  ];

  const api = {
    ROLES,
    PROFICIENCY_LEVELS,
    INTERESTS,
    AVAILABILITY_OPTIONS,
    GOALS,
    DEFAULT_MY_PROFILE,
    SEED_STUDENTS,
    SEED_PROJECTS,
    SEED_REQUESTS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.SKILLMATCH_DATA = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
