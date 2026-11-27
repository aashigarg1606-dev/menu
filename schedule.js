/* =========================================================
   ABESPHERE - MT-2 DATESHEET DATA
   Source: ABES/COE/2026-27/050 (issued 23 Nov 2026)
   NOTE: The college calls this a "Tentative" datesheet.
   To update it later, edit ONLY this file.
========================================================= */

const EXAM_NAME = "MT-2";

const EXAM_INFO = {
    title: "Mid Term 2 Examinations",
    session: "Odd Semester, Session 2026-27",
    ref: "ABES/COE/2026-27/050",
    issued: "23 November 2026",
    tentative: true
};

/* All papers run 3:00 PM - 4:15 PM (IST) */
const EXAM_START_TIME = "15:00";
const EXAM_END_TIME = "16:15";

/* p(date, paper code, paper name, optional note) */
const p = (date, code, name, note = "") => ({ date, code, name, note });

const SCHEDULES = {

    /* ---------- B.Tech 1st year ---------- */

    // CSE (8-15), DS, ECE, ME
    btech1_b: [
        p("2026-11-30", "25AS102", "Fundamentals of Linear Algebra and Statistics"),
        p("2026-12-01", "25CS101", "Programming in C++"),
        p("2026-12-02", "25HU102", "Design Thinking Innovation and Entrepreneurship"),
        p("2026-12-03", "25ME101", "Basics of Mechanical & Automation Engineering"),
        p("2026-12-04", "25HU101", "Soft Skills"),
        p("2026-12-07", "25EC101", "Basics of Electronics Engineering")
    ],

    // CSE (1-7), AIML, ELCE
    btech1_a: [
        p("2026-11-30", "25AS102", "Fundamentals of Linear Algebra and Statistics"),
        p("2026-12-01", "25CS101", "Programming in C++"),
        p("2026-12-02", "25AI101", "Essentials of AI"),
        p("2026-12-03", "25AS101", "Applied Physics"),
        p("2026-12-04", "25AS103", "Environment & Sustainability"),
        p("2026-12-07", "25EL101", "Basics of Electrical Engineering")
    ],

    /* ---------- B.Tech 2nd year ---------- */

    // CSE-1, CSE-2
    btech2_cse12: [
        p("2026-11-30", "25OE309", "Discrete Mathematics"),
        p("2026-12-01", "25CS301", "Object Oriented Programming Paradigm"),
        p("2026-12-02", "25CS302", "Operating System"),
        p("2026-12-03", "25VA301 / 25VA302", "Data Visualization / Fundamentals of Cloud Computing", "Elective: attend the one you opted for"),
        p("2026-12-04", "25HU302", "Technical Communication"),
        p("2026-12-07", "25CS303", "Advanced Data Structure")
    ],

    // CSE-3, CSEDS, AIML
    btech2_cse3: [
        p("2026-11-30", "25AS301", "Applied Maths for Computing Applications"),
        p("2026-12-01", "25CS301", "Object Oriented Programming Paradigm"),
        p("2026-12-02", "25CS302", "Operating System"),
        p("2026-12-03", "25VA301 / 25VA302", "Data Visualization / Fundamentals of Cloud Computing", "Elective: attend the one you opted for"),
        p("2026-12-04", "25HU301", "Universal Human Values & Professional Ethics"),
        p("2026-12-07", "25CS303", "Advanced Data Structure")
    ],

    // ELCE
    btech2_elce: [
        p("2026-11-30", "25AS302", "Applied Mathematics for Engineering Applications"),
        p("2026-12-01", "25EL301", "Digital Electronics"),
        p("2026-12-02", "25EL302", "Electrical Measurements & Instrumentation"),
        p("2026-12-03", "25VA304 / 25VA305", "Electric Vehicle Fundamentals / Sensors and Instrumentation", "Elective: attend the one you opted for"),
        p("2026-12-04", "25HU301", "Universal Human Values & Professional Ethics"),
        p("2026-12-07", "25CS303", "Advanced Data Structure")
    ],

    // ECE
    btech2_ece: [
        p("2026-11-30", "25EC301", "Electronic Devices"),
        p("2026-12-01", "25EC302", "Network and Systems"),
        p("2026-12-02", "25EC303", "Digital System Design"),
        p("2026-12-03", "25VA301 / 25HAI301", "Data Visualization", "Regular / Honors Degree"),
        p("2026-12-04", "25HU302", "Technical Communication"),
        p("2026-12-07", "25OE306", "Advance Data Structures"),
        p("2026-12-08", "25VA303 / 25HEC301", "Electronic Circuit Design using SPICE Modelling", "Regular / Honors Degree")
    ],

    // ME
    btech2_me: [
        p("2026-11-30", "25AS302", "Applied Mathematics for Engineering Applications"),
        p("2026-12-01", "25ME301", "Material Science and Engineering"),
        p("2026-12-02", "25ME302", "Engineering Thermodynamics"),
        p("2026-12-03", "25ME303", "Mechanics of Solid"),
        p("2026-12-04", "25HU301", "Universal Human Values & Professional Ethics"),
        p("2026-12-07", "25VA305 / 25VA306", "Sensors and Instrumentation / Fundamentals of Digital Automotive & Design", "Elective: attend the one you opted for")
    ],

    /* ---------- BCA ---------- */

    bca1: [
        p("2026-11-30", "26BC101", "Introduction to New Age Computer Science"),
        p("2026-12-01", "26BC103", "Computer Organization"),
        p("2026-12-02", "26BC104", "Foundations of Mathematics-I"),
        p("2026-12-03", "26MD101", "Environment and Sustainability"),
        p("2026-12-04", "26VA101", "Professional Communication"),
        p("2026-12-07", "26BC102", "Problem Solving in C")
    ],

    /* ---------- MCA ---------- */

    mca1: [
        p("2026-11-30", "25CA101", "Data Structure Using C++"),
        p("2026-12-01", "25CA102", "Operating System"),
        p("2026-12-02", "25CA103", "Essentials of Mathematics"),
        p("2026-12-03", "25VC101", "Web Designing-I"),
        p("2026-12-04", "25HM101", "Soft Skills-I"),
        p("2026-12-07", "25CA104", "Essentials of AI")
    ],

    mca2: [
        p("2026-11-30", "25CA301", "Design and Analysis of Algorithm"),
        p("2026-12-01", "25CA303", "Computer Networks"),
        p("2026-12-02", "25DE001 / 25DE002 / 25DE003", "Block chain / Data Analytics / Cyber security", "Elective: attend the one you opted for"),
        p("2026-12-03", "25CA304_E1 / 25CA304_E2", "Advance Machine Learning / Cloud Technology-II", "Elective: attend the one you opted for"),
        p("2026-12-04", "25CA302", "Agile S/w Development & S/w Testing")
    ],

    /* ---------- M.Tech ---------- */

    mtech1_cse: [
        p("2026-11-30", "26MCS101", "Advance Data Structures & Algorithms"),
        p("2026-12-01", "26MCS022", "Cloud Computing & DevOps"),
        p("2026-12-02", "26MCS102", "Distributed System"),
        p("2026-12-03", "26MCS011", "Machine Learning"),
        p("2026-12-04", "26MVA101", "Mathematical Computing and Research Methodology")
    ],

    mtech1_ece: [
        p("2026-11-30", "25MEC101", "Advanced Engineering Mathematics"),
        p("2026-12-01", "25MEC102", "Advanced Digital Communication"),
        p("2026-12-02", "25MEC012", "Information Theory"),
        p("2026-12-03", "25MEC021", "Optical Communication"),
        p("2026-12-04", "25MHU101", "Research Process & Methodology")
    ]
};

/* Optional extra papers for 2nd-year students (Tue 8 Dec) */
const MINOR_HONORS = {
    none: null,
    ev: p("2026-12-08", "25MEV301 / 25HEV301", "Electric Vehicle Fundamentals", "Minor / Honors Degree"),
    analytics: p("2026-12-08", "25MAI301", "Introduction to Data Analytics", "Minor Degree")
};

/* What students pick on the login page */
const PROGRAMS = [
    // B.Tech 1st year
    { id: "bt1-cse-a",  group: "B.Tech 1st Year", label: "CSE (Sections 1-7)",  year: 1, schedule: "btech1_a" },
    { id: "bt1-aiml",   group: "B.Tech 1st Year", label: "AIML",                year: 1, schedule: "btech1_a" },
    { id: "bt1-elce",   group: "B.Tech 1st Year", label: "ELCE",                year: 1, schedule: "btech1_a" },
    { id: "bt1-cse-b",  group: "B.Tech 1st Year", label: "CSE (Sections 8-15)", year: 1, schedule: "btech1_b" },
    { id: "bt1-ds",     group: "B.Tech 1st Year", label: "DS",                  year: 1, schedule: "btech1_b" },
    { id: "bt1-ece",    group: "B.Tech 1st Year", label: "ECE",                 year: 1, schedule: "btech1_b" },
    { id: "bt1-me",     group: "B.Tech 1st Year", label: "ME",                  year: 1, schedule: "btech1_b" },

    // B.Tech 2nd year
    { id: "bt2-cse1",   group: "B.Tech 2nd Year", label: "CSE-1",               year: 2, schedule: "btech2_cse12" },
    { id: "bt2-cse2",   group: "B.Tech 2nd Year", label: "CSE-2",               year: 2, schedule: "btech2_cse12" },
    { id: "bt2-cse3",   group: "B.Tech 2nd Year", label: "CSE-3",               year: 2, schedule: "btech2_cse3" },
    { id: "bt2-csds",   group: "B.Tech 2nd Year", label: "CSEDS",               year: 2, schedule: "btech2_cse3" },
    { id: "bt2-aiml",   group: "B.Tech 2nd Year", label: "AIML",                year: 2, schedule: "btech2_cse3" },
    { id: "bt2-elce",   group: "B.Tech 2nd Year", label: "ELCE",                year: 2, schedule: "btech2_elce" },
    { id: "bt2-ece",    group: "B.Tech 2nd Year", label: "ECE",                 year: 2, schedule: "btech2_ece" },
    { id: "bt2-me",     group: "B.Tech 2nd Year", label: "ME",                  year: 2, schedule: "btech2_me" },

    // BCA
    { id: "bca1",       group: "BCA",             label: "BCA 1st Year",        year: 1, schedule: "bca1" },

    // MCA
    { id: "mca1",       group: "MCA",             label: "MCA 1st Year",        year: 1, schedule: "mca1" },
    { id: "mca2",       group: "MCA",             label: "MCA 2nd Year",        year: 2, schedule: "mca2" },

    // M.Tech
    { id: "mt1-cse",    group: "M.Tech",          label: "M.Tech CSE 1st Year", year: 1, schedule: "mtech1_cse" },
    { id: "mt1-ece",    group: "M.Tech",          label: "M.Tech ECE 1st Year", year: 1, schedule: "mtech1_ece" }

    // schedule.js - Data definitions for ABESphere application

// ==== Exam Constants ====
const EXAM_NAME = "MT-2";           // e.g., Mid‑Term 2
const EXAM_START_TIME = "15:00";    // 24‑hour format
const EXAM_END_TIME = "16:15";      // 24‑hour format

// ==== Programme Definitions ====
const PROGRAMS = [
  { id: "btech2_ece", label: "B.Tech 2nd Year – ECE",   group: "B.Tech 2nd Year", schedule: "btech2_ece" },
  { id: "btech2_cse", label: "B.Tech 2nd Year – CSE",   group: "B.Tech 2nd Year", schedule: "btech2_cse" },
  { id: "bca",       label: "BCA",                     group: "BCA",             schedule: "bca" },
  { id: "mca",       label: "MCA",                     group: "MCA",             schedule: "mca" },
  { id: "mtech",     label: "M.Tech",                  group: "M.Tech",           schedule: "mtech" }
];

// ==== Datesheet Schedules ====
// Keys must match the `schedule` field of a programme above.
const SCHEDULES = {
  btech2_ece: [
    { date: "2023-12-01", name: "Signals & Systems",        code: "EE101", note: "" },
    { date: "2023-12-03", name: "Electronic Devices",       code: "EE102", note: "" },
    { date: "2023-12-05", name: "Digital Logic",            code: "EE103", note: "" },
    { date: "2023-12-07", name: "Microprocessors",          code: "EE104", note: "" }
    // …add remaining papers
  ],
  btech2_cse: [
    { date: "2023-12-01", name: "Data Structures",         code: "CS201", note: "" },
    { date: "2023-12-03", name: "Algorithms",              code: "CS202", note: "" },
    { date: "2023-12-05", name: "Computer Organization",   code: "CS203", note: "" },
    { date: "2023-12-07", name: "Operating Systems",       code: "CS204", note: "" }
  ],
  bca: [
    { date: "2023-12-02", name: "Programming Fundamentals",code: "BC101", note: "" },
    { date: "2023-12-04", name: "Web Technologies",        code: "BC102", note: "" }
  ],
  mca: [
    { date: "2023-12-02", name: "Advanced DBMS",           code: "MC201", note: "" },
    { date: "2023-12-04", name: "Distributed Systems",     code: "MC202", note: "" }
  ],
  mtech: [
    { date: "2023-12-03", name: "Research Methodology",    code: "MT301", note: "" },
    { date: "2023-12-05", name: "Special Topics",          code: "MT302", note: "" }
  ]
};

// ==== Minor / Honors Papers (optional) ====
const MINOR_HONORS = {
  // Example entry – add or remove as needed
  honors_ece_signal: { date: "2023-12-09", name: "Advanced Signal Processing (Honors)", code: "EE199", note: "Honors" }
};

// ==== Exam Meta Information ====
const EXAM_INFO = {
  tentative: true,                     // set to false once dates are final
  ref: "ABES University Academic Calendar 2023‑24",
  issued: "2023‑08‑15"
};

// ==== Panic‑Mode / Cram Data (optional) ====
const PYQ_CRAM_DATA = {
  // "Signals & Systems": { topics: ["Fourier Transform","Laplace Transform"], summaries:["Key formulas…"] },
  // "Data Structures":   { topics: ["Trees","Graphs"],               summaries:["BST ops quick‑review…"] }
};
];