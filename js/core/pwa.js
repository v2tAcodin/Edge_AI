// ==========================================
// PROJECT THAI — PWA SERVICE WORKER & INSTALL
// ==========================================
import { showToast } from "./utils.js";

let deferredPrompt = null;

export function initPwa() {
    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
        const btn = document.getElementById("btn-install-pwa");
        if (btn) btn.style.display = "inline-flex";
    });

    if ("serviceWorker" in navigator) {
        const registerSW = () => {
            navigator.serviceWorker
                .register("./sw.js")
                .then((reg) => {
                    console.log("[PWA] Service Worker registered with scope:", reg.scope);
                    if (reg.update) reg.update().catch(() => {});
                })
                .catch((err) => {
                    console.warn("[PWA] Service Worker registration failed:", err);
                });
        };

        if (document.readyState === "complete") {
            registerSW();
        } else {
            window.addEventListener("load", registerSW);
        }
    }
}

export function installPwaApp() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === "accepted") {
            showToast("Đã cài đặt Project Thai Showcase lên thiết bị!");
        }
        deferredPrompt = null;
    });
}

if (typeof window !== "undefined") {
    window.installPwaApp = installPwaApp;
}
