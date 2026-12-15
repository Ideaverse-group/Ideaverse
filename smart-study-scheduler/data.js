/**
 * Smart Study Scheduler — Preset Routines, Sample Tasks & Peer Schedules
 */
(function (root) {
  "use strict";

  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const PROFILE_MODES = {
    day_scholar: {
      id: "day_scholar",
      label: "Day Scholar",
      dayStart: "07:00",
      dayEnd: "21:30",
      description: "Includes morning & evening commute blocks and earlier wind-down.",
      routineBlocks: [
        { id: "ds-commute-am", title: "Morning Bus Commute", type: "commute", start: "07:30", end: "08:30", locked: true },
        { id: "ds-commute-pm", title: "Evening Bus Commute", type: "commute", start: "16:15", end: "17:15", locked: true },
        { id: "ds-dinner", title: "Dinner & Rest", type: "routine", start: "20:00", end: "20:45", locked: true }
      ]
    },
    hosteller: {
      id: "hosteller",
      label: "Hosteller",
      dayStart: "07:30",
      dayEnd: "23:00",
      description: "Minimal campus commute; includes hostel mess blocks & late-evening study hours.",
      routineBlocks: [
        { id: "hs-prep", title: "Breakfast & Walk to Dept", type: "routine", start: "08:00", end: "08:30", locked: true },
        { id: "hs-tea", title: "Hostel Tea & Wind-Down", type: "routine", start: "16:30", end: "17:15", locked: true },
        { id: "hs-mess", title: "Hostel Mess Dinner", type: "routine", start: "19:45", end: "20:30", locked: true }
      ]
    }
  };

  const PRESET_CLASSES = {
    Mon: [
      { id: "mon-1", title: "Data Structures & Algorithms", type: "lecture", start: "08:30", end: "09:20", cancelled: false },
      { id: "mon-2", title: "Discrete Mathematics", type: "lecture", start: "09:20", end: "10:10", cancelled: false },
      { id: "mon-3", title: "Operating Systems", type: "lecture", start: "10:50", end: "11:40", cancelled: false },
      { id: "mon-4", title: "Lunch Break", type: "routine", start: "12:30", end: "13:15", cancelled: false },
      { id: "mon-5", title: "OS & System Software Lab", type: "lab", start: "13:15", end: "15:15", cancelled: false },
      { id: "mon-6", title: "Database Management Systems", type: "lecture", start: "15:25", end: "16:15", cancelled: false }
    ],
    Tue: [
      { id: "tue-1", title: "Database Management Systems", type: "lecture", start: "08:30", end: "09:20", cancelled: false },
      { id: "tue-2", title: "Computer Networks", type: "lecture", start: "09:20", end: "10:10", cancelled: false },
      { id: "tue-3", title: "DSA Lab", type: "lab", start: "10:30", end: "12:30", cancelled: false },
      { id: "tue-4", title: "Lunch Break", type: "routine", start: "12:30", end: "13:15", cancelled: false },
      { id: "tue-5", title: "Discrete Mathematics", type: "lecture", start: "14:00", end: "14:50", cancelled: false }
    ],
    Wed: [
      { id: "wed-1", title: "Operating Systems", type: "lecture", start: "08:30", end: "09:20", cancelled: false },
      { id: "wed-2", title: "Computer Networks", type: "lecture", start: "10:10", end: "11:00", cancelled: false },
      { id: "wed-3", title: "Lunch Break", type: "routine", start: "12:30", end: "13:15", cancelled: false },
      { id: "wed-4", title: "DBMS Mini-Project Lab", type: "lab", start: "13:15", end: "15:15", cancelled: false }
    ],
    Thu: [
      { id: "thu-1", title: "Data Structures & Algorithms", type: "lecture", start: "09:20", end: "10:10", cancelled: false },
      { id: "thu-2", title: "Discrete Mathematics", type: "lecture", start: "10:20", end: "11:10", cancelled: false },
      { id: "thu-3", title: "Lunch Break", type: "routine", start: "12:30", end: "13:15", cancelled: false },
      { id: "thu-4", title: "Professional Ethics", type: "lecture", start: "13:15", end: "14:05", cancelled: false },
      { id: "thu-5", title: "Operating Systems", type: "lecture", start: "15:00", end: "15:50", cancelled: false }
    ],
    Fri: [
      { id: "fri-1", title: "Computer Networks", type: "lecture", start: "08:30", end: "09:20", cancelled: false },
      { id: "fri-2", title: "Data Structures & Algorithms", type: "lecture", start: "09:30", end: "10:20", cancelled: false },
      { id: "fri-3", title: "Lunch Break", type: "routine", start: "12:30", end: "13:30", cancelled: false },
      { id: "fri-4", title: "Placement Aptitude Hour", type: "lecture", start: "14:00", end: "15:00", cancelled: false }
    ]
  };

  function makeOffsetDate(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().slice(0, 10);
  }

  const SEED_TASKS = [
    {
      id: "task-1",
      title: "DSA Trees & Graphs Quick Revision",
      subject: "DSA",
      category: "Revision",
      duration: 20,
      deadline: makeOffsetDate(1),
      priority: "high",
      requiresDeepBlock: false,
      status: "pending",
      missedCount: 0,
      skippedGaps: []
    },
    {
      id: "task-2",
      title: "Discrete Maths Practice Problems",
      subject: "Maths",
      category: "Revision",
      duration: 15,
      deadline: makeOffsetDate(2),
      priority: "medium",
      requiresDeepBlock: false,
      status: "pending",
      missedCount: 0,
      skippedGaps: []
    },
    {
      id: "task-3",
      title: "OS Lab Record Write-Up & Screenshots",
      subject: "Operating Systems",
      category: "Lab Work",
      duration: 60,
      deadline: makeOffsetDate(1),
      priority: "high",
      requiresDeepBlock: true,
      status: "pending",
      missedCount: 0,
      skippedGaps: []
    },
    {
      id: "task-4",
      title: "DBMS ER Diagram & Normalization Sheet",
      subject: "DBMS",
      category: "Assignment",
      duration: 30,
      deadline: makeOffsetDate(3),
      priority: "medium",
      requiresDeepBlock: false,
      status: "pending",
      missedCount: 0,
      skippedGaps: []
    },
    {
      id: "task-5",
      title: "Computer Networks Internal-1 Mock Quiz",
      subject: "Computer Networks",
      category: "Exam Prep",
      duration: 25,
      deadline: makeOffsetDate(2),
      priority: "high",
      requiresDeepBlock: false,
      status: "pending",
      missedCount: 0,
      skippedGaps: []
    },
    {
      id: "task-6",
      title: "Ethics Case Study Summary Notes",
      subject: "Ethics",
      category: "Assignment",
      duration: 20,
      deadline: makeOffsetDate(5),
      priority: "low",
      requiresDeepBlock: false,
      status: "pending",
      missedCount: 0,
      skippedGaps: []
    }
  ];

  const SEED_PEERS = [
    {
      id: "peer-1",
      name: "Nandana S",
      mode: "day_scholar",
      dayStart: "07:00",
      dayEnd: "21:00",
      busyByDay: {
        Mon: [
          { title: "Morning Bus", start: "07:30", end: "08:30" },
          { title: "DSA + Maths", start: "08:30", end: "10:10" },
          { title: "OS Lecture", start: "10:50", end: "11:40" },
          { title: "Lunch", start: "12:30", end: "13:15" },
          { title: "OS Lab", start: "13:15", end: "15:15" },
          { title: "Return Bus", start: "16:15", end: "17:15" }
        ],
        Tue: [
          { title: "Morning Bus", start: "07:30", end: "08:30" },
          { title: "DBMS + CN", start: "08:30", end: "10:10" },
          { title: "DSA Lab", start: "10:30", end: "12:30" },
          { title: "Return Bus", start: "16:00", end: "17:00" }
        ],
        Wed: [
          { title: "Morning Bus", start: "07:30", end: "08:30" },
          { title: "OS + CN", start: "08:30", end: "11:00" },
          { title: "DBMS Lab", start: "13:15", end: "15:15" },
          { title: "Return Bus", start: "16:00", end: "17:00" }
        ],
        Thu: [
          { title: "Morning Bus", start: "07:30", end: "08:30" },
          { title: "DSA + Maths", start: "09:20", end: "11:10" },
          { title: "Ethics + OS", start: "13:15", end: "15:50" },
          { title: "Return Bus", start: "16:15", end: "17:15" }
        ],
        Fri: [
          { title: "Morning Bus", start: "07:30", end: "08:30" },
          { title: "CN + DSA", start: "08:30", end: "10:20" },
          { title: "Aptitude", start: "14:00", end: "15:00" },
          { title: "Return Bus", start: "16:00", end: "17:00" }
        ]
      }
    },
    {
      id: "peer-2",
      name: "Abhinav K",
      mode: "hosteller",
      dayStart: "07:30",
      dayEnd: "23:00",
      busyByDay: {
        Mon: [
          { title: "DSA + Maths", start: "08:30", end: "10:10" },
          { title: "OS Lecture", start: "10:50", end: "11:40" },
          { title: "Lunch", start: "12:30", end: "13:15" },
          { title: "OS Lab", start: "13:15", end: "15:15" },
          { title: "Mess Dinner", start: "19:45", end: "20:30" }
        ],
        Tue: [
          { title: "DBMS + CN", start: "08:30", end: "10:10" },
          { title: "DSA Lab", start: "10:30", end: "12:30" },
          { title: "Mess Dinner", start: "19:45", end: "20:30" }
        ],
        Wed: [
          { title: "OS + CN", start: "08:30", end: "11:00" },
          { title: "DBMS Lab", start: "13:15", end: "15:15" },
          { title: "Mess Dinner", start: "19:45", end: "20:30" }
        ],
        Thu: [
          { title: "DSA + Maths", start: "09:20", end: "11:10" },
          { title: "Ethics", start: "13:15", end: "14:05" },
          { title: "Mess Dinner", start: "19:45", end: "20:30" }
        ],
        Fri: [
          { title: "CN + DSA", start: "08:30", end: "10:20" },
          { title: "Aptitude", start: "14:00", end: "15:00" },
          { title: "Mess Dinner", start: "19:45", end: "20:30" }
        ]
      }
    },
    {
      id: "peer-3",
      name: "Sreya M",
      mode: "hosteller",
      dayStart: "07:30",
      dayEnd: "23:00",
      busyByDay: {
        Mon: [
          { title: "DSA + Maths", start: "08:30", end: "10:10" },
          { title: "Music Club Practice", start: "11:40", end: "12:30" },
          { title: "Lunch", start: "12:30", end: "13:15" },
          { title: "OS Lab", start: "13:15", end: "15:15" },
          { title: "Mess Dinner", start: "19:30", end: "20:15" }
        ],
        Tue: [
          { title: "DBMS + CN", start: "08:30", end: "10:10" },
          { title: "Badminton Court", start: "17:00", end: "18:00" },
          { title: "Mess Dinner", start: "19:30", end: "20:15" }
        ],
        Wed: [
          { title: "OS + CN", start: "08:30", end: "11:00" },
          { title: "DBMS Lab", start: "13:15", end: "15:15" },
          { title: "Mess Dinner", start: "19:30", end: "20:15" }
        ],
        Thu: [
          { title: "DSA + Maths", start: "09:20", end: "11:10" },
          { title: "Mess Dinner", start: "19:30", end: "20:15" }
        ],
        Fri: [
          { title: "CN + DSA", start: "08:30", end: "10:20" },
          { title: "Mess Dinner", start: "19:30", end: "20:15" }
        ]
      }
    }
  ];

  const api = {
    DAYS,
    PROFILE_MODES,
    PRESET_CLASSES,
    SEED_TASKS,
    SEED_PEERS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.SCHEDULER_DATA = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
