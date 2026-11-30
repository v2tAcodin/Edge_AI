// ==========================================================================
// PROJECT THAI — CALM MINIMAL THEME CONTROLLER (ES MODULE)
// Light default + prefers-color-scheme + persistent localStorage toggle
// ==========================================================================
import { showToast } from "./utils.js";
import { icon } from "./icons.js";

const STORAGE_THEME = "mr_thai_theme_v1";

export function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved === "light" || saved === "dark") return saved;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
    }
    return "light";
}

export function applyTheme(theme, { persist = true } = {}) {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
        localStorage.setItem(STORAGE_THEME, theme);
    }

    const svg = theme === "light" ? icon("moon", 16) : icon("sun", 16);
    const label = theme === "light" ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng";

    document.querySelectorAll(".btn-theme-toggle, [data-theme-toggle]").forEach((btn) => {
        const iconSlot = btn.querySelector("[data-theme-icon], .dock-icon");
        if (iconSlot) {
            iconSlot.innerHTML = svg;
        } else {
            btn.innerHTML = svg;
        }
        btn.title = label;
        btn.setAttribute("aria-label", label);
    });

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute("content", theme === "light" ? "#fafafa" : "#0b0b0d");
    }
}

export function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || getPreferredTheme();
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next, { persist: true });
    if (typeof window.AudioEngine !== "undefined" && window.AudioEngine.playSFX) {
        window.AudioEngine.playSFX("whoosh");
    }
    showToast(next === "light" ? "Chế độ sáng" : "Chế độ tối");
}

export function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    applyTheme(getPreferredTheme(), { persist: Boolean(saved) });

    if (window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
            if (!localStorage.getItem(STORAGE_THEME)) {
                applyTheme(e.matches ? "dark" : "light", { persist: false });
            }
        });
    }
}

if (typeof window !== "undefined") {
    window.getPreferredTheme = getPreferredTheme;
    window.applyTheme = applyTheme;
    window.toggleTheme = toggleTheme;
}
