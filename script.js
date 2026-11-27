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
    const box = $("#toasts");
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

let user = null;

function hasScheduleData() {
    return typeof PROGRAMS !== "undefined"
        && typeof SCHEDULES !== "undefined"
        && typeof MINOR_HONORS !== "undefined";
}

function isValidStudentId(value) {
    if (typeof value !== "string") return false;
    const trimmed = value.trim();
    if (trimmed.length < 5 || trimmed.length > 80) return false;
    // Allow college emails (e.g. aashi.26b15310028@abes.ac.in) or 5-30 char IDs without spaces
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) || /^[A-Za-z0-9._/-]{5,30}$/.test(trimmed);
}

function normalizeStudentId(value) {
    const trimmed = value.trim();
    return trimmed.includes("@") ? trimmed.toLowerCase() : trimmed;
}

function loadUser() {
    if (!hasScheduleData()) return null;
    const saved = store.get("abesUser", null);
    if (!saved || typeof saved !== "object") return null;
    if (typeof saved.name !== "string" || saved.name.trim().length < 2) return null;
    if (typeof saved.studentId !== "string" || !isValidStudentId(saved.studentId)) return null;

    const prog = getProgram(saved.programId);
    if (!prog) return null;

    saved.name = saved.name.trim();
    saved.studentId = normalizeStudentId(saved.studentId);
    if (prog.schedule === "btech2_ece" || !(saved.minor in MINOR_HONORS)) {
        saved.minor = "none";
    }
    return saved;
}

function getProgram(id) {
    if (!hasScheduleData()) return null;
    return PROGRAMS.find((prog) => prog.id === id) || null;
}

function populateProgramSelect(select, selectedId) {
    select.innerHTML = "";

    const placeholder = el("option", "", "Select your programme and branch");
    placeholder.value = "";
    select.appendChild(placeholder);

    if (!hasScheduleData()) return;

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

function populateMinorSelect(select) {
    select.innerHTML = "";
    const noneOption = el("option", "", "None");
    noneOption.value = "none";
    select.appendChild(noneOption);

    if (!hasScheduleData()) return;

    Object.entries(MINOR_HONORS).forEach(([key, paper]) => {
        if (key === "none" || !paper) return;
        const label = paper.note ? paper.name + " (" + paper.note + ")" : paper.name;
        const option = el("option", "", label);
        option.value = key;
        select.appendChild(option);
    });
}

/* Minor / Honors only applies to B.Tech 2nd year (ECE already has its own 8 Dec paper) */
function toggleMinor(programSelect, wrap) {
    const prog = getProgram(programSelect.value);
    const show = Boolean(prog && prog.group === "B.Tech 2nd Year" && prog.schedule !== "btech2_ece");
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
    const programSelect = $("#loginProgram");
    const error = $("#loginError");
    populateProgramSelect(programSelect, "");
    populateMinorSelect($("#loginMinor"));

    if (!hasScheduleData()) {
        error.textContent = "Schedule data failed to load. Make sure all project files are in the same folder.";
    }

    const clearError = () => {
        if (error.textContent) error.textContent = "";
    };

    $("#loginName").addEventListener("input", clearError);
    $("#loginId").addEventListener("input", clearError);
    programSelect.addEventListener("change", () => {
        clearError();
        toggleMinor(programSelect, $("#loginMinorWrap"));
    });

    $("#loginForm").addEventListener("submit", (event) => {
        event.preventDefault();
        error.textContent = "";

        if (!hasScheduleData()) {
            error.textContent = "Schedule data failed to load. Make sure schedule.js is in the same folder.";
            return;
        }

        const name = $("#loginName").value.trim();
        const studentId = $("#loginId").value.trim();
        const programId = programSelect.value;

        if (name.length < 2) {
            error.textContent = "Enter your full name.";
            $("#loginName").focus();
            return;
        }

        if (!isValidStudentId(studentId)) {
            error.textContent = "Enter a valid Student ID (5-30 chars, no spaces) or college email.";
            $("#loginId").focus();
            return;
        }

        if (!programId) {
            error.textContent = "Select your programme and branch to see your datesheet.";
            programSelect.focus();
            return;
        }

        const minorWrapVisible = !$("#loginMinorWrap").classList.contains("hidden");

        user = {
            name: name,
            studentId: normalizeStudentId(studentId),
            programId: programId,
            minor: minorWrapVisible ? $("#loginMinor").value : "none"
        };

        store.set("abesUser", user);

        $("#loginForm").reset();
        toggleMinor(programSelect, $("#loginMinorWrap"));

        applyAuthState();
        window.scrollTo(0, 0);
        showToast("Welcome to ABESphere, " + user.name.split(" ")[0] + "!", "success");
    });

    $("#logoutBtn").addEventListener("click", logout);
}

function logout() {
    exitExamMode(true);
    togglePanicMode(false, true);
    resetSprintTimer();
    store.remove("abesUser");
    user = null;
    datesheetKey = "";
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
    const programSelect = $("#profileProgram");
    populateProgramSelect(programSelect, "");
    populateMinorSelect($("#profileMinor"));

    programSelect.addEventListener("change", () => {
        toggleMinor(programSelect, $("#profileMinorWrap"));
    });

    $("#saveProfileBtn").addEventListener("click", () => {
        if (!user) return;

        const name = $("#profileNameInput").value.trim();
        const programId = programSelect.value;

        if (name.length < 2) {
            showToast("Enter a valid name.", "error");
            return;
        }

        if (!programId) {
            showToast("Select your programme and branch.", "error");
            return;
        }

        const minorVisible = !$("#profileMinorWrap").classList.contains("hidden");

        user.name = name;
        user.programId = programId;
        user.minor = minorVisible ? $("#profileMinor").value : "none";

        store.set("abesUser", user);

        selectedSubject = "";
        renderAll();
        showToast("Profile saved. Your datesheet has been updated.", "success");
    });
}

function renderProfile() {
    $("#profileName").textContent = user.name;
    $("#profileStudentId").textContent = user.studentId;
    $("#profileNameInput").value = user.name;
    $("#profileProgram").value = user.programId;
    toggleMinor($("#profileProgram"), $("#profileMinorWrap"));
    $("#profileMinor").value = user.minor || "none";

    $("#topbarName").textContent = user.name.split(" ")[0];
    $("#welcomeTag").textContent = "WELCOME, " + user.name.toUpperCase();
    $("#welcomeProgram").textContent = programText(user);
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

    const body = $("#datesheetBody");
    body.innerHTML = "";

    const prog = getProgram(user.programId);
    $("#datesheetSub").textContent = prog
        ? "Showing papers for " + programText(user) + ". All papers run 3:00 PM to 4:15 PM."
        : "";

    $("#datesheetNotice").textContent =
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

    const box = $("#countdown");
    const paperEl = $("#countdownPaper");
    const whenEl = $("#countdownWhen");
    const title = $("#countdownTitle");

    const live = papers.find((paper) => paperStatus(paper, now) === "live");
    const next = papers.find((paper) => paperStatus(paper, now) === "upcoming");
    const doneCount = papers.filter((paper) => paperStatus(paper, now) === "done").length;

    // Progress
    const total = papers.length;
    const percent = total ? Math.round((doneCount / total) * 100) : 0;
    $("#examProgress").style.width = percent + "%";
    $("#examProgressText").textContent = total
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

    const diff = next.start - now;

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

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

function setActiveSubjectButton(container, subject) {
    container.querySelectorAll("button").forEach((btn) => {
        btn.classList.toggle("active", btn.textContent === subject);
    });
}

/* =========================================================
   PYQ LIBRARY
   ========================================================= */

function renderPYQSubjects() {
    buildSubjectButtons($("#pyqSubjects"), showPYQ, "");
    $("#pyqSearch").value = "";
    $("#pyqEmpty").classList.add("hidden");
    $("#pyq-results").innerHTML = "<p>Select a subject to view available PYQs.</p>";
}

function showPYQ(subject) {
    setActiveSubjectButton($("#pyqSubjects"), subject);
    const results = $("#pyq-results");
    results.innerHTML = "";

    const head = el("div", "pyq-result-head");
    head.appendChild(el("h2", "", subject + " PYQs"));

    const cramBtn = el("button", "btn-mini", "🔥 80/20 Topic Heatmap");
    cramBtn.type = "button";
    cramBtn.addEventListener("click", () => openPanicForSubject(subject));
    head.appendChild(cramBtn);
    results.appendChild(head);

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
    $("#pyqSearch").addEventListener("input", function () {
        const search = this.value.trim().toLowerCase();
        let visible = 0;

        document.querySelectorAll("#pyqSubjects button").forEach((button) => {
            const match = button.textContent.toLowerCase().includes(search);
            button.style.display = match ? "" : "none";
            if (match) visible++;
        });

        $("#pyqEmpty").classList.toggle("hidden", visible > 0);
    });
}

/* =========================================================
   DOUBT HUB
   ========================================================= */

let selectedSubject = "";
let doubts = [];

function loadDoubts() {
    const saved = store.get("abesDoubts", []);
    if (!Array.isArray(saved)) return [];

    // Older doubts had no id, author or time. Fill them in.
    return saved
        .filter((item) => item && typeof item.title === "string" && item.title.trim()
            && typeof item.description === "string" && item.description.trim())
        .map((item) => {
            const parsedTime = typeof item.createdAt === "number" ? item.createdAt : Date.parse(item.createdAt);
            return {
                id: item.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
                subject: typeof item.subject === "string" && item.subject.trim() ? item.subject.trim() : "General",
                title: item.title.trim(),
                description: item.description.trim(),
                author: typeof item.author === "string" && item.author.trim() ? item.author.trim() : "ABES Student",
                studentId: typeof item.studentId === "string" ? item.studentId : "",
                createdAt: Number.isFinite(parsedTime) ? parsedTime : null
            };
        });
}

function saveDoubts() {
    store.set("abesDoubts", doubts);
}

function renderDoubtSubjects() {
    buildSubjectButtons($("#doubtSubjects"), (subject) => {
        selectedSubject = subject;
        renderDoubtSubjects();
        showToast("Selected subject: " + subject);
    }, selectedSubject);

    const filter = $("#doubtFilter");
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

    const titleInput = $("#doubtTitle");
    const descInput = $("#doubtDescription");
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
        title,
        description,
        author: user.name,
        studentId: user.studentId,
        createdAt: Date.now()
    });

    saveDoubts();
    renderDoubtSubjects();
    if ($("#doubtFilter").value && $("#doubtFilter").value !== selectedSubject) {
        $("#doubtFilter").value = "";
    }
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
    const results = $("#doubt-results");
    results.innerHTML = "";

    const filter = $("#doubtFilter").value;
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
    buildSubjectButtons($("#videoSubjects"), showVideos, "");
    $("#video-results").innerHTML = "<p>Select a subject to explore video solutions.</p>";
}

function showVideos(subject) {
    setActiveSubjectButton($("#videoSubjects"), subject);
    const results = $("#video-results");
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
    const message = $("#exam-message");

    document.body.classList.add("exam-active");

    message.innerHTML = "";
    message.appendChild(el("p", "exam-banner", "🎯 EXAM MODE ACTIVATED"));
    message.appendChild(el("p", "", "Stay focused. You've got this! (Press Esc to exit.)"));

    const exit = el("button", "", "EXIT EXAM MODE");
    exit.type = "button";
    exit.addEventListener("click", () => exitExamMode(false));
    message.appendChild(exit);

    window.scrollTo(0, 0);
}

function exitExamMode(skipScroll) {
    document.body.classList.remove("exam-active");
    $("#exam-message").innerHTML = "";
    if (!skipScroll) window.scrollTo(0, 0);
}

/* =========================================================
   PANIC MODE / LAST-NIGHT CRAM ENGINE
   ========================================================= */

let panicActive = false;
let panicTab = "heatmap";
let panicFilterTopOnly = false;
let panicCategory = "all";
let panicCardIndex = 0;
let cramDone = {};

let sprintSeconds = 15 * 60;
let sprintInterval = null;

let audioPlaying = false;
let audioRunId = 0;
let audioPlayingIndex = -1;

function getCramSubjectKey(subject) {
    return (user ? user.studentId : "guest") + "|" + subject;
}

function getDoneSet(subject) {
    const key = getCramSubjectKey(subject);
    return Array.isArray(cramDone[key]) ? cramDone[key] : [];
}

function toggleCramItemDone(subject, itemKey) {
    const key = getCramSubjectKey(subject);
    const list = getDoneSet(subject).slice();
    const idx = list.indexOf(itemKey);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(itemKey);
    cramDone[key] = list;
    store.set("abesCramDone", cramDone);
}

function getCramData(subject) {
    if (typeof PYQ_CRAM_DATA !== "undefined" && PYQ_CRAM_DATA[subject]) {
        return PYQ_CRAM_DATA[subject];
    }

    // Fallback generic data
    return {
        topics: [
            t("Unit 1-2", subject + ": Core Theorems & Fundamental Derivations", 4, 5, 14, "Derivation"),
            t("Unit 3", subject + ": High-Frequency Numerical Problem Patterns", 4, 5, 12, "Numerical"),
            t("Unit 4", subject + ": System Architecture / Process Models", 3, 5, 9, "Concept"),
            t("Unit 5", subject + ": Applied Case Studies & Short-Note Definitions", 2, 5, 7, "Concept"),
            t("Unit 1", subject + ": Introductory Terminology & Classifications", 1, 5, 4, "Concept")
        ],
        summaries: [
            s("Definition", subject + " - Core Definitions & Scope", 2, [
                "Focus first on standard definitions and block diagrams repeated in Section A (2-mark questions).",
                "Pair each definition with one concrete real‑world example."
            ], "Keep Section A answers to 3‑4 crisp lines so you save time for 10-mark numericals."),
            s("Formula", subject + " - Formula & Unit Sanity Checklist", 2, [
                "Write the base formula before substituting values—marks for steps.",
                "Verify SI unit conversions before computing final numeric answers."
            ], "Box every final answer with units so the examiner spots it immediately."),
            s("Derivation", subject + " - Derivation Structure Template", 2, [
                "State assumptions → draw labeled diagram → derive governing equation → highlight boxed result.",
                "Practice the top 2 derivations from Units 1‑3 once without notes."
            ], "Never skip intermediate substitution steps in 10‑mark derivations.")
        ]
    };
}

