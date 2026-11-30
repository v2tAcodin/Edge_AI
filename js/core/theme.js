// ==========================================
// PROJECT THAI — THEME CONTROLLER (ES MODULE)
// Light / Dark theme synced with localStorage & OS preference
// ==========================================
import { showToast } from "./utils.js";

const STORAGE_THEME = "mr_thai_theme_v1";

export function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved === "light" || saved === "dark") return saved;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
        return "light";
    }
    return "dark";
}

export function applyTheme(theme, { persist = true } = {}) {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
        localStorage.setItem(STORAGE_THEME, theme);
    }

    // Update all theme toggle buttons (header + dock)
    document.querySelectorAll(".btn-theme-toggle").forEach((btn) => {
        const iconEl = btn.querySelector(".dock-icon");
        if (iconEl) {
            iconEl.textContent = theme === "light" ? "☀️" : "🌙";
        } else {
            btn.textContent = theme === "light" ? "☀️" : "🌙";
        }
        btn.title = theme === "light" ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng";
    });

    // Update meta theme-color for mobile browsers
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute("content", theme === "light" ? "#f8fafc" : "#090d16");
    }
}

export function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next, { persist: true });
    if (typeof window.AudioEngine !== "undefined" && window.AudioEngine.playSFX) {
        window.AudioEngine.playSFX("whoosh");
    }
    showToast(next === "light" ? "☀️ Chế độ sáng" : "🌙 Chế độ tối");
}

export function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    applyTheme(getPreferredTheme(), { persist: Boolean(saved) });

    if (window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
            if (!localStorage.getItem(STORAGE_THEME)) {
                applyTheme(e.matches ? "light" : "dark", { persist: false });
            }
        });
    }
}

if (typeof window !== "undefined") {
    window.getPreferredTheme = getPreferredTheme;
    window.applyTheme = applyTheme;
    window.toggleTheme = toggleTheme;
}
