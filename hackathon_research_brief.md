# Hackathon Research Brief: Smart Study Scheduler for Day Scholars and Hostellers

**Project area:** Academic time management, irregular free periods, and
peer study coordination\
**Target users:** Engineering students, including day scholars,
hostellers, students handling multiple subjects and labs, and peer study
groups\
**Constraints:** Beginner team, limited development time, no paid API
budget

------------------------------------------------------------------------

## 1. Problem context

College students balance lectures, laboratory work, assignments,
internal examinations, travel or hostel routines, and group revision.
Their available study time may be fragmented into short and irregular
periods throughout the day.

The core problem is not simply a lack of time. It may be the difficulty
of identifying available periods and matching them to realistic academic
tasks.

### Target user groups

  -----------------------------------------------------------------------
  User group                          Potential challenge
  ----------------------------------- -----------------------------------
  Day scholars                        Travel time, transport schedules,
                                      and college hours affect
                                      availability

  Hostellers                          Classes, lab work, hostel routines,
                                      and personal commitments compete
                                      for time

  Students handling multiple subjects Deciding which subject or task
                                      deserves attention first

  Students with lab submissions       Balancing practical work with
                                      theory preparation

  Peer study groups                   Finding common free periods for
                                      revision
  -----------------------------------------------------------------------

These are initial problem-framing assumptions, not confirmed findings
from interviews.

## 2. Context and typical situations

-   **Between classes:** A student may have 20--30 minutes free but may
    not know which task can fit.
-   **After college:** Day scholars and hostellers may have different
    routines and available hours.
-   **Before deadlines:** Lab submissions, assignments, and exam
    preparation may compete for the same time.
-   **Group revision:** Students need to identify overlapping
    availability before choosing a study session.

These are illustrative scenarios, not measured user evidence.

## 3. Root causes to investigate

  -----------------------------------------------------------------------
  Potential root cause    Explanation             Example
  ----------------------- ----------------------- -----------------------
  Fragmented availability Free time is            A short gap between
                          distributed across the  lectures
                          day                     

  Different routines      Day scholars and        Travel versus hostel
                          hostellers have         activities
                          different schedules     

  Task-prioritisation     Students may struggle   DSA revision versus lab
  difficulty              to decide what to do    record
                          first                   

  Deadline conflicts      Multiple academic tasks Two submissions in one
                          may have close          week
                          deadlines               

  Static timetables       A fixed timetable may   A cancelled lecture
                          not reflect unexpected  
                          changes                 

  Group coordination      Members have different  Four students need a
                          free periods            common revision slot

  Unrealistic planning    Planned work may not    Scheduling a two-hour
                          fit the time available  task in a one-hour gap
  -----------------------------------------------------------------------

### Proposed causal model

Different college schedules and responsibilities\
→ Free periods are not planned effectively\
→ Tasks may be delayed or forgotten\
→ Work may accumulate near exam and submission deadlines.

This is a hypothesis to test, not a proven explanation for every
student.

## 4. Current workarounds

  -----------------------------------------------------------------------
  Workaround              How it is used          Limitation to
                                                  investigate
  ----------------------- ----------------------- -----------------------
  Paper timetable         Records classes and     Changes require manual
                          study hours             updates

  WhatsApp groups         Shares plans and        Important information
                          reminders               can get buried

  Google Calendar         Records events and      Students still decide
                          deadlines               which task to do

  To-do lists             Lists pending work      Does not automatically
                                                  match tasks to free
                                                  periods

  Group polls             Finds mutually          Availability may need
                          convenient times        to be entered manually

  Last-minute studying    Focuses on the nearest  May leave less time for
                          deadline                revision
  -----------------------------------------------------------------------

These are plausible behaviours, not evidence that every target student
uses them. Confirm actual workarounds through interviews.

## 5. Existing products and research

The project should build on an understanding of existing tools rather
than claim to invent the student planner.

### Existing products

1.  **MyStudyLife** --- Student-focused planner for classes, homework,
    exams, and reminders.\
    Website: https://mystudylife.com/\
    Research question: Does it handle short, irregular free periods and
    shared peer availability in the way your target users need?

2.  **Google Calendar** --- General-purpose calendar for events and
    availability.\
    Website: https://calendar.google.com/\
    Research question: Do students still need help deciding which
    academic task should occupy each free period?

3.  **Doodle** --- Group scheduling polls for finding suitable meeting
    times.\
    Website: https://doodle.com/\
    Research question: How well does a meeting-coordination tool support
    academic task planning as well as group scheduling?

4.  **Notion** --- Flexible workspace for task databases, timetables,
    and dashboards.\
    Website: https://www.notion.com/\
    Research question: Is configuring and maintaining a flexible
    workspace too much work for some students?

Product features and availability can change. Check the official product
pages before using detailed feature claims in a presentation.

### Related research

-   **Distributed practice:** A 2025 meta-analysis examined distributed
    practice in classroom learning. It provides research context for
    spacing study across multiple sessions rather than concentrating all
    revision immediately before an exam.\
    Source: https://doi.org/ (Locate and verify the exact publication
    DOI and bibliographic details before citing in a formal submission.)

-   **Retrieval practice and spacing:** A multi-site classroom study
    involving introductory psychology students investigated retrieval
    practice and spacing. It supports considering short self-tests and
    question-solving activities as possible study-session formats.\
    Source search:
    https://scholar.google.com/scholar?q=Putting+Evidence-Based+Claims+to+the+Test+retrieval+practice+spacing+2018

-   **Time management and learning outcomes:** A systematic review and
    meta-analysis on time management and college learning outcomes is
    relevant background for this problem area. Verify the exact
    publication details and findings before quoting them.\
    Source search:
    https://scholar.google.com/scholar?q=time+management+college+students+learning+outcomes+systematic+review+meta-analysis+2026

**Evidence limitation:** Related products and learning research
establish that the topic is relevant. They do not prove that this
particular problem is widespread among engineering students in Kerala or
that a new application will improve grades. Verify publication details
and source claims before including them in a judged research report.

## 6. Identified gaps and opportunities

These are opportunities to validate, not established product
deficiencies.

  -----------------------------------------------------------------------
  Potential gap                       Opportunity
  ----------------------------------- -----------------------------------
  General planners require manual     Suggest tasks for available periods
  planning                            

  Student routines differ             Support day-scholar and hosteller
                                      schedules

  Short free periods may be           Match tasks to available time and
  overlooked                          task duration

  Deadlines compete                   Prioritise tasks using deadlines
                                      and importance

  Group scheduling is separate        Combine individual planning with
                                      peer availability

  Plans change                        Offer alternatives when a study
                                      session is missed
  -----------------------------------------------------------------------

### Core opportunity

**Free-time-aware academic scheduling:** Ask students when they are
free, how much time they have, what work is pending, when it is due, and
whether they are studying alone or with peers. Then suggest suitable
activities.

Example: For a 45-minute gap, a system might suggest 20 minutes of DSA
revision, 15 minutes of maths practice, and 10 minutes of lab
preparation. This is an illustrative example, not a recommendation
validated by user testing.

## 7. Three feasible solution directions

### Solution 1: Smart Free-Time Scheduler

**Concept:** Identify available periods between classes and recommend
suitable study tasks.

**Possible features** - Add weekly college timetable. - Add assignments
and deadlines. - Enter estimated task durations. - Detect free
periods. - Recommend tasks that fit those periods. - Reschedule
unfinished tasks.

**Example:** If a student has 30 minutes free, suggest a 20-minute
revision task rather than a two-hour assignment.

**Beginner implementation** - Frontend: HTML, CSS, JavaScript - Backend:
Python Flask - Database: SQLite - Scheduling: Rule-based Python or
JavaScript algorithm

**Estimated difficulty:** Medium.

### Solution 2: Peer Study Group Coordinator

**Concept:** Help classmates find common available periods and organise
group revision.

**Possible features** - Create a study group. - Invite classmates with a
group code. - Let each member enter availability. - Find overlapping
free periods. - Select a common revision slot. - Assign subjects and
tasks to the group.

**Example:** Four students enter their availability; the application
identifies periods when all four are free.

**Beginner implementation** - Frontend: HTML, CSS, JavaScript - Backend:
Flask - Database: SQLite - Algorithm: Set intersection or availability
matching

**Estimated difficulty:** Easy--Medium.

### Solution 3: Adaptive Academic Workload Planner

**Concept:** Help students prioritise subjects, lab submissions, and
exams.

**Possible features** - Subject-wise task management. - Internal exam
countdown. - Lab submission tracker. - Deadline-based priorities. -
Daily workload summary. - Study progress tracking. - Suggested revision
intervals.

**Example:** If a lab submission is due soon and an exam is approaching,
the system helps the student compare urgency and importance.

**Beginner implementation** - Frontend: HTML, CSS, JavaScript - Backend:
Flask - Database: SQLite - Algorithm: Priority scoring based on
deadlines, importance, and estimated duration

**Estimated difficulty:** Easy--Medium.

## 8. Solution comparison

  -----------------------------------------------------------------------
  Criteria          Smart Free-Time   Peer Study        Workload Planner
                    Scheduler         Coordinator       
  ----------------- ----------------- ----------------- -----------------
  Individual        Strong            Limited           Strong
  planning                                              

  Day scholar       Yes               Yes               Yes
  support                                               

  Hosteller support Yes               Yes               Yes

  Group             Basic             Strong            Limited
  coordination                                          

  Deadline          Yes               Basic             Strong
  management                                            

  Main algorithm    Scheduling        Availability      Prioritisation
                                      matching          

  Beginner          Good              Very good         Very good
  feasibility                                           
  -----------------------------------------------------------------------

## 9. Verified facts, hypotheses, and unknowns

### Verified or externally checkable facts

-   Student planning products exist for timetables, homework, exams, and
    reminders.
-   Group scheduling products exist for collecting participants'
    availability.
-   Distributed practice and retrieval practice have been studied in
    educational settings.
-   Time management is an established area of research in student
    learning.

These facts do not establish local demand for this specific product.

### Hypotheses to test

1.  Students waste useful free periods because they do not know which
    task fits.
2.  Day scholars need different scheduling options from hostellers.
3.  Students would prefer automatic recommendations to manual timetable
    creation.
4.  Peer study groups struggle to coordinate revision sessions.
5.  Students would use one application instead of multiple planning
    tools.

### Unknowns requiring user research

1.  How many students experience this problem regularly?
2.  How much time do students typically have between lectures?
3.  Do students already use digital planners?
4.  Would students enter their timetable manually?
5.  Do students want individual planning, group planning, or both?
6.  Would they continue using the application after a hackathon?
7.  What privacy concerns would students have about sharing
    availability?

## 10. Free technology stack

  ------------------------------------------------------------------------------------------
  Layer             Suggested         Purpose           Documentation
                    technology                          
  ----------------- ----------------- ----------------- ------------------------------------
  Frontend          HTML, CSS,        Screens and       https://developer.mozilla.org/
                    JavaScript        interactive       
                                      timetable         

  Backend           Python Flask      Scheduling and    https://flask.palletsprojects.com/
                                      task calculations 

  Database          SQLite            Store users,      https://www.sqlite.org/
                                      timetables, and   
                                      tasks             

  UI design         Figma             Design prototype  https://www.figma.com/
                                      screens           

  Collaboration     GitHub            Share code and    https://github.com/
                                      manage            
                                      contributions     
  ------------------------------------------------------------------------------------------

No paid AI API is necessary for the first prototype. Start with a
deterministic, rule-based scheduling algorithm.

### Basic scheduling logic

1.  Read the student's class timetable.
2.  Identify periods without scheduled classes.
3.  Remove unavailable periods such as travel or personal commitments.
4.  Read pending assignments and deadlines.
5.  Match tasks to free periods using estimated duration.
6.  Prioritise urgent tasks.
7.  Display the recommended schedule.

Illustrative Python pseudocode:

``` python
free_time = 30

tasks = [
    {"name": "DSA", "duration": 20, "priority": 2},
    {"name": "Lab work", "duration": 60, "priority": 1},
    {"name": "Maths", "duration": 15, "priority": 3}
]

for task in tasks:
    if task["duration"] <= free_time:
        print("Suggested:", task["name"])
```

This is only a basic demonstration. A complete scheduler must handle
task ordering, deadlines, overlapping periods, breaks, and rescheduling.

## 11. Questions for real users

Interview approximately 10--15 students initially, including both day
scholars and hostellers. This is an exploratory sample, not a
statistically representative survey.

### Individual study habits

1.  How do you currently plan your daily study schedule?
2.  What do you usually do when you have 20--30 minutes free between
    classes?
3.  How do you decide which subject to study first?
4.  How often do you postpone assignments or lab submissions?
5.  What happens to your study plan when a lecture is cancelled?

### Day scholars and hostellers

6.  Does travelling to college affect your available study time?
7.  What activities usually occupy your time after college?
8.  What are the biggest differences between your college timetable and
    your personal routine?

### Peer study groups

9.  How do you currently arrange group study sessions?
10. What makes it difficult to find a common free period?
11. Would you prefer to share your complete timetable or only your
    available periods?

### Product validation

12. Have you tried any study-planning applications?
13. What was missing from those applications?
14. Would you enter your classes, assignments, and deadlines into one
    application?
15. Which feature would solve your biggest problem?

**Interview tip:** Ask students to describe their actual behaviour from
the previous week. Avoid leading questions such as "Would you use our
amazing application?" Ask what they currently do, what happened most
recently, and what they tried.

## 12. Practical recommendation

### Recommended direction: Smart Free-Time Academic Planner with Peer Study Coordination

Build the individual academic scheduler first. Add group coordination as
a small secondary feature rather than trying to build a large social
platform immediately.

### Minimum viable product (MVP)

**Core modules** 1. Student profile: Day scholar or hosteller. 2.
Timetable manager: Add classes, labs, and personal commitments. 3.
Free-time detector: Find available periods automatically. 4. Task
manager: Add subjects, assignments, and deadlines. 5. Smart scheduler:
Recommend tasks that fit available periods. 6. Group revision: Find
common availability among classmates.

### Development priorities

-   **Must build:** Timetable, free-time detection, task entry, and task
    recommendations.
-   **If time permits:** Group scheduling and rescheduling.
-   **Avoid initially:** Paid AI APIs, complex predictive models,
    automatic college timetable imports, and unnecessary integrations.

### Suggested development stages

  Stage   Work
  ------- -------------------------------------------------
  1       Interview students and validate the problem
  2       Design app screens in Figma
  3       Implement timetable and task management
  4       Build the free-time detection algorithm
  5       Add group availability matching if time permits
  6       Test with real students and prepare the demo

### Suggested project positioning

> A context-aware academic scheduling platform that converts fragmented
> free periods into realistic study opportunities while helping students
> coordinate group revision.

### Final decision to validate

Ask students:

**Do you struggle more with converting irregular free periods into
useful study sessions, or with prioritising academic tasks?**

The answer should determine where most development time goes.

**Practical recommendation:** Build the free-time detector first. It is
demonstrable, technically achievable with beginner-level Python and
JavaScript, and does not require paid APIs or an AI model.
