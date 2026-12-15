# Hackathon Team-Matching Platform: Research and Problem Discovery

## Executive summary

This document explores a campus-focused platform that helps first- and
second-year students find teammates with complementary skills for
hackathons, mini-projects and coding competitions. It also considers how
campus coding clubs and innovation cells could use the platform to
support student team formation.

**Recommended direction:** Build a small web-based **Campus SkillMatch**
MVP. Let students create skill profiles, discover potential teammates,
publish project ideas and identify missing roles. Start with transparent
filters and a simple matching score; do not begin with AI or machine
learning.

**Important research note:** The problem and product directions below
are a research starting point. The existence of similar platforms and
research does not prove that students at a particular campus experience
the problem at the same frequency or would adopt a new platform. Those
claims require interviews and prototype testing.

------------------------------------------------------------------------

## 1. Problem context

### Target users

  -----------------------------------------------------------------------
  User group                          Likely need
  ----------------------------------- -----------------------------------
  First-year students                 Find approachable teammates,
                                      discover opportunities and gain
                                      confidence.

  Second-year students                Find people with skills they lack
                                      and build stronger projects.

  Campus coding clubs                 Help members form teams and
                                      participate in competitions.

  Innovation cells                    Organize student teams and
                                      encourage interdisciplinary
                                      projects.

  Hackathon organizers                Help participants find teammates
                                      before registration deadlines.
  -----------------------------------------------------------------------

### When might the problem occur?

The difficulty may become especially visible when:

1.  A hackathon announcement is shared in college WhatsApp groups.
2.  Students have limited time to register and form teams.
3.  Some students already have a team, while others are still searching.
4.  Students know what they can contribute but do not know whom to
    approach.
5.  Teams form around friendship rather than complementary skills.
6.  A team discovers late that it lacks an important skill, such as
    UI/UX design, frontend development or presentation skills.

### Problem statement

> Students participating in early-stage college hackathons and
> mini-projects may lack a structured, trustworthy and accessible way to
> discover teammates based on complementary skills, interests,
> availability and project goals.

This is a **problem hypothesis**, not a proven statement about all
students.

------------------------------------------------------------------------

## 2. Root causes to investigate

  -----------------------------------------------------------------------
  Possible root cause                 What students may experience
  ----------------------------------- -----------------------------------
  Limited social networks             Students mostly approach friends or
                                      classmates.

  Low visibility of skills            Students cannot easily discover
                                      what others can contribute.

  Skill imbalance                     Teams may have several programmers
                                      but no designer, presenter or
                                      domain researcher.

  Confidence barriers                 Beginners may hesitate to approach
                                      experienced students.

  Time pressure                       Teams are formed quickly after
                                      announcements.

  Fragmented communication            Opportunities and teammate requests
                                      are scattered across groups and
                                      communities.

  Unclear expectations                Students may not know a potential
                                      teammate's availability, commitment
                                      or experience.

  Trust concerns                      Students may be unsure whether
                                      unfamiliar teammates will
                                      contribute reliably.
  -----------------------------------------------------------------------

The problem may have three connected parts:

-   **Discovery:** Finding students with relevant skills.
-   **Compatibility:** Finding people with compatible interests,
    availability and commitment.
-   **Team formation:** Turning a potential match into a working team.

A product that solves only discovery may not solve the complete problem.

------------------------------------------------------------------------

## 3. Current workarounds

These are likely alternatives to investigate locally. Their actual use
on a particular campus must be validated with students.

  -----------------------------------------------------------------------
  Workaround              Advantages              Potential limitations
  ----------------------- ----------------------- -----------------------
  WhatsApp groups         Familiar and quick      Messages get buried;
                                                  skills are difficult to
                                                  filter.

  Telegram groups         Easy to share           Limited structured
                          opportunities and       matching.
                          requests                

  Discord communities     Channels can be         Students must join and
                          organized by event and  actively search
                          interest                communities.

  Asking friends          Familiarity and trust   Limited access beyond
                                                  existing social
                                                  circles.

  Asking seniors          Access to experienced   Depends on personal
                          students                connections and
                                                  availability.

  College coding clubs    Existing technical      Not every student is a
                          communities             member or active
                                                  participant.

  LinkedIn                Professional profiles   Not primarily designed
                          and networking          for quick campus team
                                                  formation.

  Devpost                 Hackathon project and   Often tied to events
                          team-up discovery       and the platform's
                                                  hackathon ecosystem.
  -----------------------------------------------------------------------

**Research takeaway:** The idea is not entirely new. The opportunity may
be to make teammate discovery more accessible, beginner-friendly and
relevant to a campus, rather than simply copying an existing hackathon
networking platform.

------------------------------------------------------------------------

## 4. Existing products and research

### Products and platforms to examine

  ---------------------------------------------------------------------------------
  Product or platform               Relevant capability     What to learn from it
  --------------------------------- ----------------------- -----------------------
  [Devpost](https://devpost.com/)   Hackathon discovery,    Event-based team
                                    project pages and       formation and project
                                    team-building workflows listings.

  [Discord](https://discord.com/)   Community channels and  How communities
                                    group communication     organize event-specific
                                                            discussions.

  [Major League Hacking             Student hackathon       How hackathon
  (MLH)](https://mlh.io/)           ecosystem and           communities support
                                    educational resources   participants.
  ---------------------------------------------------------------------------------

Other student team-matching prototypes and projects may exist on project
showcase sites. Treat a prototype as evidence that an implementation was
built, not evidence of widespread adoption or product-market fit.

### Academic research themes

Research on student software teams and software-team recommendation
points to several useful themes:

-   Team formation is an important part of software engineering
    education.
-   Communication, contribution and collaboration matter alongside
    technical expertise.
-   Recommendation systems can consider competence, collaboration and
    previous cooperation.
-   Complementary skills may be more useful than simply matching people
    with identical skills.

Useful research starting points include:

-   [PubMed Central](https://pmc.ncbi.nlm.nih.gov/) --- search for
    studies on forming and assessing student teams in software
    engineering courses.
-   [Google Scholar](https://scholar.google.com/) --- search for
    "software team recommendation complementary skills", "student team
    formation software engineering" and "team formation complementary
    skills".
-   [ACM Digital Library](https://dl.acm.org/) --- research on
    collaborative software teams and team formation.

**Caution:** Before citing an individual paper in a pitch deck, verify
its exact title, authors, publication year, methods and findings from
the paper itself. A research result from one educational setting should
not be generalized to every college or hackathon.

------------------------------------------------------------------------

## 5. Gaps and opportunities

  -----------------------------------------------------------------------
  Potential gap                       Product opportunity
  ----------------------------------- -----------------------------------
  Students may not know how to        Beginner-friendly skill profiles
  describe their skills               with examples.

  Experience levels may be unclear    Display beginner, intermediate and
                                      advanced levels.

  Similar-skill matching can produce  Recommend complementary skills.
  unbalanced teams                    

  Availability may be overlooked      Include schedules and expected
                                      commitment.

  Students may hesitate to approach   Simple, low-pressure connection
  strangers                           requests.

  Team members may have different     Include project goals and
  expectations                        collaboration preferences.

  General platforms may not reflect   College-specific discovery and
  campus communities                  verified campus membership.

  Teams may not know what roles are   Suggest missing roles based on
  missing                             project requirements.

  Joining a team does not guarantee   Add a lightweight commitment
  participation                       confirmation.
  -----------------------------------------------------------------------

### Example: complementary team formation

A student has basic Python knowledge and wants to build a project. A
matching system might surface:

-   A student interested in UI/UX design and Figma.
-   A student interested in research, documentation and presenting.

The aim is not necessarily to find the most experienced people. It is to
help students find people who can contribute different skills and learn
together.

This is an illustrative example, not a real user match.

------------------------------------------------------------------------

## 6. Three feasible solution directions

### Direction 1: Campus SkillMatch

**Best beginner option; low development effort.**

A platform where students create profiles, list skills and discover
potential teammates.

**Core features**

-   Student registration and profile creation.
-   Skill selection and proficiency level.
-   Interests and preferred domains.
-   Availability and commitment.
-   Search and filter students.
-   Connection requests.
-   Create a team and share a project description.

**Example user journey**

1.  A student signs up.
2.  They list Python, HTML and CSS at beginner level.
3.  They select web development and AI as interests.
4.  They choose an upcoming hackathon.
5.  They search for students with design or frontend skills.
6.  They send a connection request.
7.  The other student accepts.
8.  They form a team.

**Suggested technology**

  Layer                  Technology
  ---------------------- ------------------------------------
  Frontend               HTML, CSS and JavaScript, or React
  Backend and database   Supabase or Firebase
  Authentication         Supabase Auth or Firebase Auth
  Hosting                Vercel or Netlify
  Version control        GitHub

No paid AI API is required.

**Simple matching formula**

Start with a transparent score:

`Score = 0.40S + 0.25I + 0.20A + 0.15G`

Where:

-   `S` = complementary skill fit (0--100)
-   `I` = shared interest (0--100)
-   `A` = availability compatibility (0--100)
-   `G` = project goal alignment (0--100)

These weights are proposed starting assumptions, not scientifically
established values. Adjust them after user testing. Explain to users why
a person is recommended.

### Direction 2: Smart Team Builder

**Moderate development effort.**

Instead of only finding individuals, the system helps students create
balanced teams.

**Core features**

-   Create a project or hackathon listing.
-   Describe the project idea.
-   Specify required roles.
-   Enter existing team members.
-   Identify missing skills.
-   Recommend potential teammates.
-   Explain why each person is recommended.

**Example**

A team creating a "Smart Campus Assistant" might have:

  Role                      Status
  ------------------------- --------
  Frontend developer        Filled
  Backend developer         Needed
  UI/UX designer            Needed
  Documentation/presenter   Filled

The platform can help the team find students interested in backend
development or UI/UX and campus technology.

The key shift is from **"Who has skills similar to mine?"** to **"Who
has the skills our project is missing?"**

This can be implemented with database queries and simple scoring;
machine learning is not necessary.

### Direction 3: Campus Build Community

**Moderate to high development effort.**

A broader platform combining teammate discovery with a campus project
community.

**Core features**

-   Student skill profiles.
-   Hackathon announcements.
-   Mini-project listings.
-   Team formation and open positions.
-   Project progress updates.
-   Beginner-friendly collaboration opportunities.
-   Coding club and innovation cell dashboards.

**Example workflow**

1.  A coding club announces a campus hackathon.
2.  Students browse the event.
3.  Students mark themselves as looking for a team.
4.  They publish their skills and interests.
5.  Teams advertise open positions.
6.  Students request to join.
7.  Teams share progress updates.

**Potential differentiator:** Students can find teammates even when
there is no active hackathon. This could make the platform useful
throughout the academic year.

### Comparison

  -----------------------------------------------------------------------------
  Criteria                SkillMatch        Smart Team        Build Community
                                            Builder           
  ----------------------- ----------------- ----------------- -----------------
  Beginner-friendliness   Excellent         Good              Moderate

  Development time        Low               Medium            Medium--high

  Paid API required       No                No                No

  Main feature            Student discovery Team composition  Campus ecosystem

  Technical complexity    Low               Medium            Medium--high

  Demo potential          Good              Very good         Very good

  Main challenge          Getting enough    Useful matching   Building an
                          profiles          logic             active community
  -----------------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Recommended MVP: SkillMatch Campus

Combine Direction 1 with one carefully chosen feature from Direction 2.

### Minimum features

1.  **Student profiles:** Skills, experience, interests and
    availability.
2.  **Find teammates:** Search and filter students by skills and
    interests.
3.  **Project board:** Post ideas and specify missing roles.
4.  **Join requests:** Request, accept or decline invitations.
5.  **Complementary skill suggestions:** If a project needs UI/UX,
    surface students with relevant design skills and compatible
    interests.

### Avoid in the first version

-   AI chatbot.
-   AI-generated compatibility scores.
-   Real-time messaging.
-   Video calls.
-   Complex personality tests.
-   Machine-learning recommendation engines.
-   Separate native mobile apps.
-   Payment systems.

A small web application with a working database is enough to demonstrate
the core idea.

### Free or low-cost technology

-   [React documentation](https://react.dev/)
-   [Supabase pricing](https://supabase.com/pricing)
-   [Vercel pricing](https://vercel.com/pricing)
-   [GitHub pricing](https://github.com/pricing)

Free tiers and usage limits can change. Check current pricing before
deployment. Avoid collecting unnecessary personal information.

------------------------------------------------------------------------

## 8. Verified facts, hypotheses and unknowns

### Facts supported by public resources

-   Hackathon platforms such as Devpost provide event and
    project-related team-building workflows.
-   Discord provides community communication and channel organization.
-   MLH supports a student hackathon ecosystem.
-   Academic research examines student team formation, communication,
    collaboration and software-team recommendation.

These facts establish that the broader problem area and possible
solutions have been explored. They do **not** establish demand at your
campus.

### Hypotheses to validate

1.  First- and second-year students have more difficulty finding
    teammates than experienced students.
2.  Students primarily use WhatsApp and personal connections to form
    teams.
3.  Complementary skills matter more than matching with friends.
4.  Beginners may be reluctant to approach experienced students.
5.  Students would prefer a college-specific platform over a general
    networking platform.
6.  Students would maintain profiles and update availability.
7.  Campus coding clubs would promote or manage team formation through
    such a platform.

These are reasonable product hypotheses, not verified user findings.

### Unknowns requiring research

  -----------------------------------------------------------------------
  Unknown                             How to investigate
  ----------------------------------- -----------------------------------
  How often does the problem occur?   Interview students who recently
                                      participated in hackathons.

  How long does team formation take?  Ask about their most recent
                                      experience.

  Which skills are hardest to find?   Collect open-ended responses and
                                      compare them.

  Would students use another          Test a prototype with real
  platform?                           students.

  Would clubs adopt it?               Interview club coordinators.

  What makes students trust a         Ask about successful and
  teammate?                           unsuccessful collaborations.

  Would students disclose their skill Test profile creation with
  levels?                             beginners.
  -----------------------------------------------------------------------

**Research limitation:** There is evidence that similar problems and
solutions have been discussed and implemented. There is not yet evidence
that a particular campus has enough demand to justify a standalone
product.

------------------------------------------------------------------------

## 9. Questions to ask real users

Conduct approximately 10--15 student interviews and 2--3 interviews with
coding club or innovation cell organizers. These are practical discovery
targets, not statistically representative sample sizes.

### Questions for first- and second-year students

Ask about experiences before introducing your proposed solution.

**Understanding their experiences**

1.  Have you participated in a hackathon, coding competition or
    mini-project?
2.  How did you find your teammates for your last project?
3.  Tell me about the last time you needed someone with a particular
    technical skill.
4.  How long did it take you to form your team?
5.  Have you ever missed an opportunity because you could not find
    teammates?

**Understanding difficulties**

6.  What was the hardest part of finding teammates?
7.  Have you ever joined a team where everyone's skills were too
    similar?
8.  Have you struggled to approach students outside your friend circle?
9.  What happens when your team is missing an important skill?
10. What makes you trust someone enough to work with them?

**Understanding possible solutions**

11. Where would you currently look for a teammate?
12. What information would you want to see before inviting someone?
13. Would availability and commitment matter when selecting teammates?
14. Would you prefer joining an existing project or creating a new team?
15. What would make you use a dedicated teammate-finding platform
    instead of WhatsApp?

### Questions for coding club and innovation cell organizers

1.  How do students currently form teams for college hackathons?
2.  Do students approach you asking for help finding teammates?
3.  Which roles or skills are commonly missing from student teams?
4.  What difficulties do you face when organizing team formation?
5.  Would a centralized student directory help your organization?
6.  Would you publish events and open team positions on such a platform?
7.  What features would make this useful enough for your club to adopt?

### Interview technique

Do not begin with: "Would you use our application?"

People often say yes to be supportive. Instead ask:

> "Can you show me how you found your last hackathon teammate?"

Real past behaviour is more useful than hypothetical enthusiasm.

------------------------------------------------------------------------

## 10. Seven-day research and development plan

  -----------------------------------------------------------------------
  Day                     Activity                Expected output
  ----------------------- ----------------------- -----------------------
  1                       Interview students and  Recurring difficulties
                          club organizers         and existing
                                                  workarounds

  2                       Define users, scope and User personas, feature
                          UI                      list and simple
                                                  prototype

  3                       Build student profiles  Registration, skills
                                                  and availability

  4                       Build discovery         Student search, filters
                                                  and complementary
                                                  suggestions

  5                       Build team formation    Project posts, missing
                                                  roles and join requests

  6                       Test with students      Feedback and workflow
                                                  fixes

  7                       Prepare presentation    Working demo,
                                                  validation findings and
                                                  architecture
  -----------------------------------------------------------------------

### Suggested division of work for four members

  Member     Responsibility
  ---------- ------------------------------------------------------
  Member 1   Frontend and UI
  Member 2   Backend and database
  Member 3   Matching logic and project functionality
  Member 4   User research, testing, integration and presentation

Everyone should understand the complete product, even when
responsibilities are divided.

------------------------------------------------------------------------

## 11. Demonstrating the idea to judges

Tell a simple before-and-after story.

**Before the platform:** A first-year student wants to participate in a
hackathon. They know basic Python but cannot find a designer or frontend
developer. They message different groups and receive no useful response.

**After the platform:** They create a profile, select their skills and
availability, post a project idea, identify missing roles and discover
suitable students. The platform explains why potential teammates are
recommended and lets them send requests.

### Suggested success metrics

  -----------------------------------------------------------------------
  Metric                              What it measures
  ----------------------------------- -----------------------------------
  Profile completion rate             Whether students are willing to
                                      create profiles

  Successful connection rate          Whether discovery leads to
                                      meaningful connections

  Time to first relevant match        Whether discovery becomes faster

  Team formation rate                 Whether students actually form
                                      teams

  Match acceptance rate               Whether recommendations are
                                      relevant

  Repeat usage                        Whether students find ongoing value
  -----------------------------------------------------------------------

Do not claim improvements until you have tested them. A successful demo
should show that users can complete the team-formation process, not just
that a matching algorithm runs.

------------------------------------------------------------------------

## 12. Final recommendation

Start with **Campus SkillMatch**, incorporating the missing-role feature
from Smart Team Builder.

Why this direction:

1.  **Manageable scope:** It can be built without advanced algorithms or
    paid APIs.
2.  **Clear problem:** Teammate discovery is easier to explain and
    demonstrate than a complete campus collaboration ecosystem.
3.  **Visible functionality:** Judges can see profiles, skill filters,
    project listings and recommendations working.
4.  **Room for innovation:** Complementary skill matching,
    beginner-friendly profiles and availability can distinguish the
    implementation.
5.  **Future scalability:** Coding clubs and innovation cells could
    eventually use it to organize team formation.

### Proposed unique selling point

> A campus-focused team formation platform that connects students based
> on complementary skills, shared interests, availability and project
> goals, helping beginners find the right people to build with.

### Validate these three things before committing to development

-   Do students genuinely have difficulty finding teammates, or is the
    bigger issue finding committed teammates?
-   Do students want individual teammate recommendations or complete
    team suggestions?
-   Would coding clubs actively use and promote a platform like this?

The answers may change the product direction.

**Final mentor advice:** Do not start by building an AI-powered matching
platform. First prove that students need better teammate discovery.
Build a simple system that solves that problem reliably. A small, tested
product with genuine student feedback is stronger than a complicated
application with features nobody has validated.
