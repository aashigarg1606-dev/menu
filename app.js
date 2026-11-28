/* =========================================================
   ABESPHERE – COMBINED APP
   This file contains BOTH the schedule data AND the full
   application logic.  Because everything lives in ONE
   classic script, the globals are guaranteed to exist.
   ========================================================= */

/* ---------- 0️⃣ DATA SECTION (globals) ---------- */
window.EXAM_NAME       = "MT-2";          // shown in header & countdown
window.EXAM_START_TIME = "15:00";         // 3 pm IST
window.EXAM_END_TIME   = "16:15";         // 4:15 pm IST


window.PROGRAMS = [
  {
    id: "btech1_aiml",
    label: "B.Tech 1st Year – AIML",
    group: "B.Tech 1st Year",
    schedule: "btech1_aiml"
  },
  {
    id: "btech2_ece",
    label: "B.Tech 2nd Year – ECE",
    group: "B.Tech 2nd Year",
    schedule: "btech2_ece"
  },
  {
    id: "btech2_cse",
    label: "B.Tech 2nd Year – CSE",
    group: "B.Tech 2nd Year",
    schedule: "btech2_cse"
  },
  {
    id: "bca",
    label: "BCA",
    group: "BCA",
    schedule: "bca"
  },
  {
    id: "mca",
    label: "MCA",
    group: "MCA",
    schedule: "mca"
  },
  {
    id: "mtech",
    label: "M.Tech",
    group: "M.Tech",
    schedule: "mtech"
  }
];


window.SCHEDULES = {
  btech2_ece: [
    { date: "2023-12-01", name: "Signals & Systems",          code: "EE101", note: "" },
    { date: "2023-12-03", name: "Electronic Devices",         code: "EE102", note: "" },
    { date: "2023-12-05", name: "Digital Logic",              code: "EE103", note: "" },
    { date: "2023-12-07", name: "Microprocessors",            code: "EE104", note: "" }
  ],
  btech2_cse: [
    { date: "2023-12-01", name: "Data Structures",            code: "CS201", note: "" },
    { date: "2023-12-03", name: "Algorithms",                 code: "CS202", note: "" },
    { date: "2023-12-05", name: "Computer Organization",      code: "CS203", note: "" },
    { date: "2023-12-07", name: "Operating Systems",          code: "CS204", note: "" }
  ],
  bca: [
    { date: "2023-12-02", name: "Programming Fundamentals",   code: "BC101", note: "" },
    { date: "2023-12-04", name: "Web Technologies",           code: "BC102", note: "" }
  ],
  mca: [
    { date: "2023-12-02", name: "Advanced DBMS",              code: "MC201", note: "" },
    { date: "2023-12-04", name: "Distributed Systems",        code: "MC202", note: "" }
  ],
  mtech: [
    { date: "2023-12-03", name: "Research Methodology",       code: "MT301", note: "" },
    { date: "2023-12-05", name: "Special Topics",             code: "MT302", note: "" }
  ],
  btech1_aiml: []
};

window.MINOR_HONORS = {
  honors_ece_signal: { date: "2023-12-09", name: "Advanced Signal Processing (Honors)", code: "EE199", note: "Honors" }
};

window.EXAM_INFO = {
  tentative: true,
  ref: "ABES University Academic Calendar 2023‑24",
  issued: "2023‑08‑15"
};

window.PYQ_CRAM_DATA = {
  // Example – you can fill this later.
};

/* ---------- 1️⃣ SMALL HELPERS ---------- */
const $ = id => document.getElementById(id);
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

/* ---------- 2️⃣ LOCAL STORAGE WRAPPER ---------- */
const store = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); }
        catch { showToast("Could not save – storage blocked.", "error"); }
    },
    remove(key) { try { localStorage.removeItem(key); } catch {} }
};

/* ---------- 3️⃣ TOAST UI ---------- */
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

/* ---------- 4️⃣ GLOBAL DATA CHECK ---------- */
function hasScheduleData() {
    return typeof window.PROGRAMS !== "undefined"
        && typeof window.SCHEDULES !== "undefined"
        && typeof window.MINOR_HONORS !== "undefined";
}

/* Log the data – open DevTools console to verify */
if (hasScheduleData()) {
    console.log("✅ schedule data loaded – PROGRAMS:", window.PROGRAMS);
} else {
    console.error("❌ schedule data NOT available – check that app.js contains the DATA section.");
}

/* ---------- 5️⃣ USER / PROGRAMME HELPERS ---------- */
let user = null;

/* Validation helpers */
function isValidStudentId(v) {
    if (typeof v !== "string") return false;
    const t = v.trim();
    if (t.length < 5 || t.length > 80) return false;
    return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(t) ||
           /^[A-Za-z0-9._\/-]{5,30}$/.test(t);
}
function normalizeStudentId(v) {
    const t = v.trim();
    return t.includes("@") ? t.toLowerCase() : t;
}

/* Load stored user (if any) */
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
    if (prog.schedule === "btech2_ece" || !(saved.minor in MINOR_HONORS)) saved.minor = "none";
    return saved;
}

/* Programme lookup */
function getProgram(id) {
    if (!hasScheduleData()) return null;
    return PROGRAMS.find(p => p.id === id) || null;
}

/* Populate the programme <select> */
function populateProgramSelect(select, selectedId) {
    select.innerHTML = "";
    const placeholder = el("option", "", "Select your programme and branch");
    placeholder.value = "";
    select.appendChild(placeholder);
    if (!hasScheduleData()) return;
    const groups = {};
    PROGRAMS.forEach(p => {
        if (!groups[p.group]) {
            groups[p.group] = el("optgroup");
            groups[p.group].label = p.group;
            select.appendChild(groups[p.group]);
        }
        const opt = el("option", "", p.label);
        opt.value = p.id;
        groups[p.group].appendChild(opt);
    });
    select.value = selectedId || "";
}

/* Populate Minor / Honors */
function populateMinorSelect(select) {
    select.innerHTML = "";
    const none = el("option", "", "None");
    none.value = "none";
    select.appendChild(none);
    if (!hasScheduleData()) return;
    Object.entries(MINOR_HONORS).forEach(([k, p]) => {
        if (k === "none" || !p) return;
        const lbl = p.note ? `${p.name} (${p.note})` : p.name;
        const opt = el("option", "", lbl);
        opt.value = k;
        select.appendChild(opt);
    });
}

/* Show / hide minor dropdown */
function toggleMinor(programSelect, wrap) {
    const prog = getProgram(programSelect.value);

    const show = prog && prog.id === "btech2_ece";

    wrap.classList.toggle("hidden", !show);

    if (!show) {
        $("#loginMinor").value = "none";
    }
}

/* Human‑readable programme text */
function programText(u) {
    const prog = getProgram(u.programId);
    return prog ? prog.label : "";
}

/* ---------- 6️⃣ LOGIN / LOGOUT (robust) ---------- */
function initLogin() {
    const programSelect = $("#loginProgram");
    const error = $("#loginError");
    populateProgramSelect(programSelect, "");
    populateMinorSelect($("#loginMinor"));
    if (!hasScheduleData()) {
        error.textContent = "Schedule data failed to load. Refresh the page.";
    }
    const clearError = () => { if (error.textContent) error.textContent = ""; };
    $("#loginName").addEventListener("input", clearError);
    $("#loginId").addEventListener("input", clearError);
    programSelect.addEventListener("change", () => {
        clearError();
        toggleMinor(programSelect, $("#loginMinorWrap"));
    });
    $("#loginForm").addEventListener("submit", e => {
        e.preventDefault();
        error.textContent = "";
        if (!hasScheduleData()) {
            error.textContent = "Schedule data missing – cannot log in.";
            return;
        }
        const name = $("#loginName").value.trim();
        const sid = $("#loginId").value.trim();
        const progId = programSelect.value;
        if (name.length < 2) { error.textContent = "Enter your full name."; $("#loginName").focus(); return; }
        if (!isValidStudentId(sid)) { error.textContent = "Enter a valid Student ID or college email."; $("#loginId").focus(); return; }
        if (!progId) { error.textContent = "Select your programme and branch."; programSelect.focus(); return; }
        const minorVisible = !$("#loginMinorWrap").classList.contains("hidden");
        user = {
            name,
            studentId: normalizeStudentId(sid),
            programId: progId,
            minor: minorVisible ? $("#loginMinor").value : "none"
        };
        store.set("abesUser", user);
        $("#loginForm").reset();
        toggleMinor(programSelect, $("#loginMinorWrap"));
        applyAuthState();                     // <-- show dashboard
        window.scrollTo(0, 0);
        showToast(`Welcome to ABESphere, ${user.name.split(" ")[0]}!`, "success");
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
    if (user) renderAll();
}

/* ---------- 7️⃣ PROFILE ---------- */
function initProfile() {
    const progSel = $("#profileProgram");
    populateProgramSelect(progSel, "");
    populateMinorSelect($("#profileMinor"));
    progSel.addEventListener("change", () => toggleMinor(progSel, $("#profileMinorWrap")));
    $("#saveProfileBtn").addEventListener("click", () => {
        if (!user) return;
        const name = $("#profileNameInput").value.trim();
        const progId = progSel.value;
        if (name.length < 2) { showToast("Enter a valid name.", "error"); return; }
        if (!progId) { showToast("Select your programme and branch.", "error"); return; }
        const minorVisible = !$("#profileMinorWrap").classList.contains("hidden");
        user.name = name;
        user.programId = progId;
        user.minor = minorVisible ? $("#profileMinor").value : "none";
        store.set("abesUser", user);
        selectedSubject = "";
        renderAll();
        showToast("Profile saved.", "success");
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

/* ---------- 8️⃣ PAPERS / DATESHEET ---------- */
function toDate(dateStr, time) {
    // Datesheet times are IST (+05:30)
    return new Date(dateStr + "T" + time + ":00+05:30");
}
function getPapers() {
    if (!user) return [];
    const prog = getProgram(user.programId);
    const base = (prog && SCHEDULES[prog.schedule]) ? SCHEDULES[prog.schedule].slice() : [];
    const extra = MINOR_HONORS[user.minor];
    if (extra) base.push(extra);
    return base
        .map(p => ({
            ...p,
            start: toDate(p.date, EXAM_START_TIME).getTime(),
            end:   toDate(p.date, EXAM_END_TIME).getTime()
        }))
        .sort((a, b) => a.start - b.start);
}
function paperStatus(p, now) {
    if (now >= p.end) return "done";
    if (now >= p.start) return "live";
    return "upcoming";
}
function formatDay(ts) {
    return new Date(ts).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata"
    });
}
function getSubjects() {
    const list = [];
    getPapers().forEach(p => {
        p.name.split(" / ").forEach(part => {
            const n = part.trim();
            if (n && !list.includes(n)) list.push(n);
        });
    });
    return list;
}

/* Datesheet rendering */
let datesheetKey = "";
function renderDatesheet(force) {
    const papers = getPapers();
    const now = Date.now();
    const key = papers.map(p => paperStatus(p, now)).join(",") + "|" + (user ? user.programId + user.minor : "");
    if (!force && key === datesheetKey) return;
    datesheetKey = key;
    const body = $("#datesheetBody");
    body.innerHTML = "";
    const prog = getProgram(user.programId);
    $("#datesheetSub").textContent = prog
        ? `Showing papers for ${programText(user)}. All papers run 3:00 PM to 4:15 PM.`
        : "";
    $("#datesheetNotice").textContent =
        (EXAM_INFO.tentative ? "Tentative datesheet. " : "") +
        `Source: ${EXAM_INFO.ref}, issued ${EXAM_INFO.issued}.`;

    const nextIdx = papers.findIndex(p => paperStatus(p, now) !== "done");
    papers.forEach((p, i) => {
        const status = paperStatus(p, now);
        const row = el("tr", "paper-" + status);
        const dateCell = el("td", "", formatDay(p.start)); dateCell.dataset.label = "Date";

        const nameCell = el("td"); nameCell.dataset.label = "Paper";
        nameCell.appendChild(el("strong", "", p.name));
        if (p.note) nameCell.appendChild(el("span", "paper-note", p.note));

        const codeCell = el("td", "", p.code); codeCell.dataset.label = "Code";
        const timeCell = el("td", "", "3:00 PM - 4:15 PM"); timeCell.dataset.label = "Time";

        const statusCell = el("td"); statusCell.dataset.label = "Status";
        let label = "Upcoming", cls = "badge";
        if (status === "done") { label = "Done"; cls += " badge-done"; }
        else if (status === "live") { label = "In progress"; cls += " badge-live"; }
        else if (i === nextIdx) { label = "Next"; cls += " badge-next"; }
        statusCell.appendChild(el("span", cls, label));

        row.append(dateCell, nameCell, codeCell, timeCell, statusCell);
        body.appendChild(row);
    });
}

/* ---------- 9️⃣ COUNTDOWN ---------- */
function updateCountdown() {
    if (!user) return;
    const papers = getPapers();
    const now = Date.now();

    const box = $("#countdown");
    const paperEl = $("#countdownPaper");
    const whenEl = $("#countdownWhen");
    const title = $("#countdownTitle");

    const live = papers.find(p => paperStatus(p, now) === "live");
    const next = papers.find(p => paperStatus(p, now) === "upcoming");
    const done = papers.filter(p => paperStatus(p, now) === "done").length;

    const total = papers.length;
    const perc = total ? Math.round(done / total * 100) : 0;
    $("#examProgress").style.width = perc + "%";
    $("#examProgressText").textContent = total
        ? `${done} of ${total} ${EXAM_NAME} papers completed`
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
        title.textContent = `${EXAM_NAME} is over`;
        paperEl.textContent = `All your ${EXAM_NAME} papers are done.`;
        whenEl.textContent = "";
        box.innerHTML = "";
        renderDatesheet(false);
        return;
    }

    const diff = next.start - now;
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    title.textContent = `Next ${EXAM_NAME} paper`;
    paperEl.textContent = `${next.name} (${next.code})`;
    whenEl.textContent = `${formatDay(next.start)}, 3:00 PM`;

    box.innerHTML =
        `<div class="cd-box"><strong>${d}</strong><small>days</small></div>` +
        `<div class="cd-box"><strong>${String(h).padStart(2, "0")}</strong><small>hours</small></div>` +
        `<div class="cd-box"><strong>${String(m).padStart(2, "0")}</strong><small>min</small></div>` +
        `<div class="cd-box"><strong>${String(s).padStart(2, "0")}</strong><small>sec</small></div>`;

    renderDatesheet(false);
}

/* ---------- 10️⃣ SUBJECT BUTTON HELPERS ---------- */
function buildSubjectButtons(container, onPick, active) {
    container.innerHTML = "";
    getSubjects().forEach(sub => {
        const btn = el("button", "subject-btn", sub);
        btn.type = "button";
        if (sub === active) btn.classList.add("active");
        btn.addEventListener("click", () => onPick(sub));
        container.appendChild(btn);
    });
}
function setActiveSubjectButton(container, sub) {
    container.querySelectorAll("button").forEach(b => {
        b.classList.toggle("active", b.textContent === sub);
    });
}

/* ---------- 11️⃣ PYQ LIBRARY ---------- */
function renderPYQSubjects() {
    buildSubjectButtons($("#pyqSubjects"), showPYQ, "");
    $("#pyqSearch").value = "";
    $("#pyqEmpty").classList.add("hidden");
    $("#pyq-results").innerHTML = `<p>Select a subject to view available PYQs.</p>`;
}
function showPYQ(subject) {
    setActiveSubjectButton($("#pyqSubjects"), subject);
    const res = $("#pyq-results"); res.innerHTML = "";
    const head = el("div", "pyq-result-head");
    head.appendChild(el("h2", "", subject + " PYQs"));
    const cram = el("button", "btn-mini", "🔥 80/20 Topic Heatmap");
    cram.type = "button";
    cram.addEventListener("click", () => openPanicForSubject(subject));
    head.appendChild(cram);
    res.appendChild(head);
    ["MT-1","MT-2","Semester exam"].forEach(test => {
        const card = el("div", "pyq-card");
        card.appendChild(el("h3", "", `${test} - previous year questions`));
        card.appendChild(el("p", "", `Study material and previous‑year questions for ${subject}.`));
        const btn = el("button", "", "VIEW QUESTIONS");
        btn.type = "button";
        btn.addEventListener("click", () => showToast(`${test} material for ${subject} is coming soon.`));
        card.appendChild(btn);
        res.appendChild(card);
    });
}
function initPYQSearch() {
    $("#pyqSearch").addEventListener("input", function () {
        const term = this.value.trim().toLowerCase();
        let visible = 0;
        document.querySelectorAll("#pyqSubjects button").forEach(btn => {
            const match = btn.textContent.toLowerCase().includes(term);
            btn.style.display = match ? "" : "none";
            if (match) visible++;
        });
        $("#pyqEmpty").classList.toggle("hidden", visible > 0);
    });
}

/* ---------- 12️⃣ DOUBT HUB ---------- */
let selectedSubject = "";
let doubts = [];

function loadDoubts() {
    const raw = store.get("abesDoubts", []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(i => i && typeof i.title === "string" && i.title.trim())
        .map(i => {
            const t = typeof i.createdAt === "number" ? i.createdAt : Date.parse(i.createdAt);
            return {
                id: i.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)),
                subject: typeof i.subject === "string" && i.subject.trim() ? i.subject.trim() : "General",
                title: i.title.trim(),
                description: i.description.trim(),
                author: typeof i.author === "string" && i.author.trim() ? i.author.trim() : "ABES Student",
                studentId: typeof i.studentId === "string" ? i.studentId : "",
                createdAt: Number.isFinite(t) ? t : null
            };
        });
}
function saveDoubts() { store.set("abesDoubts", doubts); }

function renderDoubtSubjects() {
    buildSubjectButtons($("#doubtSubjects"), sub => {
        selectedSubject = sub;
        renderDoubtSubjects();
        showToast("Selected subject: " + sub);
    }, selectedSubject);

    const filter = $("#doubtFilter");
    const cur = filter.value;
    filter.innerHTML = "";
    const all = el("option", "", "All subjects");
    all.value = "";
    filter.appendChild(all);
    const known = getSubjects();
    const extra = doubts.map(d => d.subject).filter(s => !known.includes(s));
    known.concat(Array.from(new Set(extra))).forEach(s => {
        const opt = el("option", "", s);
        opt.value = s;
        filter.appendChild(opt);
    });
    filter.value = Array.from(filter.options).some(o => o.value === cur) ? cur : "";
}
function postDoubt() {
    if (!user) return;
    const title = $("#doubtTitle").value.trim();
    const desc = $("#doubtDescription").value.trim();
    if (selectedSubject === "") { showToast("Choose a subject first.", "error"); return; }
    if (title === "" || desc === "") { showToast("Add a title and description.", "error"); return; }

    doubts.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        subject: selectedSubject,
        title,
        description: desc,
        author: user.name,
        studentId: user.studentId,
        createdAt: Date.now()
    });
    saveDoubts();
    renderDoubtSubjects();
    if ($("#doubtFilter").value && $("#doubtFilter").value !== selectedSubject) $("#doubtFilter").value = "";
    renderDoubts();
    $("#doubtTitle").value = "";
    $("#doubtDescription").value = "";
    showToast("Your doubt has been posted.", "success");
}
function deleteDoubt(id) {
    doubts = doubts.filter(d => d.id !== id);
    saveDoubts();
    renderDoubtSubjects();
    renderDoubts();
    showToast("Doubt deleted.");
}
function renderDoubts() {
    const container = $("#doubt-results");
    container.innerHTML = "";
    const filter = $("#doubtFilter").value;
    const list = filter ? doubts.filter(d => d.subject === filter) : doubts;
    if (list.length === 0) {
        container.appendChild(el("p", "empty-note", "No doubts yet. Be the first to ask."));
        return;
    }
    list.forEach(d => {
        const card = el("div", "doubt-card");
        card.appendChild(el("span", "subject-tag", d.subject));
        card.appendChild(el("h3", "", d.title));
        card.appendChild(el("p", "", d.description));
        const when = d.createdAt
            ? new Date(d.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
            : "earlier";
        card.appendChild(el("p", "doubt-meta", `Asked by ${d.author} - ${when}`));

        const actions = el("div", "doubt-actions");
        const view = el("button", "", "VIEW SOLUTION");
        view.type = "button";
        view.addEventListener("click", () => showToast("Answers and solutions are coming soon."));
        actions.appendChild(view);
        if (user && d.studentId && d.studentId === user.studentId) {
            const del = el("button", "btn-danger", "DELETE");
            del.type = "button";
            del.addEventListener("click", () => deleteDoubt(d.id));
            actions.appendChild(del);
        }
        card.appendChild(actions);
        container.appendChild(card);
    });
}

/* ---------- 13️⃣ VIDEO LIBRARY ---------- */
function renderVideoSubjects() {
    buildSubjectButtons($("#videoSubjects"), showVideos, "");
    $("#video-results").innerHTML = `<p>Select a subject to explore video solutions.</p>`;
}
function showVideos(subject) {
    setActiveSubjectButton($("#videoSubjects"), subject);
    const res = $("#video-results"); res.innerHTML = "";
    res.appendChild(el("h2", "", subject + " video solutions"));
    [
        ["Important concepts", "Step‑by‑step explanations of important topics."],
        ["PYQ solutions", "Detailed solutions to previous‑year questions."]
    ].forEach(([t, txt]) => {
        const card = el("div", "video-card");
        card.appendChild(el("h3", "", `${subject} - ${t}`));
        card.appendChild(el("p", "", txt));
        const btn = el("button", "", "▶ WATCH VIDEO");
        btn.type = "button";
        btn.addEventListener("click", () => showToast(`${subject} - ${t} videos are coming soon.`));
        card.appendChild(btn);
        res.appendChild(card);
    });
}

/* ---------- 14️⃣ EXAM MODE ---------- */
function startExamMode() {
    const msg = $("#exam-message");
    document.body.classList.add("exam-active");
    msg.innerHTML = "";
    msg.appendChild(el("p", "exam-banner", "🎯 EXAM MODE ACTIVATED"));
    msg.appendChild(el("p", "", "Stay focused. You've got this! (Press Esc to exit.)"));
    const exit = el("button", "", "EXIT EXAM MODE");
    exit.type = "button";
    exit.addEventListener("click", () => exitExamMode(false));
    msg.appendChild(exit);
    window.scrollTo(0, 0);
}
function exitExamMode(skip) {
    document.body.classList.remove("exam-active");
    $("#exam-message").innerHTML = "";
    if (!skip) window.scrollTo(0, 0);
}

/* ---------- 15️⃣ PANIC MODE (last‑night cramming) ---------- */
let panicActive = false;
let panicTab = "heatmap";
let panicFilterTopOnly = false;
let panicCategory = "all";
let panicCardIndex = 0;
let sprintTimerId = null;
let sprintSeconds = 15 * 60;

function openPanicForSubject(subject) {
    $("#panicSubjectSelect").value = subject;
    togglePanicMode(true);
}
function togglePanicMode(on, keepRunning = false) {
    panicActive = on;
    $("#panicEngine").classList.toggle("hidden", !on);
    $("#panicToggleBtn").setAttribute("aria-pressed", on);
    $("#panicToggleBtn").querySelector("span:nth-child(2)").textContent = on ? "🔥 PANIC MODE: ON" : "🔥 PANIC MODE: OFF";

    if (on) {
        const sel = $("#panicSubjectSelect");
        sel.innerHTML = "";
        getSubjects().forEach(s => {
            const opt = el("option", "", s);
            opt.value = s;
            sel.appendChild(opt);
        });
        sel.value = subjectFromSelect() || getSubjects()[0] || "";
        renderPanicSubject();
    } else if (!keepRunning) {
        resetSprintTimer();
    }
}
function subjectFromSelect() { return $("#panicSubjectSelect").value; }
function renderPanicSubject() {
    const subj = subjectFromSelect();
    if (!subj) return;
    const data = PYQ_CRAM_DATA[subj] || null;
    const list = $("#heatmapList");
    list.innerHTML = "";
    if (data && data.topics) {
        data.topics.forEach(t => list.appendChild(el("div", "heatmap-item", t)));
    } else {
        list.textContent = "No specific heat‑map data – generic fallback shown.";
    }
    const summaries = (data && data.summaries) ? data.summaries : ["Generic summary 1", "Generic summary 2"];
    renderFlashcards(summaries);
}
function renderFlashcards(arr) {
    const wrap = $("#flashCardWrap");
    wrap.innerHTML = "";
    arr.forEach((txt, i) => {
        const card = el("div", "flash-card", txt);
        card.dataset.index = i;
        wrap.appendChild(card);
    });
    panicCardIndex = 0;
    updateFlashNav();
}
function updateFlashNav() {
    const total = $("#flashCardWrap").children.length;
    $("#flashCounter").textContent = `${panicCardIndex + 1} / ${total}`;
    Array.from($("#flashCardWrap").children).forEach((c, i) => {
        c.classList.toggle("active", i === panicCardIndex);
    });
}
function startSprint() {
    if (sprintTimerId) return;
    const end = Date.now() + sprintSeconds * 1000;
    sprintTimerId = setInterval(() => {
        const left = Math.max(0, Math.floor((end - Date.now()) / 1000));
        $("#sprintTimer").textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
        if (left <= 0) {
            clearInterval(sprintTimerId);
            sprintTimerId = null;
            showToast("Sprint finished!");
        }
    }, 1000);
}
function resetSprintTimer() {
    if (sprintTimerId) clearInterval(sprintTimerId);
    sprintTimerId = null;
    sprintSeconds = 15 * 60;
    $("#sprintTimer").textContent = "15:00";
}

/* ---------- 16️⃣ INITIALISATION & GLOBAL BINDINGS ---------- */
function renderAll() {
    renderProfile();
    renderDatesheet(true);
    updateCountdown();
    renderPYQSubjects();
    renderDoubtSubjects();
    renderDoubts();
    renderVideoSubjects();
}
document.addEventListener("DOMContentLoaded", () => {
    initLogin();
    initProfile();
    initPYQSearch();

    // Dashboard cards navigation
    document.querySelectorAll(".dashboard-card").forEach(card => {
        const target = card.dataset.target;
        const go = () => { location.hash = target; };
        card.addEventListener("click", go);
        card.addEventListener("keypress", e => { if (e.key === "Enter") go(); });
    });

    // Exam mode
    $("#startExamBtn").addEventListener("click", startExamMode);

    // Panic toggle
    $("#panicToggleBtn").addEventListener("click", () => togglePanicMode(!panicActive));

    // Panic subject change
    $("#panicSubjectSelect").addEventListener("change", renderPanicSubject);

    // Panic tabs
    document.querySelectorAll(".panic-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".panic-tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            panicTab = tab.dataset.panicTab;
            $("#panicHeatmapPanel").classList.toggle("hidden", panicTab !== "heatmap");
            $("#panicSummariesPanel").classList.toggle("hidden", panicTab !== "summaries");
        });
    });

    // Heatmap filter button
    $("#heatmapFilterBtn").addEventListener("click", () => {
        panicFilterTopOnly = !panicFilterTopOnly;
        $("#heatmapFilterBtn").setAttribute("aria-pressed", panicFilterTopOnly);
    });

    // Flash navigation
    $("#flashPrevBtn").addEventListener("click", () => {
        if (panicCardIndex > 0) { panicCardIndex--; updateFlashNav(); }
    });
    $("#flashNextBtn").addEventListener("click", () => {
        const tot = $("#flashCardWrap").children.length;
        if (panicCardIndex < tot - 1) { panicCardIndex++; updateFlashNav(); }
    });

    // Sprint controls
    $("#sprintStartBtn").addEventListener("click", startSprint);
    $("#sprintResetBtn").addEventListener("click", resetSprintTimer);

    // Post doubt
    $("#postDoubtBtn").addEventListener("click", postDoubt);

    // Load persisted user (if any)
    user = loadUser();
    if (user) applyAuthState();

    // Global timer for countdown
    setInterval(updateCountdown, 1000);
});

/* ---------- 17️⃣ Keyboard shortcuts ---------- */
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && panicActive) togglePanicMode(false);
});
const programSelect = $("#loginProgram");
populateProgramSelect(programSelect, "");

/* -------------------------------------------------
   USER + PROGRAMME
   ------------------------------------------------- */

let user = null;

/* ... other helper functions ... */

function initLogin() {
    const programSelect = $("#loginProgram");   // <‑‑ matches the HTML ID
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

        /* … validation and login handling … */
    });
}

/* -------------------------------------------------
   INITIALISE APP
   ------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
    /* other init … */
    initLogin();            // ← make sure this runs after the page is ready
});

const programSelect = $("#loginProgram");