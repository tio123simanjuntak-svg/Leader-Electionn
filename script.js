// ==========================================
// LEADER ELECTION LEARNING CENTER
// BULY, RING, RAFT SIMULATION
// ==========================================

// ---------- NAVIGATION ----------

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");
const pageTitle = document.getElementById("page-title");
const breadcrumb = document.getElementById("breadcrumb");

const pageNames = {
    home: "Dashboard",
    materi: "Materi",
    simulasi: "Simulasi",
    perbandingan: "Perbandingan",
    quiz: "Quiz"
};

function navigate(page) {
    pages.forEach(p => p.classList.remove("active"));

    const selectedPage = document.getElementById(page);
    if (selectedPage) selectedPage.classList.add("active");

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    pageTitle.textContent = pageNames[page] || page;
    breadcrumb.textContent = pageNames[page] || page;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

navLinks.forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();
        navigate(link.dataset.page);
    });
});

// ---------- LEARNING MATERIAL ----------

const lessons = {
    bully: {
        title: "Bully Algorithm",
        color: "blue",
        description: `
            <p>
                Bully Algorithm merupakan algoritma Leader Election yang
                menentukan coordinator berdasarkan ID node.
                Node dengan ID tertinggi yang masih aktif akan menjadi coordinator.
            </p>

            <h3>Konsep Dasar</h3>
            <ol>
                <li>Setiap node memiliki ID unik.</li>
                <li>Node mengetahui node lain yang memiliki ID lebih tinggi.</li>
                <li>Node yang mendeteksi kegagalan leader memulai election.</li>
                <li>Node mengirim pesan ELECTION ke node ber-ID lebih tinggi.</li>
                <li>Node yang lebih tinggi mengirim ANSWER.</li>
                <li>Node ID tertinggi yang aktif menjadi coordinator.</li>
            </ol>

            <h3>Proses Pemilihan</h3>
            <ol>
                <li>Node mendeteksi leader tidak aktif.</li>
                <li>Node mengirim ELECTION ke node ID lebih tinggi.</li>
                <li>Node lebih tinggi mengirim ANSWER.</li>
                <li>Election dilanjutkan.</li>
                <li>Node ID tertinggi mengirim COORDINATOR.</li>
            </ol>

            <div class="lesson-highlight">
                Node dengan ID tertinggi yang masih aktif menjadi coordinator.
            </div>
        `
    },

    ring: {
        title: "Ring Algorithm",
        color: "green",
        description: `
            <p>
                Ring Algorithm merupakan algoritma Leader Election
                yang menggunakan struktur komunikasi berbentuk lingkaran.
                Pesan election diteruskan dari satu node ke node berikutnya.
            </p>

            <h3>Konsep Dasar</h3>
            <ol>
                <li>Node disusun dalam struktur ring.</li>
                <li>Setiap node memiliki successor.</li>
                <li>Pesan ELECTION membawa daftar ID yang telah dikunjungi.</li>
                <li>Setiap node aktif menambahkan ID-nya satu kali dan meneruskan pesan ke successor.</li>
                <li>Node mati dilewati dengan mencari successor aktif berikutnya.</li>
                <li>Setelah pesan kembali ke penginisiasi, ID tertinggi dalam daftar dipilih sebagai coordinator.</li>
                <li>Pesan COORDINATOR diedarkan untuk mengumumkan hasil.</li>
            </ol>

            <h3>Proses Pemilihan</h3>
            <ol>
                <li>Node mendeteksi leader tidak aktif.</li>
                <li>Node memulai pesan election.</li>
                <li>Pesan diteruskan ke node berikutnya.</li>
                <li>Node aktif berpartisipasi.</li>
                <li>Leader diumumkan melalui ring.</li>
            </ol>

            <div class="lesson-highlight">
                Pesan election diteruskan melalui node dalam struktur ring.
            </div>
        `
    },

    raft: {
        title: "Raft Algorithm",
        color: "purple",
        description: `
            <p>
                Raft merupakan algoritma consensus dalam sistem terdistribusi
                yang membantu node menyepakati leader dan menjaga konsistensi.
            </p>

            <h3>State Node</h3>
            <ol>
                <li>Follower: Menunggu komunikasi leader.</li>
                <li>Candidate: Memulai election dan meminta vote.</li>
                <li>Leader: Mengelola koordinasi dan heartbeat.</li>
            </ol>

            <h3>Proses Pemilihan</h3>
            <ol>
                <li>Follower mengalami timeout.</li>
                <li>Follower menjadi Candidate.</li>
                <li>Candidate menaikkan currentTerm dan memilih dirinya sendiri.</li>
                <li>Candidate mengirim RequestVote kepada server lain.</li>
                <li>Setiap server hanya memberikan paling banyak satu suara pada satu term.</li>
                <li>Candidate menjadi Leader jika memperoleh floor(N/2)+1 suara.</li>
                <li>Leader mengirim AppendEntries/heartbeat; heartbeat dihitung terpisah dari pesan election.</li>
            </ol>

            <div class="lesson-highlight">
                Raft tidak memilih berdasarkan ID tertinggi. Implementasi LEARN dibatasi pada leader election; replikasi log penuh dan joint consensus tidak diimplementasikan.
            </div>
        `
    }
};

const lessonContent = document.getElementById("lesson-content");
const lessonTabs = document.querySelectorAll(".lesson-tab");

function renderLesson(key) {
    const lesson = lessons[key];

    lessonContent.innerHTML = `
        <h2>${lesson.title}</h2>
        ${lesson.description}
    `;

    lessonContent.dataset.color = lesson.color;

    lessonTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.lesson === key);
    });
}

lessonTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        renderLesson(tab.dataset.lesson);
    });
});

renderLesson("bully");

function openAlgorithm(key) {
    navigate("materi");
    renderLesson(key);
}

// ---------- SIMULATION ENGINE ----------

const network = document.getElementById("network");
const nodeContainer = document.getElementById("nodes");
const lineContainer = document.getElementById("network-lines");
const messageOverlay = document.getElementById("message-overlay");

const totalNodesDisplay = document.getElementById("total-nodes");
const activeNodesDisplay = document.getElementById("active-nodes");
const leaderDisplay = document.getElementById("current-leader");
const electionStatusDisplay = document.getElementById("election-status");

const simStatus = document.getElementById("sim-status");

const eventLog = document.getElementById("event-log");
const explanation = document.getElementById("algorithm-explanation");

const startBtn = document.getElementById("start-btn");
const stepBtn = document.getElementById("step-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");

const addNodeBtn = document.getElementById("add-node-btn");
const killNodeBtn = document.getElementById("kill-node-btn");
const recoverNodeBtn = document.getElementById("recover-node-btn");
const nodeSelect = document.getElementById("node-select");
const messageCountDisplay = document.getElementById("message-count");
const electionDurationDisplay = document.getElementById("election-duration");
const speedControl = document.getElementById("speed-control");
const speedValue = document.getElementById("speed-value");
const heartbeatCountDisplay = document.getElementById("heartbeat-count");
const raftTermDisplay = document.getElementById("raft-term");
const backendStatusDisplay = document.getElementById("backend-status");
const savedHistoryDisplay = document.getElementById("saved-history");
const API_BASE_URL = "http://127.0.0.1:3000/api";
let algorithmCatalog = [];
let currentSimulationEvents = [];
let backendIsConnected = false;
const raftSplitVoteControl = document.getElementById("raft-split-vote");

let algorithm = "bully";
let nodes = [];
let leader = null;
let running = false;
let interval = null;
let stepIndex = 0;
let simulationSteps = [];
let maxNodeId = 5;
let raftTerm = 0;

// ---------- SIMULATION STATUS COLOR ----------

function setSimulationStatus(status) {
    if (!simStatus) return;

    simStatus.textContent = status === "Ready" ? "OK · Siap" : status;

    simStatus.classList.remove(
        "is-ready",
        "is-running",
        "is-paused",
        "is-completed",
        "is-failed"
    );

    const statusClass = {
        "Ready": "is-ready",
        "Running": "is-running",
        "Paused": "is-paused",
        "Completed": "is-completed",
        "Leader Failure": "is-failed",
        "Step Mode": "is-running"
    };

    simStatus.classList.add(statusClass[status] || "is-ready");
}

/* =========================================
   PANEL PEMBELAJARAN SIMULASI
========================================= */

const learningPanel = document.createElement("div");

learningPanel.id = "learning-panel";

learningPanel.style.cssText = `
    margin: 20px 0;
    padding: 20px;
    background: #17243a;
    border: 1px solid #334a68;
    border-radius: 16px;
    color: #ffffff;
`;

learningPanel.innerHTML = `
    <div style="font-size:12px;color:#60a5fa;font-weight:bold">
        INTERACTIVE LEARNING
    </div>

    <h3 id="learning-title" style="margin:10px 0">
        Siap Memulai Simulasi
    </h3>

    <p id="learning-description"
       style="color:#cbd5e1;line-height:1.8">
        Jalankan simulasi untuk mempelajari bagaimana node
        memilih leader dalam sistem terdistribusi.
    </p>

    <div style="
        display:flex;
        flex-wrap:wrap;
        gap:8px;
        margin-top:15px
    ">
        <span id="learning-progress"
              style="background:#263b57;padding:8px 12px;border-radius:8px">
            Langkah 0
        </span>

        <span id="learning-purpose"
              style="background:#263b57;padding:8px 12px;border-radius:8px">
            Tujuan: Memilih Leader
        </span>
    </div>
`;

const simulationPageElement = document.getElementById("simulasi");

if (simulationPageElement) {
    const targetContainer =
        simulationPageElement.querySelector(".container")
        || simulationPageElement;

    targetContainer.prepend(learningPanel);
}

const learningTitle =
    document.getElementById("learning-title");

const learningDescription =
    document.getElementById("learning-description");

const learningProgress =
    document.getElementById("learning-progress");

const learningPurpose =
    document.getElementById("learning-purpose");


/* =========================================
   PENJELASAN OTOMATIS
========================================= */

function updateLearningPanel(message, index, total) {

    const text = String(message || "");

    let title = "Proses Leader Election";

    let description =
        "Node sedang melakukan proses pemilihan leader.";

    let purpose =
        "Tujuan: menentukan leader";


    if (/memulai election|memulai pemilihan/i.test(text)) {

        title = "Election Dimulai";

        description =
            "Node mendeteksi bahwa pemilihan leader perlu dilakukan. " +
            "Node memulai proses election untuk mencari pemimpin baru.";

        purpose = "Tujuan: memulai pemilihan";

    }

    else if (/ELECTION/i.test(text)) {

        title = "Mengirim Pesan Election";

        description =
            "Node mengirim pesan ELECTION kepada node lain. " +
            "Pesan ini digunakan untuk memulai proses pemilihan leader.";

        purpose = "Tujuan: mencari node kandidat";

    }

    else if (/ANSWER/i.test(text)) {

        title = "Node Memberikan Respons";

        description =
            "Node penerima memberikan respons ANSWER. " +
            "Artinya node tersebut masih aktif dan dapat " +
            "berpartisipasi dalam proses pemilihan.";

        purpose = "Tujuan: mengetahui node aktif";

    }

    else if (/RequestVote/i.test(text)) {

        title = "Candidate Meminta Vote";

        description =
            "Candidate mengirim permintaan suara kepada node lain. " +
            "Setiap node akan memberikan vote sesuai aturan Raft.";

        purpose = "Tujuan: memperoleh suara";

    }

    else if (/memberikan vote|vote kepada/i.test(text)) {

        title = "Vote Diberikan";

        description =
            "Node memberikan suara kepada candidate. " +
            "Suara yang terkumpul digunakan untuk menentukan " +
            "apakah candidate mendapatkan dukungan mayoritas.";

        purpose = "Tujuan: mengumpulkan vote";

    }

    else if (/mayoritas|suara/i.test(text)) {

        title = "Memeriksa Mayoritas Vote";

        description =
            "Jumlah suara yang diperoleh candidate dibandingkan " +
            "dengan jumlah mayoritas yang dibutuhkan. " +
            "Jika memenuhi syarat, candidate dapat menjadi leader.";

        purpose = "Tujuan: memeriksa hasil voting";

    }

    else if (/COORDINATOR/i.test(text)) {

        title = "Leader Mengumumkan Coordinator";

        description =
            "Node yang terpilih mengirim pesan COORDINATOR " +
            "untuk memberi tahu node lain bahwa dirinya menjadi leader.";

        purpose = "Tujuan: mengumumkan leader";

    }

    else if (/HEARTBEAT/i.test(text)) {

        title = "Leader Mengirim Heartbeat";

        description =
            "Leader mengirim heartbeat kepada follower. " +
            "Heartbeat menunjukkan bahwa leader masih aktif " +
            "dan tetap mengoordinasikan sistem.";

        purpose = "Tujuan: menjaga komunikasi";

    }

    else if (/menjadi leader|menjadi coordinator|terpilih sebagai leader/i.test(text)) {

        title = "Leader Berhasil Terpilih";

        description =
            "Election selesai. Node yang terpilih sekarang " +
            "menjadi leader, sedangkan node lainnya tetap " +
            "menjadi anggota sistem.";

        purpose = "Tujuan: menetapkan leader";

    }

    else if (/gagal|tidak dapat/i.test(text)) {

        title = "Election Gagal";

        description =
            "Node belum memenuhi persyaratan untuk memilih leader. " +
            "Sistem membutuhkan node aktif atau jumlah vote " +
            "yang mencukupi.";

        purpose = "Tujuan: memahami kegagalan";

    }


    learningTitle.textContent = title;

    learningDescription.textContent =
        description + "\n\nProses: " + text;

    learningDescription.style.whiteSpace = "pre-line";

    learningProgress.textContent =
        `Langkah ${Math.min(index + 1, total)} dari ${total}`;

    learningPurpose.textContent = purpose;
}

/* =========================================
   RESET PANEL
========================================= */

function resetLearningPanel() {

    learningTitle.textContent =
        "Siap Memulai Simulasi";

    learningDescription.textContent =
        "Klik Start untuk melihat proses election berjalan otomatis, " +
        "atau Step untuk mempelajari proses secara bertahap.";

    learningProgress.textContent =
        "Langkah 0";

    learningPurpose.textContent =
        "Tujuan: Memilih Leader";
}

// ---------- INITIAL NODES ----------

function createInitialNodes() {
    nodes = [];

    for (let i = 1; i <= 5; i++) {
        nodes.push({
            id: i,
            alive: true,
            state: i === 5 ? "Leader" : "Follower",
            vote: null,
            currentTerm: 1,
            votedFor: null,
            lastLogTerm: 0,
            lastLogIndex: 0
        });
    }

    maxNodeId = 5;
    leader = 5;
    raftTerm = 1;
}

function getAliveNodes() {
    return nodes.filter(node => node.alive);
}

function getNode(id) {
    return nodes.find(node => node.id === id);
}

// ---------- SIMULATION METRICS ----------
let messageCount = 0;
let heartbeatCount = 0;
let electionStartedAt = null;
let electionDuration = 0;
let simulationSpeed = 1200;

function addMessageStep(fromId, toId, type, detail = "") {
    simulationSteps.push({
        message: detail || `Pesan ${type} dikirim dari N${fromId} ke N${toId}.`,
        action: () => {
            if (type === "AppendEntries" || type === "HEARTBEAT") heartbeatCount += 1;
            else messageCount += 1;
            showMessage(fromId, toId, type);
            updateStats();
        }
    });
}

function setNodeState(node, state) {
    if (!node) return;
    node.state = state;
    renderNodes();
}

function selectElectionInitiator(alive) {
    // Node aktif non-leader dengan ID terendah memulai demonstrasi election.
    // Jika leader telah gagal, proses aktif dengan ID terendah menjadi pemula.
    return alive.find(node => node.id !== leader) || alive[0] || null;
}

// ---------- NODE POSITION ----------

function getNodePositions() {
    const width = network.clientWidth;
    const height = network.clientHeight;
    const count = nodes.length;

    const centerX = width / 2;
    const centerY = height / 2;

    if (algorithm === "bully") {
        const spacing = Math.min(width / (count + 1), 115);

        return nodes.map((node, index) => ({
            id: node.id,
            x: centerX + (index - (count - 1) / 2) * spacing,
            y: centerY + (node.id === leader ? -65 : 45)
        }));
    }

    if (algorithm === "ring") {
        // Gunakan satu radius yang sama pada sumbu X dan Y agar topologi
        // benar-benar berbentuk lingkaran, bukan elips.
        const nodeClearance = 58;
        const ringRadius = Math.max(
            70,
            Math.min(width, height) / 2 - nodeClearance
        );

        return nodes.map((node, index) => {
            const angle = (2 * Math.PI * index / count) - Math.PI / 2;

            return {
                id: node.id,
                x: centerX + ringRadius * Math.cos(angle),
                y: centerY + ringRadius * Math.sin(angle)
            };
        });
    }

    if (algorithm === "raft") {
        const cols = Math.min(3, count);
        const rows = Math.ceil(count / cols);

        const spacingX = Math.min(145, width / (cols + 1));
        const spacingY = Math.min(120, height / (rows + 1));

        return nodes.map((node, index) => {
            const row = Math.floor(index / cols);
            const col = index % cols;

            return {
                id: node.id,
                x: centerX + (col - (cols - 1) / 2) * spacingX,
                y: centerY + (row - (rows - 1) / 2) * spacingY
            };
        });
    }

    return nodes.map((node, index) => {
        const angle = (2 * Math.PI * index / count) - Math.PI / 2;

        return {
            id: node.id,
            x: centerX + 150 * Math.cos(angle),
            y: centerY + 120 * Math.sin(angle)
        };
    });
}

// ---------- RENDER NODES ----------

function renderNodes() {
    nodeContainer.innerHTML = "";
    lineContainer.innerHTML = "";
    network.dataset.algorithm = algorithm;

    const positions = getNodePositions();

    if (algorithm === "ring" && positions.length > 1) {
        // Garis tunggal yang membentuk keliling lingkaran. Node berada
        // tepat di sepanjang keliling sehingga tidak terbentuk garis silang.
        const width = network.clientWidth;
        const height = network.clientHeight;
        const radius = Math.max(
            70,
            Math.min(width, height) / 2 - 58
        );
        const circle = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle"
        );
        circle.setAttribute("cx", width / 2);
        circle.setAttribute("cy", height / 2);
        circle.setAttribute("r", radius);
        circle.classList.add("network-ring-circle");
        lineContainer.appendChild(circle);
    } else {
        positions.forEach((position, index) => {
            const next = positions[(index + 1) % positions.length];
            if (!next || positions.length < 2) return;

            const line = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "line"
            );
            line.setAttribute("x1", position.x);
            line.setAttribute("y1", position.y);
            line.setAttribute("x2", next.x);
            line.setAttribute("y2", next.y);
            line.classList.add("network-line");
            lineContainer.appendChild(line);
        });
    }

    positions.forEach(position => {
        const node = getNode(position.id);
        const element = document.createElement("div");

        element.classList.add("node");

        if (!node.alive) {
            element.classList.add("dead");
        }

        if (node.id === leader && node.alive) {
            element.classList.add("leader");
        }

        if (algorithm === "ring") {
            element.classList.add("ring-node");
        }

        if (algorithm === "raft") {
            element.classList.add("raft-node");

            if (node.state === "Leader" && node.alive) {
                element.classList.add("raft-leader");
            }

            if (node.state === "Candidate" && node.alive) {
                element.classList.add("candidate");
            }
        }

        element.style.left = position.x + "px";
        element.style.top = position.y + "px";

        const label = node.alive
            ? node.state === "Leader" && algorithm === "raft"
                ? "LEADER"
                : node.id === leader
                    ? "LEADER"
                    : algorithm === "raft"
                        ? node.state
                        : "ACTIVE"
            : "DOWN";

        element.innerHTML = `
            <strong>N${node.id}</strong>
            <small>${label}</small>
        `;

        nodeContainer.appendChild(element);
    });

    updateNodeSelector();
    updateStats();
}

function updateNodeSelector() {
    if (!nodeSelect) return;
    const previous = Number(nodeSelect.value);
    nodeSelect.innerHTML = "";
    nodes.forEach(node => {
        const option = document.createElement("option");
        option.value = String(node.id);
        option.textContent = `N${node.id} · ${node.alive ? "Aktif" : "Mati"}`;
        nodeSelect.appendChild(option);
    });
    if (nodes.some(node => node.id === previous)) nodeSelect.value = String(previous);
    else if (nodes.length) nodeSelect.value = String(nodes[0].id);
}

// ---------- STATISTICS ----------

function updateStats() {
    totalNodesDisplay.textContent = nodes.length;
    activeNodesDisplay.textContent = getAliveNodes().length;
    leaderDisplay.textContent = leader && getNode(leader)?.alive ? "N" + leader : "None";
    if (messageCountDisplay) messageCountDisplay.textContent = String(messageCount);
    if (heartbeatCountDisplay) heartbeatCountDisplay.textContent = String(heartbeatCount);
    if (raftTermDisplay) raftTermDisplay.textContent = String(raftTerm);
    if (electionDurationDisplay) electionDurationDisplay.textContent = `${electionDuration.toFixed(1).replace(".", ",")} dtk`;
    if (running && electionStartedAt) {
        const elapsed = (Date.now() - electionStartedAt) / 1000;
        if (electionDurationDisplay) electionDurationDisplay.textContent = `${elapsed.toFixed(1).replace(".", ",")} dtk`;
    }
    electionStatusDisplay.textContent = running ? "Running" : (electionStatusDisplay.textContent || "Idle");
}

// ---------- EVENT LOG ----------

function logEvent(message) {
    const eventMessage = String(message ?? "");
    currentSimulationEvents.push({
        time: new Date().toISOString(),
        message: eventMessage
    });
    if (currentSimulationEvents.length > 200) currentSimulationEvents.shift();

    const entry = document.createElement("div");

    entry.className = "log-entry";

    const dot = document.createElement("span");
    dot.className = "log-dot";
    const time = document.createElement("time");
    time.className = "log-time";
    time.textContent = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const text = document.createElement("span");
    text.textContent = eventMessage;
    entry.append(dot, time, text);

    eventLog.prepend(entry);

    while (eventLog.children.length > 30) {
        eventLog.removeChild(eventLog.lastChild);
    }
}

// ---------- MESSAGE ANIMATION ----------

function showMessage(fromId, toId, message) {
    const positions = getNodePositions();

    const from = positions.find(p => p.id === fromId);
    const to = positions.find(p => p.id === toId);

    if (!from || !to) return;

    const bubble = document.createElement("div");

    bubble.className = "message-bubble";

    if (algorithm === "ring") {
        bubble.classList.add("ring-message");
    }

    if (algorithm === "raft") {
        bubble.classList.add("raft-message");
    }

    bubble.textContent = message;
    bubble.style.left = from.x + "px";
    bubble.style.top = from.y + "px";
    messageOverlay.appendChild(bubble);
    if (typeof bubble.animate === "function") {
        bubble.animate([
            { left: `${from.x}px`, top: `${from.y}px`, opacity: 0.4, transform: "translate(-50%, -50%) scale(.85)" },
            { left: `${to.x}px`, top: `${to.y}px`, opacity: 1, transform: "translate(-50%, -50%) scale(1)" }
        ], { duration: Math.max(450, Math.min(1000, simulationSpeed - 150)), easing: "ease-in-out" });
    } else {
        bubble.style.left = ((from.x + to.x) / 2) + "px";
        bubble.style.top = ((from.y + to.y) / 2) + "px";
    }
    setTimeout(() => bubble.remove(), 1200);
}

// ---------- ALGORITHM SELECTION ----------

document.querySelectorAll(".sim-algorithm").forEach(button => {
    button.addEventListener("click", () => {
        stopSimulation();

        algorithm = button.dataset.algorithm;

        document.querySelectorAll(".sim-algorithm").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        resetSimulation();
        updateAlgorithmExplanation();
        if (raftSplitVoteControl) raftSplitVoteControl.disabled = algorithm !== "raft";
    });
});

// ---------- BUILD SIMULATION STEPS ----------
function buildSteps() {
    currentSimulationEvents = [];
    simulationSteps = [];
    stepIndex = 0;
    const alive = getAliveNodes().sort((a, b) => a.id - b.id);
    if (alive.length === 0) {
        simulationSteps.push({
            message: "Tidak ada node aktif. Election tidak dapat dijalankan.",
            action: () => { leader = null; renderNodes(); }
        });
        return;
    }
    messageCount = 0;
    heartbeatCount = 0;
    electionDuration = 0;
    if (algorithm === "bully") buildBullySteps(alive);
    else if (algorithm === "ring") buildRingSteps(alive);
    else if (algorithm === "raft") buildRaftSteps(alive);
    updateStats();
}

// ---------- BULLY: ELECTION -> OK/ANSWER -> COORDINATOR ----------
function buildBullySteps(alive = getAliveNodes().sort((a, b) => a.id - b.id)) {
    const initiator = selectElectionInitiator(alive);
    if (!initiator) return;
    simulationSteps.push({
        message: `N${initiator.id} mendeteksi leader tidak tersedia atau memulai pemilihan ulang.`,
        action: () => {
            nodes.forEach(n => { if (n.alive) n.state = "Follower"; });
            initiator.state = "Candidate";
            renderNodes();
        }
    });

    // Pemula menghubungi semua proses aktif dengan ID lebih tinggi.
    // Proses dengan ID lebih tinggi yang menjawab meneruskan election;
    // urutan berjenjang berakhir pada proses aktif ber-ID tertinggi.
    let current = initiator;
    while (true) {
        const higher = alive.filter(n => n.id > current.id);
        if (higher.length === 0) break;
        higher.forEach(target => {
            addMessageStep(current.id, target.id, "ELECTION", `N${current.id} mengirim ELECTION kepada N${target.id}.`);
            addMessageStep(target.id, current.id, "OK", `N${target.id} masih aktif dan membalas OK kepada N${current.id}.`);
        });
        const next = higher[0];
        simulationSteps.push({
            message: `N${next.id} mengambil alih proses election karena memiliki ID lebih tinggi.`,
            action: () => setNodeState(next, "Candidate")
        });
        current = next;
    }

    const winner = alive[alive.length - 1];
    simulationSteps.push({
        message: `Tidak ada proses aktif dengan ID lebih tinggi dari N${winner.id}. N${winner.id} menjadi coordinator.`,
        action: () => {
            leader = winner.id;
            nodes.forEach(n => { n.state = n.alive ? "Follower" : "Down"; });
            winner.state = "Leader";
            renderNodes();
        }
    });
    alive.filter(n => n.id !== winner.id).forEach(target =>
        addMessageStep(winner.id, target.id, "COORDINATOR", `N${winner.id} mengirim COORDINATOR kepada N${target.id}.`)
    );
}

// ---------- RING (LEARN ID-LIST VARIANT): CIRCULATING ELECTION ----------
function buildRingSteps(alive = getAliveNodes().sort((a, b) => a.id - b.id)) {
    const initiator = selectElectionInitiator(alive);
    if (!initiator) return;
    if (alive.length === 1) {
        simulationSteps.push({message:`Hanya N${initiator.id} yang aktif. N${initiator.id} menjadi coordinator.`,action:()=>{leader=initiator.id;initiator.state="Leader";renderNodes();}});
        return;
    }
    const ordered = alive.slice();
    const startIndex = ordered.findIndex(n => n.id === initiator.id);
    const path = ordered.slice(startIndex).concat(ordered.slice(0,startIndex));
    const visited = [initiator.id];
    const plannedVisited = [initiator.id];
    const visitedIds = path.map(n => n.id);
    simulationSteps.push({
        message:`N${initiator.id} memulai election Ring dan membuat daftar ID [${visited.join(", ")}].`,
        action:()=>{nodes.forEach(n=>{if(n.alive)n.state="Follower";});initiator.state="Candidate";renderNodes();}
    });
    for (let i=0;i<path.length;i++) {
        const from=path[i];
        const to=path[(i+1)%path.length];
        const isReturn = to.id === initiator.id;
        if (isReturn) {
            addMessageStep(from.id,to.id,"ELECTION",`Pesan ELECTION kembali ke penginisiasi N${initiator.id} dengan daftar [${plannedVisited.join(", ")}].`);
        } else {
            plannedVisited.push(to.id);
            const listSnapshot = plannedVisited.join(", ");
            addMessageStep(from.id,to.id,"ELECTION",`Pesan ELECTION diteruskan dari N${from.id} ke successor N${to.id}; daftar ID menjadi [${listSnapshot}].`);
            simulationSteps.push({message:`N${to.id} menambahkan ID-nya satu kali ke daftar election.`,action:()=>{visited.push(to.id);setNodeState(to,"Candidate");}});
        }
    }
    const winner = alive.reduce((a,b)=>a.id>b.id?a:b);
    simulationSteps.push({
        message:`Pesan kembali ke N${initiator.id}. ID tertinggi pada daftar [${visitedIds.join(", ")}] adalah N${winner.id}.`,
        action:()=>{leader=winner.id;nodes.forEach(n=>{n.state=n.alive?"Follower":"Down";});winner.state="Leader";renderNodes();}
    });
    const announcementPath = path.slice(path.findIndex(n=>n.id===winner.id)).concat(path.slice(0,path.findIndex(n=>n.id===winner.id)));
    for(let i=0;i<announcementPath.length-1;i++){
        const from=announcementPath[i],to=announcementPath[i+1];
        addMessageStep(from.id,to.id,"COORDINATOR",`Pesan COORDINATOR dari N${from.id} diteruskan ke N${to.id}; leader yang diumumkan adalah N${winner.id}.`);
    }
}

// ---------- RAFT: TERM, ONE VOTE PER TERM, MAJORITY, HEARTBEAT ----------
function buildRaftSteps(alive = getAliveNodes()) {
    const totalMembers = nodes.length; // konfigurasi simulasi yang berlaku pada putaran ini
    const majority = Math.floor(totalMembers/2)+1;
    const candidate = alive.find(n=>n.id!==leader) || alive[0]; // timeout pertama, bukan ID tertinggi
    const nextTerm = Math.max(raftTerm,...nodes.map(n=>n.currentTerm||0))+1;
    raftTerm = nextTerm;
    if (alive.length < majority) {
        simulationSteps.push({
            message:`Election Raft gagal: hanya ${alive.length} dari ${totalMembers} anggota aktif; mayoritas ${majority} suara tidak dapat dicapai.`,
            action:()=>{leader=null;nodes.forEach(n=>{if(n.alive)n.state="Follower";});renderNodes();}
        });
        return;
    }
    if (raftSplitVoteControl?.checked && alive.length >= 4) {
        const candidateA = alive[0];
        const candidateB = alive[1];
        const voters = alive.slice(2);
        const grantA = voters[0];
        const grantB = voters[1];
        simulationSteps.push({
            message:`Dua timeout terjadi hampir bersamaan. N${candidateA.id} dan N${candidateB.id} menjadi Candidate pada term ${nextTerm}.`,
            action:()=>{
                nodes.forEach(n=>{n.state=n.alive?"Follower":"Down";if(nextTerm>(n.currentTerm||0)){n.currentTerm=nextTerm;n.votedFor=null;}n.vote=null;});
                candidateA.state="Candidate";candidateB.state="Candidate";
                candidateA.votedFor=candidateA.id;candidateA.vote=candidateA.id;
                candidateB.votedFor=candidateB.id;candidateB.vote=candidateB.id;
                leader=null;renderNodes();
            }
        });
        addMessageStep(candidateA.id,grantA.id,"RequestVote",`N${candidateA.id} mengirim RequestVote kepada N${grantA.id}.`);
        simulationSteps.push({message:`N${grantA.id} memberikan VoteGranted kepada N${candidateA.id}.`,action:()=>{grantA.votedFor=candidateA.id;grantA.vote=candidateA.id;messageCount++;showMessage(grantA.id,candidateA.id,"VoteGranted");renderNodes();}});
        addMessageStep(candidateB.id,grantB.id,"RequestVote",`N${candidateB.id} mengirim RequestVote kepada N${grantB.id}.`);
        simulationSteps.push({message:`N${grantB.id} memberikan VoteGranted kepada N${candidateB.id}.`,action:()=>{grantB.votedFor=candidateB.id;grantB.vote=candidateB.id;messageCount++;showMessage(grantB.id,candidateB.id,"VoteGranted");renderNodes();}});
        simulationSteps.push({
            message:`Split vote: N${candidateA.id} memperoleh 2 suara dan N${candidateB.id} memperoleh 2 suara. Tidak ada kandidat mencapai mayoritas ${majority}.`,
            action:()=>{leader=null;candidateA.state="Candidate";candidateB.state="Candidate";renderNodes();}
        });
        simulationSteps.push({
            message:`Tidak ada leader sah pada term ${nextTerm}. Setelah election timeout berikutnya, pemilihan dapat diulang pada term yang lebih tinggi.`,
            action:()=>renderNodes()
        });
        return;
    }
    simulationSteps.push({
        message:`Election timeout N${candidate.id} berakhir. N${candidate.id} menjadi Candidate dan menaikkan currentTerm menjadi ${nextTerm}.`,
        action:()=>{
            nodes.forEach(n=>{n.state=n.alive?"Follower":"Down";n.vote=null;});
            candidate.currentTerm=nextTerm;candidate.votedFor=candidate.id;candidate.vote=candidate.id;candidate.state="Candidate";leader=null;renderNodes();
        }
    });
    let votes = 1;
    simulationSteps.push({message:`N${candidate.id} memberikan satu suara kepada dirinya sendiri. Total sementara: 1/${majority}.`,action:()=>renderNodes()});
    alive.filter(n=>n.id!==candidate.id).forEach(voter=>{
        addMessageStep(candidate.id,voter.id,"RequestVote",`N${candidate.id} mengirim RequestVote term ${nextTerm} kepada N${voter.id}.`);
        simulationSteps.push({
            message:`N${voter.id} memeriksa term dan aturan satu suara. VoteGranted diberikan kepada N${candidate.id}.`,
            action:()=>{
                if (nextTerm > (voter.currentTerm || 0)) { voter.currentTerm=nextTerm; voter.votedFor=null; }
                const candidateLogFresh = (candidate.lastLogTerm || 0) > (voter.lastLogTerm || 0) ||
                    ((candidate.lastLogTerm || 0) === (voter.lastLogTerm || 0) && (candidate.lastLogIndex || 0) >= (voter.lastLogIndex || 0));
                if (voter.currentTerm===nextTerm && (voter.votedFor===null || voter.votedFor===candidate.id) && candidateLogFresh) {
                    voter.votedFor=candidate.id;voter.vote=candidate.id;votes++;showMessage(voter.id,candidate.id,"VoteGranted");
                } else { showMessage(voter.id,candidate.id,"VoteRejected"); }
                messageCount++;renderNodes();
            }
        });
    });
    simulationSteps.push({
        message:()=>votes>=majority
            ? `N${candidate.id} memperoleh ${votes} suara; mayoritas konfigurasi ${totalMembers} anggota adalah ${majority}.`
            : `N${candidate.id} hanya memperoleh ${votes} suara; mayoritas ${majority} tidak tercapai.`,
        action:()=>{
            if (votes >= majority) {
                leader=candidate.id;
                nodes.forEach(n=>{n.state=n.alive?"Follower":"Down";});
                candidate.state="Leader";
            } else {
                leader=null;
                candidate.state="Follower";
            }
            renderNodes();
        }
    });
    alive.filter(n=>n.id!==candidate.id).forEach(follower=>simulationSteps.push({
        message:()=>leader===candidate.id
            ? `Leader N${candidate.id} mengirim AppendEntries/heartbeat term ${nextTerm} kepada N${follower.id}.`
            : `Heartbeat tidak dikirim kepada N${follower.id} karena belum ada leader sah.`,
        action:()=>{if(leader===candidate.id){heartbeatCount++;showMessage(candidate.id,follower.id,"AppendEntries");}renderNodes();}
    }));
}

// ---------- NODE PULSE ----------

function pulseNode(id) {
    const element = Array.from(nodeContainer.children).find(el => {
        const text = el.querySelector("strong");
        return text && text.textContent === "N" + id;
    });

    if (!element) return;

    element.classList.add("election-active");

    setTimeout(() => {
        element.classList.remove("election-active");
    }, 1400);
}

// ---------- EXECUTE STEP ----------

function executeStep() {
    if (stepIndex >= simulationSteps.length) {
        stopSimulation();
        finishElectionClock();
        setSimulationStatus("Completed");
        electionStatusDisplay.textContent = "Completed";
        logEvent("Simulasi selesai.");
        return false;
    }

    const step = simulationSteps[stepIndex];

    const stepMessage = typeof step.message === "function" ? step.message() : step.message;
    updateLearningPanel(stepMessage, stepIndex, simulationSteps.length);
    updateAlgorithmExplanation(stepMessage, stepIndex + 1, simulationSteps.length);
    logEvent(stepMessage);

    if (step.action) step.action();

    stepIndex++;

    if (stepIndex >= simulationSteps.length) {
        stopSimulation();
        finishElectionClock();
        simStatus.textContent = "Completed";
        electionStatusDisplay.textContent = "Completed";
    }

    return true;
}

// ---------- START / STEP / PAUSE ----------

function finishElectionClock() {
    if (electionStartedAt !== null) {
        electionDuration += Math.max(0, (Date.now() - electionStartedAt) / 1000);
        electionStartedAt = null;
        updateStats();
        persistSimulationResult();
    }
}

async function persistSimulationResult() {
    if (!currentSimulationEvents.length && electionDuration <= 0) return;

    if (backendStatusDisplay) {
        backendStatusDisplay.textContent = "Simulasi selesai. Menyimpan riwayat ke backend...";
        backendStatusDisplay.className = "backend-status checking";
    }

    try {
        const response = await fetch(`${API_BASE_URL}/simulations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                algorithm,
                totalNodes: nodes.length,
                activeNodes: getAliveNodes().length,
                leader,
                messageCount,
                durationSeconds: Number(electionDuration.toFixed(3)),
                events: currentSimulationEvents
            })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || `HTTP ${response.status}`);

        if (backendStatusDisplay) {
            backendStatusDisplay.textContent = `Backend dan MySQL terhubung. Riwayat simulasi #${result.id} berhasil disimpan.`;
            backendStatusDisplay.className = "backend-status connected";
        }
        logEvent(`Riwayat simulasi #${result.id} berhasil disimpan ke MySQL.`);
        await loadSavedHistory();
    } catch (error) {
        if (backendStatusDisplay) {
            backendStatusDisplay.textContent = `Gagal menyimpan riwayat: ${error.message}. Simulasi lokal tetap dapat digunakan.`;
            backendStatusDisplay.className = "backend-status disconnected";
        }
    }
}

async function checkBackendConnection() {
    if (!backendStatusDisplay) return;
    backendStatusDisplay.textContent = "Memeriksa koneksi backend dan MySQL...";
    backendStatusDisplay.className = "backend-status checking";

    try {
        const response = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.status !== "connected") {
            throw new Error(data.message || `Health check gagal (HTTP ${response.status})`);
        }

        const catalogResponse = await fetch(`${API_BASE_URL}/algorithms`, { cache: "no-store" });
        const catalog = await catalogResponse.json().catch(() => []);
        if (!catalogResponse.ok) throw new Error(catalog.message || "Katalog algoritma tidak dapat dibaca.");
        algorithmCatalog = Array.isArray(catalog) ? catalog : [];
        backendIsConnected = true;
        backendStatusDisplay.textContent = `Backend Node.js dan MySQL terhubung (${data.database}). ${algorithmCatalog.length} algoritma tersedia.`;
        backendStatusDisplay.className = "backend-status connected";
        await loadSavedHistory();
    } catch (error) {
        backendIsConnected = false;
        backendStatusDisplay.textContent = `Backend/MySQL belum terhubung: ${error.message}. Jalankan backend pada port 3000 dan pastikan MySQL aktif.`;
        backendStatusDisplay.className = "backend-status disconnected";
        if (savedHistoryDisplay) {
            savedHistoryDisplay.textContent = "Riwayat belum dapat dimuat. Simulasi tetap dapat dijalankan secara lokal.";
        }
    }
}

async function loadSavedHistory() {
    if (!savedHistoryDisplay) return;
    try {
        const response = await fetch(`${API_BASE_URL}/simulations`, { cache: "no-store" });
        const rows = await response.json().catch(() => []);
        if (!response.ok) throw new Error(rows.message || "Gagal mengambil riwayat dari MySQL.");

        savedHistoryDisplay.replaceChildren();
        if (!Array.isArray(rows) || rows.length === 0) {
            savedHistoryDisplay.textContent = "Belum ada riwayat simulasi tersimpan.";
            return;
        }

        rows.forEach(row => {
            const item = document.createElement("p");
            item.className = "saved-history-item";
            const date = new Date(row.created_at);
            const dateLabel = Number.isNaN(date.getTime()) ? "Waktu tidak tersedia" : date.toLocaleString("id-ID");
            item.textContent = `${String(row.algorithm).toUpperCase()} · ${dateLabel} · Leader ${row.leader_id ? `N${row.leader_id}` : "Tidak ada"} · ${row.active_nodes}/${row.total_nodes} node aktif · ${row.message_count} pesan · ${Number(row.duration_seconds).toFixed(1)} dtk`;
            savedHistoryDisplay.appendChild(item);
        });
    } catch (error) {
        savedHistoryDisplay.textContent = `Riwayat gagal dimuat: ${error.message}`;
    }
}

function startSimulation() {
    if (running) return;

    if (stepIndex === 0 || stepIndex >= simulationSteps.length) {
        buildSteps();
        electionStartedAt = Date.now();
    } else if (electionStartedAt === null) {
        electionStartedAt = Date.now();
    }

    if (simulationSteps.length === 0) return;

    running = true;
    setSimulationStatus("Running");
    electionStatusDisplay.textContent = "Running";

    interval = setInterval(() => {
        const result = executeStep();
        if (!result || stepIndex >= simulationSteps.length) {
            stopSimulation();
            finishElectionClock();
        }
    }, simulationSpeed);

    updateStats();
}

function stepSimulation() {
    if (running) return;
    if (stepIndex === 0 || stepIndex >= simulationSteps.length) {
        buildSteps();
        electionStartedAt = Date.now();
        setSimulationStatus("Step Mode");
    }
    executeStep();
    if (stepIndex >= simulationSteps.length) {
        finishElectionClock();
        electionStatusDisplay.textContent = "Completed";
    } else {
        electionStatusDisplay.textContent = "Step Mode";
    }
}

function stopSimulation() {
    running = false;

    if (interval) {
        clearInterval(interval);
        interval = null;
    }

    updateStats();
}

function pauseSimulation() {
    if (electionStartedAt !== null) {
        electionDuration += Math.max(0, (Date.now() - electionStartedAt) / 1000);
        electionStartedAt = null;
    }
    stopSimulation();
    setSimulationStatus("Paused");
    electionStatusDisplay.textContent = "Paused";
    logEvent("Simulasi dijeda.");
}

// ---------- RESET ----------

function resetSimulation() {
    
    stopSimulation();

    nodes.forEach(node => {
        node.state = node.alive ? "Follower" : "Down";
        node.vote = null;
        node.votedFor = null;
    });

    leader = leader && getNode(leader)?.alive ? leader : null;
    nodes.forEach(n => { n.state = n.alive ? (n.id === leader ? "Leader" : "Follower") : "Down"; });
    messageCount = 0;
    heartbeatCount = 0;
    electionDuration = 0;
    electionStartedAt = null;

    stepIndex = 0;
    simulationSteps = [];

    resetLearningPanel();

    messageOverlay.innerHTML = "";
    eventLog.innerHTML = "";

    logEvent("Simulasi diatur ulang. Jaringan siap.");

    setSimulationStatus("Ready");
    electionStatusDisplay.textContent = "Idle";

    renderNodes();
}

// ---------- NODE MANAGEMENT ----------
addNodeBtn.addEventListener("click", () => {
    if (running) pauseSimulation();
    maxNodeId = Math.max(maxNodeId, ...nodes.map(n=>n.id), 0) + 1;
    nodes.push({id:maxNodeId,alive:true,state:"Follower",vote:null,currentTerm:raftTerm,votedFor:null,lastLogTerm:0,lastLogIndex:0});
    resetAfterMembershipChange();
    logEvent(`N${maxNodeId} ditambahkan ke konfigurasi simulasi. Perubahan membership berlaku pada election berikutnya.`);
    updateAlgorithmExplanation();
});

killNodeBtn.addEventListener("click", () => {
    if (running) pauseSimulation();
    const id = Number(nodeSelect?.value || leader || getAliveNodes()[0]?.id);
    const target = getNode(id);
    if (!target || !target.alive) { logEvent("Pilih node yang masih aktif untuk dimatikan."); return; }
    target.alive=false; target.state="Down"; target.vote=null;
    if (leader===target.id) leader=null;
    logEvent(`N${target.id} mengalami crash dan tidak lagi mengirim atau menerima pesan.`);
    resetAfterMembershipChange();
});

recoverNodeBtn.addEventListener("click", () => {
    if (running) pauseSimulation();
    const id = Number(nodeSelect?.value);
    const target = getNode(id);
    if (!target || target.alive) { logEvent("Pilih node yang berstatus mati untuk dipulihkan."); return; }
    target.alive=true; target.state="Follower"; target.vote=null; target.votedFor=null;
    // Raft node yang pulih tidak otomatis merebut leader; ia mengikuti term leader aktif.
    if (algorithm === "raft" && leader && getNode(leader)?.alive) target.currentTerm=Math.max(target.currentTerm||0,getNode(leader).currentTerm||raftTerm);
    logEvent(`N${target.id} pulih dan kembali menjadi anggota aktif. ${algorithm==="raft"?"Node mengikuti term terbaru dan tidak otomatis menjadi leader.":"Election berikutnya akan mengikuti aturan algoritma."}`);
    resetAfterMembershipChange();
});

function resetAfterMembershipChange() {
    stopSimulation();
    simulationSteps=[]; stepIndex=0; messageCount=0; heartbeatCount=0; electionDuration=0; electionStartedAt=null;
    nodes.forEach(n=>{if(!n.alive)n.state="Down";else if(n.id===leader)n.state="Leader";else n.state="Follower";});
    messageOverlay.innerHTML="";
    renderNodes();
    setSimulationStatus("Ready");
    electionStatusDisplay.textContent="Idle";
    updateLearningPanel("Konfigurasi node berubah. Jalankan election baru untuk melihat hasil berdasarkan keanggotaan terbaru.",0,1);
    updateStats();
}

// ---------- BUTTON EVENTS ----------

startBtn.addEventListener("click", startSimulation);
stepBtn.addEventListener("click", stepSimulation);
pauseBtn.addEventListener("click", pauseSimulation);
resetBtn.addEventListener("click", resetSimulation);

if (speedControl) {
    speedControl.addEventListener("input", () => {
        simulationSpeed = Number(speedControl.value);
        if (speedValue) speedValue.textContent = simulationSpeed < 800 ? "Cepat" : simulationSpeed > 1600 ? "Lambat" : "Normal";
        if (running) { stopSimulation(); startSimulation(); }
    });
}

// ---------- ALGORITHM EXPLANATION ----------

function updateAlgorithmExplanation(stepMessage = "", stepNumber = 0, totalSteps = 0) {
    if (!explanation) return;

    const descriptions = {
        bully: "Bully Algorithm memilih coordinator berdasarkan ID tertinggi di antara node yang masih aktif. Node pemulai mengirim pesan ELECTION ke node dengan ID lebih tinggi. Node yang lebih tinggi membalas ANSWER/OK; setelah tidak ada kandidat lebih tinggi yang merespons, coordinator diumumkan.",
        ring: "Ring Algorithm meneruskan pesan ELECTION ke successor aktif dalam urutan satu arah. Setiap node meneruskan pesan dan ID-nya dicatat dalam daftar peserta. Setelah pesan kembali ke penginisiasi, ID tertinggi dipilih dan pesan COORDINATOR diedarkan untuk mengumumkan leader.",
        raft: "Raft menggunakan pemungutan suara berbasis term. Follower yang tidak menerima heartbeat dapat menjadi Candidate, menaikkan currentTerm, lalu mengirim RequestVote. Candidate menjadi Leader jika memperoleh suara mayoritas (lebih dari setengah node yang memenuhi konfigurasi). Leader kemudian mengirim AppendEntries/heartbeat."
    };

    const description = descriptions[algorithm] || descriptions.bully;
    if (!stepMessage) {
        explanation.textContent = description;
        return;
    }
    const progress = totalSteps > 0 ? ` Tahap ${Math.min(stepNumber, totalSteps)} dari ${totalSteps}.` : "";
    explanation.textContent = `${description} Peristiwa simulasi: ${stepMessage}${progress}`;
}

// ---------- QUIZ ----------

const quizData = [
    {
        question: "Apa tujuan utama Leader Election?",
        options: [
            "Menghapus seluruh node",
            "Memilih satu node sebagai pemimpin",
            "Mengurangi jumlah server",
            "Menghentikan komunikasi"
        ],
        answer: 1,
        explanation: "Leader Election bertujuan memilih satu node sebagai pemimpin."
    },
    {
        question: "Pada Bully Algorithm, node mana yang menjadi coordinator?",
        options: [
            "Node ID terendah",
            "Node pertama dibuat",
            "Node ID tertinggi yang aktif",
            "Node dengan IP terkecil"
        ],
        answer: 2,
        explanation: "Bully memilih node ID tertinggi yang masih aktif."
    },
    {
        question: "Bagaimana komunikasi Ring Algorithm?",
        options: [
            "Broadcast ke semua node",
            "Pesan diteruskan melalui struktur ring",
            "Node dimatikan",
            "Melalui database"
        ],
        answer: 1,
        explanation: "Pesan election diteruskan secara berurutan melalui ring."
    },
    {
        question: "Apa state utama dalam Raft?",
        options: [
            "Master, Slave, Client",
            "Sender, Receiver, Router",
            "Follower, Candidate, Leader",
            "Primary, Secondary, Backup"
        ],
        answer: 2,
        explanation: "Raft memiliki state Follower, Candidate, dan Leader."
    },
    {
        question: "Candidate Raft menjadi leader jika?",
        options: [
            "Memiliki ID terkecil",
            "Meminta satu vote",
            "Mendapatkan mayoritas vote",
            "Semua node berhenti"
        ],
        answer: 2,
        explanation: "Candidate harus memperoleh mayoritas vote pada term yang sama."
    }
];

let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const quizNextButton = document.getElementById("next-question");
const quizNumber = document.getElementById("quiz-number");
const quizScoreLabel = document.getElementById("quiz-score-label");
const quizProgress = document.getElementById("quiz-progress");

function renderQuiz() {
    quizAnswered = false;

    if (quizIndex >= quizData.length) {
        showQuizResult();
        return;
    }

    const current = quizData[quizIndex];

    quizNumber.textContent = `Question ${quizIndex + 1} / ${quizData.length}`;
    quizScoreLabel.textContent = `Score: ${quizScore}`;

    quizProgress.style.width =
        ((quizIndex / quizData.length) * 100) + "%";

    quizQuestion.textContent = current.question;
    quizOptions.innerHTML = "";
    quizFeedback.innerHTML = "";

    quizNextButton.disabled = true;
    quizNextButton.textContent =
        quizIndex === quizData.length - 1
            ? "See Result →"
            : "Next Question →";

    current.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.className = "quiz-option";
        button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;

        button.addEventListener("click", () => selectAnswer(index));

        quizOptions.appendChild(button);
    });
}

function selectAnswer(selectedIndex) {
    if (quizAnswered) return;

    quizAnswered = true;

    const current = quizData[quizIndex];
    const options = quizOptions.querySelectorAll(".quiz-option");

    options.forEach((option, index) => {
        option.classList.add("disabled");

        if (index === current.answer) {
            option.classList.add("correct");
        }

        if (index === selectedIndex && index !== current.answer) {
            option.classList.add("wrong");
        }
    });

    if (selectedIndex === current.answer) {
        quizScore++;

        quizFeedback.innerHTML = `
            <span style="color:#36d6a0">✓ Correct Answer!</span>
            <p style="color:#9eacc2;margin-top:8px">
                ${current.explanation}
            </p>
        `;
    } else {
        quizFeedback.innerHTML = `
            <span style="color:#fb7185">✕ Incorrect Answer</span>
            <p style="color:#9eacc2;margin-top:8px">
                ${current.explanation}
            </p>
        `;
    }

    quizScoreLabel.textContent = `Score: ${quizScore}`;
    quizNextButton.disabled = false;
}

function showQuizResult() {
    quizProgress.style.width = "100%";
    quizQuestion.textContent = "Quiz Completed!";

    quizOptions.innerHTML = `
        <div style="
            padding:30px;
            text-align:center;
            background:#18243a;
            border-radius:12px;
            border:1px solid #30425e;
        ">
            <div style="font-size:40px;margin-bottom:12px">🏆</div>
            <h2 style="margin-bottom:10px">
                ${quizScore} / ${quizData.length}
            </h2>
            <p style="color:#9eacc2;font-size:13px">
                ${
                    quizScore === quizData.length
                    ? "Excellent! Kamu menguasai materi."
                    : quizScore >= 3
                    ? "Bagus! Terus tingkatkan pemahamanmu."
                    : "Coba pelajari materi kembali."
                }
            </p>
        </div>
    `;

    quizFeedback.innerHTML = "";
    quizNextButton.disabled = false;
    quizNextButton.textContent = "↻ Try Again";
}

quizNextButton.addEventListener("click", () => {
    if (quizIndex >= quizData.length) {
        quizIndex = 0;
        quizScore = 0;
        renderQuiz();
        return;
    }

    quizIndex++;
    renderQuiz();
});

// ---------- INITIALIZE ----------

createInitialNodes();
renderNodes();
updateAlgorithmExplanation();
renderQuiz();

setSimulationStatus("Ready");
if (raftSplitVoteControl) raftSplitVoteControl.disabled = algorithm !== "raft";

logEvent("Website LEARN siap digunakan.");
logEvent("Lima node awal telah dibuat.");
logEvent("Pilih algoritma untuk memulai.");
checkBackendConnection();

// HAPUS PANEL INTERACTIVE LEARNING SAJA
document.addEventListener("DOMContentLoaded", () => {
    const panel = document.getElementById("learning-panel");
    if (panel) {
        panel.remove();
    }
});


/* ==========================================
   ANIMATED TECHNOLOGY NETWORK
========================================== */

function createNetworkBackground() {
    const hero = document.querySelector(".hero");

    if (!hero || document.getElementById("network-background")) {
        return;
    }

    const canvas = document.createElement("canvas");
    canvas.id = "network-background";
    hero.prepend(canvas);

    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let nodes = [];
    let animationFrame;

    const nodeCount = 65;
    const maxDistance = 170;

    function resizeCanvas() {
        const rect = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = rect.width;
        height = rect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createNodes() {
        nodes = [];

        for (let i = 0; i < nodeCount; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                radius: Math.random() * 2 + 1
            });
        }
    }

    function drawCircuitLines() {
        // Garis sirkuit dekoratif
        ctx.save();

        ctx.strokeStyle = "rgba(69, 160, 240, 0.20)";
        ctx.lineWidth = 1.5;

        const circuits = [
            [
                [width * 0.45, height * 0.20],
                [width * 0.55, height * 0.20],
                [width * 0.59, height * 0.08],
                [width * 0.70, height * 0.08]
            ],
            [
                [width * 0.42, height * 0.78],
                [width * 0.52, height * 0.78],
                [width * 0.56, height * 0.66],
                [width * 0.68, height * 0.66]
            ]
        ];

        circuits.forEach(points => {
            ctx.beginPath();
            ctx.moveTo(points[0][0], points[0][1]);

            points.slice(1).forEach(point => {
                ctx.lineTo(point[0], point[1]);
            });

            ctx.stroke();

            points.forEach(point => {
                ctx.beginPath();
                ctx.arc(point[0], point[1], 3, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(65, 165, 255, 0.65)";
                ctx.fill();
            });
        });

        ctx.restore();
    }

    function drawNetwork() {
        ctx.clearRect(0, 0, width, height);

        drawCircuitLines();

        // Gerakan node
        nodes.forEach(node => {
            node.x += node.vx;
            node.y += node.vy;

            if (node.x < 0 || node.x > width) {
                node.vx *= -1;
            }

            if (node.y < 0 || node.y > height) {
                node.vy *= -1;
            }
        });

        // Garis penghubung antar-node
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i];
                const b = nodes[j];

                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    const opacity = (1 - distance / maxDistance) * 0.5;

                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);

                    ctx.strokeStyle =
                        `rgba(90, 180, 255, ${opacity})`;

                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        // Titik node bercahaya
        nodes.forEach(node => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);

            ctx.fillStyle = "#48baff";
            ctx.shadowColor = "#39aaff";
            ctx.shadowBlur = 12;

            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Cahaya bergerak di sepanjang koneksi
        const time = performance.now() / 1000;

        nodes.forEach((node, index) => {
            const next = nodes[(index + 1) % nodes.length];

            const progress = (time * 0.22 + index * 0.17) % 1;

            const x = node.x + (next.x - node.x) * progress;
            const y = node.y + (next.y - node.y) * progress;

            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);

            ctx.fillStyle = "#d7f2ff";
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 15;

            ctx.fill();
            ctx.shadowBlur = 0;
        });

        animationFrame = requestAnimationFrame(drawNetwork);
    }

    resizeCanvas();
    createNodes();
    drawNetwork();

    // Sesuaikan ukuran ketika browser berubah
    window.addEventListener("resize", () => {
        cancelAnimationFrame(animationFrame);
        resizeCanvas();
        createNodes();
        drawNetwork();
    });
}

// Menjalankan animasi setelah halaman dimuat
if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        createNetworkBackground
    );
} else {
    createNetworkBackground();
}

// Jaga bentuk lingkaran dan posisi node ketika ukuran layar berubah.
window.addEventListener("resize", renderNodes);
