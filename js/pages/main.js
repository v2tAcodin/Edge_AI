// ==========================================
// PROJECT THAI — MAIN ENTRY POINT (index.html)
// Living Portfolio & 3D Interactive Showcase HUD
// ==========================================
import "../core/icons.js";
import { showToast } from "../core/utils.js";
import { initTheme, toggleTheme } from "../core/theme.js";
import { initPwa } from "../core/pwa.js";

// Load data, controller & feature modules in deterministic order
import "../data/portfolio-data.js";
import "../core/portfolio-controller.js";
import "../features/portfolio-grid.js";
import "../features/cyber-tree3d.js";
import "../features/portfolio-hud.js";
import "../features/portfolio-admin.js";
import "../features/profile.js";
import "../features/quick-notes.js";
import "../features/audio.js";
import { openGlobalSearch, closeGlobalSearch } from "../features/search.js";

// Lazy-load Three.js & OrbitControls asynchronously so initial paint is never blocked
const THREE_URLS = [
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js",
];

let threeLoadPromise = null;

function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(script);
    });
}

function ensureThreeAndInitTree() {
    if (!window.skillGalaxy3D) return;
    if (typeof window.THREE !== "undefined") {
        window.skillGalaxy3D.init();
        if (typeof window.skillGalaxy3D.onWindowResize === "function") {
            window.skillGalaxy3D.onWindowResize();
        }
        return;
    }

    if (!threeLoadPromise) {
        threeLoadPromise = loadExternalScript(THREE_URLS[0])
            .then(() => loadExternalScript(THREE_URLS[1]))
            .catch(() => {
                // Offline or blocked CDN: CyberTree3D will activate 2D fallback gracefully
            });
    }

    threeLoadPromise.then(() => {
        if (window.skillGalaxy3D) {
            window.skillGalaxy3D.init();
            if (typeof window.skillGalaxy3D.onWindowResize === "function") {
                window.skillGalaxy3D.onWindowResize();
            }
        }
    });
}

export function switchTab(tabId) {
    const normalized = (tabId === "galaxy" || tabId === "tree3d")
        ? "tree3d"
        : (tabId === "projects" || tabId === "grid")
        ? "grid"
        : tabId;

    document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active", "is-active");
        b.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".cm-bottom-nav-item[data-mobile-tab]").forEach((b) => {
        const isCurrent = b.getAttribute("data-mobile-tab") === normalized;
        b.classList.toggle("is-active", isCurrent);
        b.classList.toggle("active", isCurrent);
        if (isCurrent) {
            b.setAttribute("aria-current", "page");
        } else {
            b.removeAttribute("aria-current");
        }
    });
    document.querySelectorAll("#view-tree3d, #view-galaxy, #view-grid, #view-profile, #view-projects").forEach((v) => {
        if (v) {
            v.style.display = "none";
            v.classList.remove("view-enter");
        }
    });

    function showView(viewId) {
        const el = document.getElementById(viewId);
        if (!el) return;
        el.style.display = "block";
        void el.offsetHeight;
        el.classList.add("view-enter");
    }

    if (normalized === "tree3d") {
        const tabEl = document.getElementById("tab-tree3d");
        if (tabEl) {
            tabEl.classList.add("active", "is-active");
            tabEl.setAttribute("aria-selected", "true");
        }
        showView("view-tree3d");
        showView("view-galaxy");
        if (window.PortfolioController) {
            window.PortfolioController.activeView = "tree3d";
        }
        ensureThreeAndInitTree();
    } else if (normalized === "grid") {
        const tabEl = document.getElementById("tab-grid");
        if (tabEl) {
            tabEl.classList.add("active", "is-active");
            tabEl.setAttribute("aria-selected", "true");
        }
        showView("view-grid");
        showView("view-projects");
        if (window.PortfolioController) {
            window.PortfolioController.activeView = "grid";
        }
        if (window.PortfolioGrid) {
            window.PortfolioGrid.init();
            window.PortfolioGrid.render();
        }
    } else if (normalized === "profile") {
        const tabEl = document.getElementById("tab-profile");
        if (tabEl) {
            tabEl.classList.add("active", "is-active");
            tabEl.setAttribute("aria-selected", "true");
        }
        showView("view-profile");
        if (window.PortfolioController) {
            window.PortfolioController.activeView = "profile";
        }
        if (typeof window.renderProfileView === "function") {
            window.renderProfileView();
        }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    if (typeof window.AudioEngine !== "undefined" && window.AudioEngine.playSFX) {
        window.AudioEngine.playSFX("tab");
    }
}

function initScrollProgress() {
    const bar = document.getElementById("scroll-progress-bar");
    if (!bar) return;

    window.addEventListener(
        "scroll",
        () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            bar.style.width = progress + "%";
        },
        { passive: true }
    );
}

function initTabKeyboardNav() {
    const tablist = document.querySelector('[role="tablist"]');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    tablist.addEventListener("keydown", (e) => {
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        let nextIdx = -1;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== -1) {
            e.preventDefault();
            tabs[nextIdx].focus();
            tabs[nextIdx].click();
        }
    });
}

function initKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
        const tag = e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target.isContentEditable) {
            if (e.key === "Escape") {
                const searchOverlay = document.getElementById("search-overlay");
                if (searchOverlay && searchOverlay.classList.contains("open")) {
                    closeGlobalSearch();
                }
            }
            return;
        }

        // Ctrl+K / Cmd+K — Global Spotlight Search
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            openGlobalSearch();
            return;
        }

        // Escape — Close active overlays
        if (e.key === "Escape") {
            const searchOverlay = document.getElementById("search-overlay");
            if (searchOverlay && searchOverlay.classList.contains("open")) {
                closeGlobalSearch();
                return;
            }
            if (window.QuickNotes && window.QuickNotes.isOpen && window.QuickNotes.isOpen()) {
                window.QuickNotes.close();
                return;
            }
            if (window.PortfolioHUD && window.PortfolioHUD.isOpen && window.PortfolioHUD.isOpen()) {
                window.PortfolioHUD.close();
                return;
            }
            if (window.PortfolioAdmin && window.PortfolioAdmin.isOpen && window.PortfolioAdmin.isOpen()) {
                window.PortfolioAdmin.close();
                return;
            }
            return;
        }

        // T — Toggle theme
        if (e.key === "t" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
            toggleTheme();
            return;
        }

        // Number keys 1-3 — Switch tabs
        if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
            const tabMap = {
                "1": "tree3d",
                "2": "grid",
                "3": "profile",
            };
            if (tabMap[e.key]) {
                switchTab(tabMap[e.key]);
                const names = {
                    tree3d: "3D Skill Tree",
                    grid: "Projects Grid",
                    profile: "Profile & CV",
                };
                showToast(`Chuyển tab: ${names[tabMap[e.key]]}`);
            }
        }
    });
}

function handleInitialHashRoute() {
    const hash = window.location.hash.replace("#", "").trim().toLowerCase();
    if (hash === "grid" || hash === "projects" || hash === "profile") {
        switchTab(hash);
    } else {
        const scheduleInit = window.requestIdleCallback || ((cb) => setTimeout(cb, 50));
        scheduleInit(() => ensureThreeAndInitTree());
    }
}

function boot() {
    initTheme();
    initPwa();
    initScrollProgress();
    initTabKeyboardNav();
    initKeyboardShortcuts();

    if (window.PortfolioData && window.PortfolioController) {
        window.PortfolioController.init(window.PortfolioData);
    }
    if (window.PortfolioGrid) {
        window.PortfolioGrid.init();
        window.PortfolioGrid.render();
    }
    if (window.PortfolioHUD) {
        window.PortfolioHUD.init();
    }
    if (typeof window.renderProfileView === "function") {
        window.renderProfileView();
    }

    handleInitialHashRoute();
    window.addEventListener("hashchange", handleInitialHashRoute);
}

// Expose switchTab globally for HTML onclick handlers
window.switchTab = switchTab;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
} else {
    boot();
}
