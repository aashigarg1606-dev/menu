/* =========================================================
   ABESPHERE - MAIN SCRIPT
   Requires schedule.js to be loaded first.
   (No API keys belong in this file. Keep them on a backend.)
========================================================= */

/* ---------- Small helpers ---------- */

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

const store = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            showToast("Could not save. Your browser storage may be full or blocked.", "error");
        }
    },
    remove(key) {
        try { localStorage.removeItem(key); } catch { /* ignore */ }
    }
};

function showToast(message, type = "info") {
    const box = $("toasts");
    const toast = el("div", "toast " + type, message);
    box.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}


/* =========================================================
   USER + PROGRAMME
========================================================= */

let user = loadUser();

function loadUser() {
    const saved = store.get("abesUser", null);
    if (!saved || typeof saved !== "object") return null;
    if (!saved.studentId || !getProgram(saved.programId)) return null;
    if (!(saved.minor in MINOR_HONORS)) saved.minor = "none";
    return saved;
}

function getProgram(id) {
    return PROGRAMS.find((prog) => prog.id === id) || null;
}

function populateProgramSelect(select, selectedId) {
    select.innerHTML = "";

    const placeholder = el("option", "", "Select your programme and branch");
    placeholder.value = "";
    select.appendChild(placeholder);

    const groups = {};
    PROGRAMS.forEach((prog) => {
        if (!groups[prog.group]) {
            groups[prog.group] = el("optgroup");
            groups[prog.group].label = prog.group;
            select.appendChild(groups[prog.group]);
        }
        const option = el("option", "", prog.label);
        option.value = prog.id;
        groups[prog.group].appendChild(option);
    });

    select.value = selectedId || "";
}

/* Minor / Honors only applies to B.Tech 2nd year */
function toggleMinor(programSelect, wrap) {
    const prog = getProgram(programSelect.value);
    const show = prog && prog.group === "B.Tech 2nd Year";
    wrap.classList.toggle("hidden", !show);
}

function programText(u) {
    const prog = getProgram(u.programId);
    if (!prog) return "";
    return prog.group === "BCA" || prog.group === "MCA" || prog.group === "M.Tech"
        ? prog.label
        : prog.group + " - " + prog.label;
}


/* =========================================================
   LOGIN / LOGOUT
========================================================= */

function initLogin() {
    const programSelect = $("loginProgram");
    populateProgramSelect(programSelect, "");

    programSelect.addEventListener("change", () => {
        toggleMinor(programSelect, $("loginMinorWrap"));
    });

    $("loginForm").addEventListener("submit", (event) => {
        event.preventDefault();

        const name = $("loginName").value.trim();
        const studentId = $("loginId").value.trim();
        const programId = programSelect.value;
        const error = $("loginError");

        error.textContent = "";

        if (name.length < 2) {
            error.textContent = "Enter your full name.";
            return;
        }

        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(studentId);
const isPlainId = /^[A-Za-z0-9._/-]{5,30}$/.test(studentId);
if ((!isEmail && !isPlainId) || studentId.length > 80) {
    error.textContent = "Enter a valid Student ID (5-30 chars, no spaces) or college email.";
    return;
}  

        if (!programId) {
            error.textContent = "Select your programme and branch to see your datesheet.";
            return;
        }

        const minorWrapVisible = !$("loginMinorWrap").classList.contains("hidden");

        user = {
            name: name,
            studentId: studentId,
            programId: programId,
            minor: minorWrapVisible ? $("loginMinor").value : "none"
        };

        store.set("abesUser", user);

        $("loginForm").reset();
        toggleMinor(programSelect, $("loginMinorWrap"));

        applyAuthState();
        window.scrollTo(0, 0);
        showToast("Welcome to ABESphere, " + user.name.split(" ")[0] + "!", "success");
    });

    $("logoutBtn").addEventListener("click", logout);
}

function logout() {
    exitExamMode();
    store.remove("abesUser");
    user = null;
    selectedSubject = "";
    applyAuthState();
    window.scrollTo(0, 0);
    showToast("You have been logged out.");
}

function applyAuthState() {
    document.body.classList.toggle("logged-out", !user);

    if (user) {
        renderAll();
    }
}


/* =========================================================
   PROFILE
========================================================= */

function initProfile() {
    const programSelect = $("profileProgram");
    populateProgramSelect(programSelect, "");

    programSelect.addEventListener("change", () => {
        toggleMinor(programSelect, $("profileMinorWrap"));
    });

    $("saveProfileBtn").addEventListener("click", () => {
        if (!user) return;

        const name = $("profileNameInput").value.trim();
        const programId = programSelect.value;

        if (name.length < 2) {
            showToast("Enter a valid name.", "error");
            return;
        }

        if (!programId) {
            showToast("Select your programme and branch.", "error");
            return;
        }

        const minorVisible = !$("profileMinorWrap").classList.contains("hidden");

        user.name = name;
        user.programId = programId;
        user.minor = minorVisible ? $("profileMinor").value : "none";

        store.set("abesUser", user);

        selectedSubject = "";
        renderAll();
        showToast("Profile saved. Your datesheet has been updated.", "success");
    });
}

function renderProfile() {
    $("profileName").textContent = user.name;
    $("profileStudentId").textContent = user.studentId;
    $("profileNameInput").value = user.name;
    $("profileProgram").value = user.programId;
    toggleMinor($("profileProgram"), $("profileMinorWrap"));
    $("profileMinor").value = user.minor || "none";

    $("topbarName").textContent = user.name.split(" ")[0];
    $("welcomeTag").textContent = "WELCOME, " + user.name.toUpperCase();
    $("welcomeProgram").textContent = programText(user);
}


/* =========================================================
   MT-2 PAPERS FOR THE LOGGED-IN STUDENT
========================================================= */

function toDate(dateString, time) {
    // Datesheet times are IST (+05:30), whatever the device time zone is.
    return new Date(dateString + "T" + time + ":00+05:30");
}

function getPapers() {
    if (!user) return [];

    const prog = getProgram(user.programId);
    const base = (prog && SCHEDULES[prog.schedule]) ? SCHEDULES[prog.schedule].slice() : [];

    const extra = MINOR_HONORS[user.minor];
    if (extra) base.push(extra);

    return base
        .map((paper) => ({
            ...paper,
            start: toDate(paper.date, EXAM_START_TIME).getTime(),
            end: toDate(paper.date, EXAM_END_TIME).getTime()
        }))
        .sort((a, b) => a.start - b.start);
}

function paperStatus(paper, now) {
    if (now >= paper.end) return "done";
    if (now >= paper.start) return "live";
    return "upcoming";
}

function formatDay(timestamp) {
    return new Date(timestamp).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata"
    });
}

function getSubjects() {
    const names = [];

    getPapers().forEach((paper) => {
        paper.name.split(" / ").forEach((part) => {
            const clean = part.trim();
            if (clean && !names.includes(clean)) names.push(clean);
        });
    });

    return names;
}


/* =========================================================
   DATESHEET TABLE
========================================================= */

let datesheetKey = "";

function renderDatesheet(force) {
    const papers = getPapers();
    const now = Date.now();

    const key = papers.map((paper) => paperStatus(paper, now)).join(",") + "|" + (user ? user.programId + user.minor : "");
    if (!force && key === datesheetKey) return;
    datesheetKey = key;

    const body = $("datesheetBody");
    body.innerHTML = "";

    const prog = getProgram(user.programId);
    $("datesheetSub").textContent = prog
        ? "Showing papers for " + programText(user) + ". All papers run 3:00 PM to 4:15 PM."
        : "";

    $("datesheetNotice").textContent =
        (EXAM_INFO.tentative ? "Tentative datesheet. " : "") +
        "Source: " + EXAM_INFO.ref + ", issued " + EXAM_INFO.issued +
        ". Confirm with your department if anything changes.";

    const nextIndex = papers.findIndex((paper) => paperStatus(paper, now) !== "done");

    papers.forEach((paper, index) => {
        const status = paperStatus(paper, now);
        const row = el("tr", "paper-" + status);

        const dateCell = el("td", "", formatDay(paper.start));
        dateCell.dataset.label = "Date";

        const nameCell = el("td");
        nameCell.dataset.label = "Paper";
        nameCell.appendChild(el("strong", "", paper.name));
        if (paper.note) nameCell.appendChild(el("span", "paper-note", paper.note));

        const codeCell = el("td", "", paper.code);
        codeCell.dataset.label = "Code";

        const timeCell = el("td", "", "3:00 PM - 4:15 PM");
        timeCell.dataset.label = "Time";

        const statusCell = el("td");
        statusCell.dataset.label = "Status";

        let label = "Upcoming";
        let cls = "badge";
        if (status === "done") { label = "Done"; cls += " badge-done"; }
        else if (status === "live") { label = "In progress"; cls += " badge-live"; }
        else if (index === nextIndex) { label = "Next"; cls += " badge-next"; }
        statusCell.appendChild(el("span", cls, label));

        row.append(dateCell, nameCell, codeCell, timeCell, statusCell);
        body.appendChild(row);
    });
}


/* =========================================================
   COUNTDOWN (counts down to YOUR next paper)
========================================================= */

function updateCountdown() {
    if (!user) return;

    const papers = getPapers();
    const now = Date.now();

    const box = $("countdown");
    const paperEl = $("countdownPaper");
    const whenEl = $("countdownWhen");
    const title = $("countdownTitle");

    const live = papers.find((paper) => paperStatus(paper, now) === "live");
    const next = papers.find((paper) => paperStatus(paper, now) === "upcoming");
    const doneCount = papers.filter((paper) => paperStatus(paper, now) === "done").length;

    // Progress
    const total = papers.length;
    const percent = total ? Math.round((doneCount / total) * 100) : 0;
    $("examProgress").style.width = percent + "%";
    $("examProgressText").textContent = total
        ? doneCount + " of " + total + " " + EXAM_NAME + " papers completed"
        : "";

    if (!total) {
        title.textContent = "No papers found";
        paperEl.textContent = "Check your programme in My Profile.";
        whenEl.textContent = "";
        box.innerHTML = "";
        return;
    }

    if (live) {
        title.textContent = "Paper in progress";
        paperEl.textContent = live.name;
        whenEl.textContent = "Ends at 4:15 PM. All the best!";
        box.innerHTML = "";
        renderDatesheet(false);
        return;
    }

    if (!next) {
        title.textContent = EXAM_NAME + " is over";
        paperEl.textContent = "All your " + EXAM_NAME + " papers are done.";
        whenEl.textContent = "";
        box.innerHTML = "";
        renderDatesheet(false);
        return;
    }

    const difference = next.start - now;

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    title.textContent = "Next " + EXAM_NAME + " paper";
    paperEl.textContent = next.name + " (" + next.code + ")";
    whenEl.textContent = formatDay(next.start) + ", 3:00 PM";

    box.innerHTML =
        '<div class="cd-box"><strong>' + days + '</strong><small>days</small></div>' +
        '<div class="cd-box"><strong>' + String(hours).padStart(2, "0") + '</strong><small>hours</small></div>' +
        '<div class="cd-box"><strong>' + String(minutes).padStart(2, "0") + '</strong><small>min</small></div>' +
        '<div class="cd-box"><strong>' + String(seconds).padStart(2, "0") + '</strong><small>sec</small></div>';

    renderDatesheet(false);
}


/* =========================================================
   SUBJECT BUTTONS (shared by PYQ, Doubt Hub, Videos)
========================================================= */

function buildSubjectButtons(container, onPick, activeSubject) {
    container.innerHTML = "";

    getSubjects().forEach((subject) => {
        const btn = el("button", "subject-btn", subject);
        btn.type = "button";
        if (subject === activeSubject) btn.classList.add("active");
        btn.addEventListener("click", () => onPick(subject));
        container.appendChild(btn);
    });
}


/* =========================================================
   PYQ LIBRARY
========================================================= */

function renderPYQSubjects() {
    buildSubjectButtons($("pyqSubjects"), showPYQ, "");
    $("pyqSearch").value = "";
    $("pyqEmpty").classList.add("hidden");
    $("pyq-results").innerHTML = "<p>Select a subject to view available PYQs.</p>";
}

function showPYQ(subject) {
    const results = $("pyq-results");
    results.innerHTML = "";
    results.appendChild(el("h2", "", subject + " PYQs"));

    ["MT-1", "MT-2", "Semester exam"].forEach((test) => {
        const card = el("div", "pyq-card");
        card.appendChild(el("h3", "", test + " - previous year questions"));
        card.appendChild(el("p", "", "Study material and previous-year questions for " + subject + "."));

        const btn = el("button", "", "VIEW QUESTIONS");
        btn.type = "button";
        btn.addEventListener("click", () => {
            showToast(test + " material for " + subject + " is coming soon.");
        });
        card.appendChild(btn);

        results.appendChild(card);
    });
}

function initPYQSearch() {
    $("pyqSearch").addEventListener("input", function () {
        const search = this.value.trim().toLowerCase();
        let visible = 0;

        document.querySelectorAll("#pyqSubjects button").forEach((button) => {
            const match = button.textContent.toLowerCase().includes(search);
            button.style.display = match ? "" : "none";
            if (match) visible++;
        });

        $("pyqEmpty").classList.toggle("hidden", visible > 0);
    });
}


/* =========================================================
   DOUBT HUB
========================================================= */

let selectedSubject = "";
let doubts = loadDoubts();

function loadDoubts() {
    const saved = store.get("abesDoubts", []);
    if (!Array.isArray(saved)) return [];

    // Older doubts had no id, author or time. Fill them in.
    return saved
        .filter((item) => item && item.title && item.description)
        .map((item) => ({
            id: item.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
            subject: item.subject || "General",
            title: item.title,
            description: item.description,
            author: item.author || "ABES Student",
            studentId: item.studentId || "",
            createdAt: item.createdAt || null
        }));
}

function saveDoubts() {
    store.set("abesDoubts", doubts);
}

function renderDoubtSubjects() {
    buildSubjectButtons($("doubtSubjects"), (subject) => {
        selectedSubject = subject;
        renderDoubtSubjects();
        showToast("Selected subject: " + subject);
    }, selectedSubject);

    const filter = $("doubtFilter");
    const current = filter.value;
    filter.innerHTML = "";

    const all = el("option", "", "All subjects");
    all.value = "";
    filter.appendChild(all);

    const known = getSubjects();
    const extra = doubts.map((d) => d.subject).filter((s) => !known.includes(s));

    known.concat(Array.from(new Set(extra))).forEach((subject) => {
        const option = el("option", "", subject);
        option.value = subject;
        filter.appendChild(option);
    });

    filter.value = Array.from(filter.options).some((o) => o.value === current) ? current : "";
}

function postDoubt() {
    if (!user) return;

    const titleInput = $("doubtTitle");
    const descInput = $("doubtDescription");
    const title = titleInput.value.trim();
    const description = descInput.value.trim();

    if (selectedSubject === "") {
        showToast("Choose a subject first.", "error");
        return;
    }

    if (title === "" || description === "") {
        showToast("Add a title and a description for your doubt.", "error");
        return;
    }

    doubts.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        subject: selectedSubject,
        title: title,
        description: description,
        author: user.name,
        studentId: user.studentId,
        createdAt: Date.now()
    });

    saveDoubts();
    renderDoubtSubjects();
    renderDoubts();

    titleInput.value = "";
    descInput.value = "";

    showToast("Your doubt has been posted.", "success");
}

function deleteDoubt(id) {
    doubts = doubts.filter((d) => d.id !== id);
    saveDoubts();
    renderDoubtSubjects();
    renderDoubts();
    showToast("Doubt deleted.");
}

function renderDoubts() {
    const results = $("doubt-results");
    results.innerHTML = "";

    const filter = $("doubtFilter").value;
    const list = filter ? doubts.filter((d) => d.subject === filter) : doubts;

    if (list.length === 0) {
        results.appendChild(el("p", "empty-note", "No doubts yet. Be the first to ask."));
        return;
    }

    list.forEach((doubt) => {
        const card = el("div", "doubt-card");

        card.appendChild(el("span", "subject-tag", doubt.subject));
        card.appendChild(el("h3", "", doubt.title));
        card.appendChild(el("p", "", doubt.description));

        const when = doubt.createdAt
            ? new Date(doubt.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
            : "earlier";
        card.appendChild(el("p", "doubt-meta", "Asked by " + doubt.author + " - " + when));

        const actions = el("div", "doubt-actions");

        const solution = el("button", "", "VIEW SOLUTION");
        solution.type = "button";
        solution.addEventListener("click", () => {
            showToast("Answers and solutions are coming soon.");
        });
        actions.appendChild(solution);

        if (user && doubt.studentId && doubt.studentId === user.studentId) {
            const del = el("button", "btn-danger", "DELETE");
            del.type = "button";
            del.addEventListener("click", () => deleteDoubt(doubt.id));
            actions.appendChild(del);
        }

        card.appendChild(actions);
        results.appendChild(card);
    });
}


/* =========================================================
   VIDEO LIBRARY
========================================================= */

function renderVideoSubjects() {
    buildSubjectButtons($("videoSubjects"), showVideos, "");
    $("video-results").innerHTML = "<p>Select a subject to explore video solutions.</p>";
}

function showVideos(subject) {
    const results = $("video-results");
    results.innerHTML = "";
    results.appendChild(el("h2", "", subject + " video solutions"));

    [
        ["Important concepts", "Step-by-step explanations of important topics."],
        ["PYQ solutions", "Detailed solutions to previous-year questions."]
    ].forEach(([topic, text]) => {
        const card = el("div", "video-card");
        card.appendChild(el("h3", "", subject + " - " + topic));
        card.appendChild(el("p", "", text));

        const btn = el("button", "", "▶ WATCH VIDEO");
        btn.type = "button";
        btn.addEventListener("click", () => {
            showToast(subject + " - " + topic + " videos are coming soon.");
        });
        card.appendChild(btn);

        results.appendChild(card);
    });
}


/* =========================================================
   EXAM MODE
========================================================= */

function startExamMode() {
    const message = $("exam-message");

    document.body.classList.add("exam-active");

    message.innerHTML = "";
    message.appendChild(el("p", "exam-banner", "🎯 EXAM MODE ACTIVATED"));
    message.appendChild(el("p", "", "Stay focused. You've got this! (Press Esc to exit.)"));

    const exit = el("button", "", "EXIT EXAM MODE");
    exit.type = "button";
    exit.addEventListener("click", exitExamMode);
    message.appendChild(exit);

    window.scrollTo(0, 0);
}

function exitExamMode() {
    document.body.classList.remove("exam-active");
    $("exam-message").innerHTML = "";
    window.scrollTo(0, 0);
}


/* =========================================================
   NAVIGATION (dashboard cards + sidebar highlight)
========================================================= */

function initNavigation() {
    document.querySelectorAll(".dashboard-card").forEach((card) => {
        const go = () => {
            const section = document.querySelector(card.dataset.target);
            if (section) section.scrollIntoView({ behavior: "smooth" });
        };

        card.addEventListener("click", go);
        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                go();
            }
        });
    });

    // Highlight the sidebar link of the section currently on screen
    const links = Array.from(document.querySelectorAll(".sidebar .nav-link"));
    const sections = links
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                links.forEach((link) => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === "#" + entry.target.id
                    );
                });
            });
        }, { rootMargin: "-30% 0px -60% 0px" });

        sections.forEach((section) => observer.observe(section));
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && document.body.classList.contains("exam-active")) {
            exitExamMode();
        }
    });
}


/* =========================================================
   RENDER EVERYTHING + START
========================================================= */

function renderAll() {
    renderProfile();
    renderDatesheet(true);
    updateCountdown();
    renderPYQSubjects();
    renderDoubtSubjects();
    renderDoubts();
    renderVideoSubjects();
}

function init() {
    initLogin();
    initProfile();
    initPYQSearch();
    initNavigation();

    $("postDoubtBtn").addEventListener("click", postDoubt);
    $("doubtFilter").addEventListener("change", renderDoubts);
    $("startExamBtn").addEventListener("click", startExamMode);

    applyAuthState();

    setInterval(updateCountdown, 1000);
}

init();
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
];