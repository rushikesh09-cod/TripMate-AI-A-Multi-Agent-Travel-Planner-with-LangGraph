const HISTORY_KEY = "travel_history";
let currentThreadId = safeGet("travel_thread_id");
let latestAnswerMarkdown = "";
let stepTimer = null;

/* ---------- helpers ---------- */
function $(id) { return document.getElementById(id); }

function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
}
function safeRemove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
}

function renderMarkdown(md) {
    const text = typeof md === "string" ? md : JSON.stringify(md, null, 2);
    if (typeof marked === "undefined") return escapeHtml(text);
    const html = marked.parse(text);
    return typeof DOMPurify !== "undefined" ? DOMPurify.sanitize(html) : escapeHtml(text);
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- UI state ---------- */
function setPrompt(text) {
    $("userInput").value = text;
    $("userInput").focus();
    $("sidebar").classList.remove("open");
}

function toggleSidebar() { $("sidebar").classList.toggle("open"); }

function setLoading(isLoading) {
    $("sendBtn").disabled = isLoading;
    $("btnText").classList.toggle("hidden", isLoading);
    $("btnLoader").classList.toggle("hidden", !isLoading);

    const step = $("loadingStep");
    clearInterval(stepTimer);

    if (isLoading) {
        const steps = [
            "Reading your request...",
            "Searching flights...",
            "Comparing hotels...",
            "Building your itinerary..."
        ];
        let i = 0;
        step.textContent = steps[0];
        step.classList.remove("hidden");
        stepTimer = setInterval(() => {
            i = Math.min(i + 1, steps.length - 1);
            step.textContent = steps[i];
        }, 4000);
    } else {
        step.classList.add("hidden");
    }
}

function showError(message) {
    const box = $("errorBox");
    box.textContent = message;
    box.classList.remove("hidden");
}

function hideError() {
    const box = $("errorBox");
    box.classList.add("hidden");
    box.textContent = "";
}

/* ---------- tabs ---------- */
function activateTab(name) {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === "panel-" + name));
}

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
});

/* ---------- structured data -> cards ---------- */
function toList(data) {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === "object") {
        // common wrappers: { results: [...] } or { flights: [...] }
        const firstArray = Object.values(data).find(Array.isArray);
        return firstArray || [data];
    }
    return [data];
}

function buildCard(item) {
    const card = document.createElement("article");
    card.className = "data-card";

    if (typeof item !== "object" || item === null) {
        const p = document.createElement("p");
        p.textContent = String(item);
        card.appendChild(p);
        return card;
    }

    const titleKeys = ["name", "hotel_name", "airline", "title", "flight", "flight_number"];
    const titleKey = titleKeys.find(k => item[k] && typeof item[k] !== "object");
    const h = document.createElement("h4");
    h.textContent = titleKey ? item[titleKey] : "Option";
    card.appendChild(h);

    const dl = document.createElement("dl");
    Object.entries(item).slice(0, 12).forEach(([key, value]) => {
        if (key === titleKey || value === null || value === "") return;
        const dt = document.createElement("dt");
        dt.textContent = key.replace(/_/g, " ");
        const dd = document.createElement("dd");
        dd.textContent = typeof value === "object" ? JSON.stringify(value) : String(value);
        dl.append(dt, dd);
    });
    card.appendChild(dl);
    return card;
}

function renderCards(container, data, emptyText) {
    container.innerHTML = "";
    if (typeof data === "string" && data.trim()) {
        container.style.display = "block";
        const box = document.createElement("div");
        box.className = "result-box paper";
        box.innerHTML = renderMarkdown(data);
        container.appendChild(box);
        return 1;
    }
    container.style.display = "";
    const list = toList(data);
    if (!list.length) {
        container.style.display = "block";
        container.innerHTML = `<div class="no-data">${escapeHtml(emptyText)}</div>`;
        return 0;
    }
    list.forEach(item => container.appendChild(buildCard(item)));
    return list.length;
}

function countDays(itinerary) {
    if (Array.isArray(itinerary)) return itinerary.length;
    if (typeof itinerary === "string") {
        const m = itinerary.match(/day\s*\d+/gi);
        return m ? new Set(m.map(s => s.toLowerCase().replace(/\s+/g, ""))).size : 0;
    }
    if (itinerary && typeof itinerary === "object") return Object.keys(itinerary).length;
    return 0;
}

/* ---------- history ---------- */
function loadHistory() {
    try { return JSON.parse(safeGet(HISTORY_KEY) || "[]"); } catch { return []; }
}

function saveToHistory(entry) {
    const list = loadHistory().filter(h => h.id !== entry.id || h.title !== entry.title);
    list.unshift(entry);
    safeSet(HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
    renderHistory();
}

function renderHistory() {
    const box = $("historyList");
    const list = loadHistory();
    box.innerHTML = "";
    if (!list.length) {
        box.innerHTML = '<div class="none">Your trips will appear here.</div>';
        return;
    }
    list.forEach((entry, idx) => {
        const btn = document.createElement("button");
        btn.textContent = entry.title;
        btn.title = entry.title;
        btn.addEventListener("click", () => openHistory(idx));
        box.appendChild(btn);
    });
}

function openHistory(idx) {
    const entry = loadHistory()[idx];
    if (!entry) return;
    currentThreadId = entry.id;
    safeSet("travel_thread_id", entry.id);
    showResult(entry.data, entry.title, false);
    $("sidebar").classList.remove("open");
}

/* ---------- result ---------- */
function showResult(data, title, scroll = true) {
    latestAnswerMarkdown = data.answer || "";

    $("resultBox").innerHTML = renderMarkdown(latestAnswerMarkdown);
    $("tripTitle").textContent = title || "Your travel plan";
    $("threadInfo").textContent = "Trip " + String(data.thread_id || "").slice(0, 8);

    const flights = renderCards($("flightsBox"), data.flight_results, "No flight results for this request.");
    const hotels = renderCards($("hotelsBox"), data.hotel_results, "No hotel results for this request.");

    const itBox = $("itineraryBox");
    const it = data.itinerary;
    itBox.innerHTML = it ? renderMarkdown(it) : '<div class="no-data">No itinerary for this request.</div>';

    $("statFlights").textContent = flights;
    $("statHotels").textContent = hotels;
    $("statDays").textContent = countDays(it);
    $("statCalls").textContent = data.llm_calls ?? 0;

    $("emptyState").classList.add("hidden");
    $("resultSection").classList.remove("hidden");
    activateTab("plan");

    if (scroll) $("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function titleFrom(message) {
    const clean = message.replace(/\s+/g, " ").trim();
    return clean.length > 48 ? clean.slice(0, 48) + "..." : clean;
}

/* ---------- actions ---------- */
async function sendMessage() {
    if ($("sendBtn").disabled) return;
    hideError();

    const message = $("userInput").value.trim();
    if (!message) {
        showError("Enter your travel request first.");
        return;
    }

    setLoading(true);
    try {
        const response = await fetch("/api/travel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message, thread_id: currentThreadId })
        });

        let data;
        try {
            data = await response.json();
        } catch {
            throw new Error("The server returned an unexpected response. Try again in a moment.");
        }

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Something went wrong.");
        }

        currentThreadId = data.thread_id;
        safeSet("travel_thread_id", currentThreadId);

        const title = titleFrom(message);
        showResult(data, title);
        saveToHistory({ id: data.thread_id, title, data });
    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(false);
    }
}

function newTrip() {
    safeRemove("travel_thread_id");
    currentThreadId = null;
    latestAnswerMarkdown = "";
    $("userInput").value = "";
    $("threadInfo").textContent = "No active trip";
    ["statFlights", "statHotels", "statDays", "statCalls"].forEach(id => $(id).textContent = "0");
    $("resultSection").classList.add("hidden");
    $("emptyState").classList.remove("hidden");
    hideError();
    $("sidebar").classList.remove("open");
    $("userInput").focus();
}

function copyResult() {
    const text = $("resultBox").innerText;
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.querySelector(".copy-btn");
        const old = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => (btn.textContent = old), 1400);
    }).catch(() => showError("Could not copy the plan. Select the text and copy it manually."));
}

function downloadPDF() {
    if (!latestAnswerMarkdown) {
        showError("Generate a trip plan before downloading.");
        return;
    }

    // make sure the plan tab is visible so html2canvas can render it
    activateTab("plan");

    const btn = document.querySelector(".download-btn");
    const old = btn.textContent;
    const content = $("pdfContent");
    const title = content.querySelector(".pdf-title");

    btn.textContent = "Preparing PDF...";
    btn.disabled = true;
    title.style.display = "block";

    const options = {
        margin: 0.5,
        filename: "ai-travel-plan.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] }
    };

    html2pdf().set(options).from(content).save()
        .catch(() => showError("Could not create the PDF. Try again."))
        .finally(() => {
            title.style.display = "";
            btn.textContent = old;
            btn.disabled = false;
        });
}

document.addEventListener("keydown", e => {
    if (e.ctrlKey && e.key === "Enter") sendMessage();
});

renderHistory();