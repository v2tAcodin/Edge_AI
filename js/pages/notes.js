// ==========================================
// PROJECT THAI — STANDALONE NOTES PAGE (notes.html)
// Extracted from notes.html inline <script>
// ==========================================
import "../core/icons.js";
import "../core/utils.js";
import { initTheme } from "../core/theme.js";
import { initPwa } from "../core/pwa.js";
import "../features/quick-notes.js";

export function setStandaloneFilter(filter, el) {
    document.querySelectorAll(".sidebar-menu-item").forEach((i) => i.classList.remove("active"));
    if (el) el.classList.add("active");
    if (window.QuickNotes) {
        window.QuickNotes.setFilter(filter);
    }
}

export function updateSidebarCounts() {
    if (!window.QuickNotes) return;
    const notes = window.QuickNotes.getNotes();
    const setCount = (id, count) => {
        const el = document.getElementById(id);
        if (el) el.innerText = count;
    };

    setCount("side-count-all", notes.length);
    setCount("side-count-pinned", notes.filter((n) => n.pinned).length);
    setCount("side-count-urgent", notes.filter((n) => n.category === "urgent").length);
    setCount("side-count-todo", notes.filter((n) => n.category === "todo").length);
    setCount("side-count-idea", notes.filter((n) => n.category === "idea").length);
    setCount("side-count-code", notes.filter((n) => n.category === "code").length);
}

function boot() {
    initTheme();
    initPwa();
    window.addEventListener("quicknotes:changed", updateSidebarCounts);
    setTimeout(updateSidebarCounts, 100);
}

window.setStandaloneFilter = setStandaloneFilter;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
} else {
    boot();
}
