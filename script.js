
/* ==========================================
   TWNN TTT2 LOADING SCREEN
   Version 2.0 - Improved Loading Progress
   ========================================== */

const features = [
    "Unlockable Models",
    "Custom Shop Rewards",
    "Prestige Ranks",
    "XP Events",
    "Level Progression",
    "Automatic Bunny Hop",
    "Custom Weapon Spawning"
];

const tips = [
    "Earn XP from kills, wins, body IDs and server events.",
    "Prestige after reaching max level to show off your grind.",
    "XP events can boost every reward source on the server.",
    "Detectives earn bonus XP for identifying bodies.",
    "Use !level in chat to check your current progress.",
    "Join the Discord for updates, events and announcements.",
    "Hold SPACE to automatically bunny hop.",
    "Remember to follow the server rules.",
    "Work together to identify the traitors.",
    "Invite your friends and help grow the TWNN community."
];

const events = [
    "Custom XP Active",
    "Prestige System Online",
    "Shop Rewards Enabled",
    "TTT2 Events Ready"
];

/* Page elements */

const tipText = document.getElementById("tipText");
const statusText = document.getElementById("statusText");
const progressBar = document.getElementById("progressBar");
const percentText = document.getElementById("percentText");
const particles = document.getElementById("particles");

const mapName = document.getElementById("mapName");
const serverEvent = document.getElementById("serverEvent");
const serverFeature = document.getElementById("serverFeature");

/* Loading variables */

let tipIndex = 0;
let eventIndex = 0;
let featureIndex = 0;

let filesTotal = 0;
let filesNeeded = null;

let currentProgress = 0;
let targetProgress = 0;

let currentStatus = "CONNECTING TO SERVER";
let dots = 0;
let receivedGameDetails = false;
let loadingComplete = false;

/* Rotate server tips */

function rotateTips() {
    if (!tipText) return;

    tipIndex = (tipIndex + 1) % tips.length;

    tipText.style.transition = "opacity 0.25s ease";
    tipText.style.opacity = "0";

    setTimeout(function() {
        tipText.textContent = tips[tipIndex];
        tipText.style.opacity = "1";
    }, 250);
}

/* Rotate server events */

function rotateEvents() {
    if (!serverEvent) return;

    eventIndex = (eventIndex + 1) % events.length;
    serverEvent.textContent = events[eventIndex];
}

/* Rotate server features */

function rotateFeatures() {
    if (!serverFeature) return;

    featureIndex = (featureIndex + 1) % features.length;
    serverFeature.textContent = features[featureIndex];
}

/* Update loading status */

function setStatus(message) {
    if (!message) return;

    currentStatus = String(message).toUpperCase();
    dots = 0;

    if (statusText) {
        statusText.textContent = currentStatus;
    }
}

/* Animate loading dots without changing
   the actual loading status */

function animateStatus() {
    if (!statusText || loadingComplete) return;

    dots = (dots + 1) % 4;

    statusText.textContent =
        currentStatus.replace(/\.+$/, "") +
        ".".repeat(dots);
}

/* Set loading progress */

function setProgress(value) {
    value = Number(value);

    if (!Number.isFinite(value)) return;

    value = Math.max(0, Math.min(100, value));

    // Prevent progress moving backwards.
    targetProgress = Math.max(targetProgress, value);
}

/* Smooth progress bar animation */

function animateProgress() {
    if (!progressBar || !percentText) return;

    const difference = targetProgress - currentProgress;

    if (difference > 0.1) {
        currentProgress += Math.max(
            0.1,
            difference * 0.15
        );

        currentProgress = Math.min(
            currentProgress,
            targetProgress
        );
    } else {
        currentProgress = targetProgress;
    }

    const displayedProgress = Math.floor(currentProgress);

    progressBar.style.width = currentProgress + "%";
    percentText.textContent = displayedProgress + "%";
}

/* Calculate actual file download progress */

function updateDownloadProgress() {
    if (filesTotal <= 0 || filesNeeded === null) return;

    const remaining = Math.max(
        0,
        Math.min(filesTotal, filesNeeded)
    );

    const downloaded = filesTotal - remaining;

    const downloadRatio = downloaded / filesTotal;

    // Downloads occupy 10% to 85%.
    // The remaining percentage is reserved
    // for later loading stages.

    const progress = 10 + (downloadRatio * 75);

    setProgress(progress);

    if (remaining === 0) {
        setStatus("DOWNLOADS COMPLETE");
        setProgress(85);
    }
}

/* Animated background particles */

function createParticles() {
    if (!particles) return;

    particles.innerHTML = "";

    for (let i = 0; i < 42; i++) {
        const p = document.createElement("div");

        p.className = "particle";

        p.style.left =
            Math.random() * 100 + "vw";

        p.style.animationDuration =
            (7 + Math.random() * 10) + "s";

        p.style.animationDelay =
            (-Math.random() * 12) + "s";

        p.style.opacity =
            (0.25 + Math.random() * 0.75).toString();

        p.style.width =
            p.style.height =
            (3 + Math.random() * 5) + "px";

        particles.appendChild(p);
    }
}

/* Read map information from loading URL */

function readUrlData() {
    try {
        const params = new URLSearchParams(
            window.location.search
        );

        const map = params.get("map");

        if (map && mapName) {
            mapName.textContent = map;
        }
    } catch (error) {
        console.log("TWNN: URL information unavailable.");
    }
}

/* ==========================================
   GARRY'S MOD LOADING CALLBACKS
   ========================================== */

/* Receive server information */

window.GameDetails = function(
    servername,
    serverurl,
    mapname,
    maxplayers,
    steamid,
    gamemode
) {
    receivedGameDetails = true;

    if (mapname && mapName) {
        mapName.textContent = mapname;
    }

    setStatus("RETRIEVING SERVER INFORMATION");
    setProgress(5);
};

/* Receive actual GMod loading status */

window.SetStatusChanged = function(status) {
    if (!status) return;

    const message = String(status);
    const lower = message.toLowerCase();

    setStatus(message);

    if (lower.includes("retrieving server")) {
        setProgress(5);
    }

    else if (lower.includes("sending client info")) {
        setProgress(8);
    }

    else if (
        lower.includes("download") ||
        lower.includes("workshop")
    ) {
        setProgress(10);
    }

    else if (lower.includes("mounting")) {
        setProgress(86);
    }

    else if (lower.includes("loading resources")) {
        setProgress(88);
    }

    else if (lower.includes("loading map")) {
        setProgress(90);
    }

    else if (lower.includes("starting lua")) {
        setProgress(95);
    }

    else if (lower.includes("lua started")) {
        setProgress(98);
        setStatus("LUA STARTED - FINALISING CONNECTION");
    }

    else if (
        lower.includes("ready to play") ||
        lower.includes("fully connected")
    ) {
        loadingComplete = true;

        setProgress(100);
        setStatus("WELCOME TO TWNN");
    }
};

/* Receive total number of files */

window.SetFilesTotal = function(total) {
    const value = Number(total);

    if (!Number.isFinite(value) || value < 0) return;

    filesTotal = value;

    updateDownloadProgress();
};

/* Receive remaining files */

window.SetFilesNeeded = function(needed) {
    const value = Number(needed);

    if (!Number.isFinite(value) || value < 0) return;

    filesNeeded = value;

    updateDownloadProgress();
};

/* Receive currently downloading file */

window.DownloadingFile = function(fileName) {
    if (!fileName) return;

    const name = String(fileName);

    setStatus("DOWNLOADING " + name);

    setProgress(10);
};

/* ==========================================
   INITIALISE LOADING SCREEN
   ========================================== */

readUrlData();
createParticles();

if (serverEvent) {
    serverEvent.textContent = events[0];
}

if (serverFeature) {
    serverFeature.textContent = features[0];
}

setStatus("CONNECTING TO SERVER");
setProgress(0);

/* Animation timers */

setInterval(rotateTips, 5200);
setInterval(rotateEvents, 4200);
setInterval(rotateFeatures, 5000);

setInterval(animateStatus, 650);
setInterval(animateProgress, 80);

console.log("TWNN Loading Screen v2.0 loaded.");
