// ==========================================
// PROJECT THAI — CORE UTILITIES (ES MODULE)
// Shared toast notifications & HTML escaping
// ==========================================

let toastTimer = null;

export function showToast(message, duration = 3000) {
    const toast = document.getElementById("toast-msg");
    if (!toast) return;
    const text = String(message || "");
    toast.innerText = text.startsWith("✓") || text.startsWith("⚠️") || text.startsWith("💾") || text.startsWith("🗑️") || text.startsWith("⭐") || text.startsWith("📋") || text.startsWith("📥") || text.startsWith("🔗") || text.startsWith("☀️") || text.startsWith("🌙") || text.startsWith("⌨️") || text.startsWith("⚡")
        ? text
        : "✓ " + text;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}

export function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Expose on window for legacy inline handlers & cross-module compatibility
if (typeof window !== "undefined") {
    window.showToast = showToast;
    window.escapeHtml = escapeHtml;
}
