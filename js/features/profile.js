/**
 * Project Thai: Profile & Verified Competencies Module (CV 3.0)
 * Renders engineer background, verified skills radar matrix (4 axes SVG),
 * core engineering principles, and printable recruiter-friendly CV.
 */

(function(root) {
    'use strict';

    function svgIcon(name, size = 15) {
        return (typeof window !== 'undefined' && typeof window.cmIcon === 'function')
            ? window.cmIcon(name, size)
            : '';
    }

    function renderProfileView() {
        const data = root.PortfolioData || (typeof window !== 'undefined' ? window.PortfolioData : null);
        if (!data || !data.engineerProfile) return;

        const eng = data.engineerProfile;

        // 1. Hero Identity & Bio
        const nameEl = document.getElementById("hero-name-display");
        if (nameEl) nameEl.innerText = eng.name;

        const roleEl = document.getElementById("hero-role-display");
        if (roleEl) roleEl.innerText = eng.title;

        const bioEl = document.getElementById("hero-bio-display");
        if (bioEl) bioEl.innerText = eng.bio;

        const statusEl = document.getElementById("hero-badge-status");
        if (statusEl) {
            const statusText = eng.status || eng.statusBadge || 'Open for Engineering Challenges';
            statusEl.innerHTML = `<span class="cm-status-dot" aria-hidden="true"></span><span>${statusText}</span>`;
        }

        const avatarEl = document.getElementById("profile-avatar-icon");
        if (avatarEl) avatarEl.innerHTML = svgIcon('cpu', 26);

        // 2. Connect Links
        const connectEl = document.getElementById("profile-connect-links");
        if (connectEl) {
            const githubUrl = (eng.connect && eng.connect.github) || eng.github || "https://github.com/v2tAcodin";
            const linkedinUrl = (eng.connect && eng.connect.linkedin) || eng.linkedin || "https://linkedin.com";
            const emailAddr = (eng.connect && eng.connect.email) || eng.email || "v2t.embedded@gmail.com";
            connectEl.innerHTML = `
                <a href="${githubUrl}" target="_blank" rel="noopener noreferrer" class="cm-btn cm-btn--sm">
                    ${svgIcon('github', 14)}<span>GitHub</span>
                </a>
                <a href="${linkedinUrl}" target="_blank" rel="noopener noreferrer" class="cm-btn cm-btn--sm">
                    ${svgIcon('external', 14)}<span>LinkedIn</span>
                </a>
                <a href="mailto:${emailAddr}?subject=Trao%20đổi%20cơ%20hội%20kỹ%20sư%20Edge%20AI" class="cm-btn cm-btn--sm">
                    ${svgIcon('mail', 14)}<span>${emailAddr}</span>
                </a>
            `;
        }

        // 3. Core Principles
        const principlesEl = document.getElementById("profile-principles-container");
        if (principlesEl && Array.isArray(eng.principles)) {
            const principleIcons = ['zap', 'activity', 'shield'];
            principlesEl.innerHTML = eng.principles.map((p, idx) => `
                <div class="cm-card cm-principle-card">
                    <div class="cm-principle-icon">${svgIcon(principleIcons[idx % principleIcons.length], 16)}</div>
                    <h3 class="cm-card-title">${p.title}</h3>
                    <p class="cm-card-subtitle" style="font-size: var(--text-sm); color: var(--text-secondary); line-height: var(--leading-normal);">${p.desc}</p>
                </div>
            `).join('');
        }

        // 4. Skills Radar Matrix (4 Axes SVG)
        const radarData = eng.skillsRadar || eng.radarMatrix || [];
        renderSkillsRadarMatrix(radarData);

        // 5. Production Projects Showcase Summary
        const projSummaryEl = document.getElementById("profile-projects-summary");
        if (projSummaryEl && Array.isArray(data.projects)) {
            projSummaryEl.innerHTML = data.projects.map(p => `
                <div class="profile-proj-card" tabindex="0" role="button" onclick="if(window.PortfolioController) PortfolioController.selectProject('${p.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();if(window.PortfolioController) PortfolioController.selectProject('${p.id}')}">
                    <div class="pp-header">
                        <span class="pp-title">${p.title}</span>
                        <span class="cm-badge cm-badge--success">${p.status}</span>
                    </div>
                    <div class="pp-summary">${p.summary}</div>
                    <div class="pp-metric">FPS: ${p.benchmarks ? (p.benchmarks.fps || 'Real-Time') : 'N/A'} • Latency: ${p.benchmarks ? p.benchmarks.latency : 'N/A'}</div>
                </div>
            `).join('');
        }

        // 6. Auto-generated Printable CV Text
        const cvTextEl = document.getElementById("auto-cv-text");
        if (cvTextEl) {
            const radarText = (eng.radarMatrix || []).map(r => `  • ${r.pillar} (${r.score}%): ${r.description}`).join('\n');
            const projectsText = (data.projects || []).map(p => `  • [${p.status.toUpperCase()}] ${p.title}: ${p.summary}`).join('\n');

            cvTextEl.innerText = 
`# CURRICULUM VITAE // EMBEDDED SYSTEMS & EDGE AI ENGINEER
- Họ và tên: ${eng.name}
- Chức danh: ${eng.title}
- Trạng thái: ${eng.statusBadge}
- Email: ${eng.connect ? eng.connect.email : 'v2t.embedded@gmail.com'}
- GitHub: ${eng.connect ? eng.connect.github : 'https://github.com/v2tAcodin'}

## 1. TỔNG QUAN NĂNG LỰC CỐT LÕI (CORE COMPETENCIES)
${eng.bio}

## 2. MA TRẬN KỸ NĂNG CHUYÊN SÂU (RADAR MATRIX):
${radarText}

## 3. DỰ ÁN THỰC CHIẾN TIÊU BIỂU (PRODUCTION SHOWCASE):
${projectsText}

## 4. NGUYÊN TẮC THIẾT KẾ HỆ THỐNG:
  • Zero Waste Memory: Tối ưu từng byte SRAM và Flash, nói không với cấp phát động.
  • Real-Time Determinism: Đảm bảo độ trễ phản hồi xác định, ngắt cứng chính xác.
  • Air-Gapped Intelligence: Mô hình AI suy luận độc lập tại biên, an toàn bảo mật.`;
        }
    }

    /**
     * Renders a sleek 4-axis SVG Radar Matrix
     */
    function renderSkillsRadarMatrix(radarData) {
        const container = document.getElementById("skills-radar-container");
        if (!container) return;

        if (!Array.isArray(radarData) || radarData.length === 0) {
            container.innerHTML = '<div style="color: var(--text-muted); text-align: center; padding: 20px;">Đang tải dữ liệu radar...</div>';
            return;
        }

        const size = 400;
        const cx = size / 2;
        const cy = size / 2;
        const R = 115;

        // 4 Axes: Top (-PI/2), Right (0), Bottom (PI/2), Left (PI)
        const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

        // Background concentric webs (25%, 50%, 75%, 100%)
        const webLevels = [0.25, 0.5, 0.75, 1.0];
        const webPolygons = webLevels.map(lvl => {
            const pts = angles.map(a => {
                const x = cx + R * lvl * Math.cos(a);
                const y = cy + R * lvl * Math.sin(a);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');
            return `<polygon points="${pts}" fill="none" stroke="var(--border-default)" stroke-width="1" />`;
        }).join('');

        // 4 Axis radial lines
        const axisLines = angles.map(a => {
            const x = cx + R * Math.cos(a);
            const y = cy + R * Math.sin(a);
            return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border-default)" stroke-width="1" stroke-dasharray="3,3" />`;
        }).join('');

        // Data polygon points
        const dataPoints = radarData.map((item, idx) => {
            const score = Math.max(10, Math.min(100, item.score || 80));
            const angle = angles[idx % angles.length];
            const r = R * (score / 100);
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            return { x, y, score, item };
        });

        const polygonPointsStr = dataPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

        // Crisp vertex dots (Calm Minimal cobalt + surface ring)
        const vertexDots = dataPoints.map(p =>
            `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--accent)" stroke="var(--bg-surface)" stroke-width="2" />`
        ).join('');

        // Perimeter Labels (Theme-aware text-primary)
        const labelsSvg = [
            `<text x="${cx}" y="${cy - R - 16}" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600">Embedded Core (${radarData[0] ? radarData[0].score : 95}%)</text>`,
            `<text x="${cx + R + 10}" y="${cy + 4}" text-anchor="start" fill="var(--text-primary)" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600">Edge AI (${radarData[1] ? radarData[1].score : 90}%)</text>`,
            `<text x="${cx}" y="${cy + R + 24}" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600">Protocols (${radarData[2] ? radarData[2].score : 88}%)</text>`,
            `<text x="${cx - R - 10}" y="${cy + 4}" text-anchor="end" fill="var(--text-primary)" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600">Optimize (${radarData[3] ? radarData[3].score : 92}%)</text>`
        ].join('');

        // Detailed pillar cards underneath
        const pillarCards = radarData.map(r => `
            <div class="radar-pillar-card">
                <div class="rpc-header">
                    <span class="rpc-name">${r.pillar}</span>
                    <span class="rpc-score">${r.score}%</span>
                </div>
                <div class="rpc-bar">
                    <div class="rpc-fill" style="width: ${r.score}%;"></div>
                </div>
                <div class="rpc-desc">${r.description}</div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="radar-wrapper">
                <div class="radar-svg-box">
                    <svg viewBox="0 0 ${size} ${size}" class="skills-radar-svg" role="img" aria-label="Skills Radar Matrix">
                        ${webPolygons}
                        ${axisLines}
                        <polygon points="${polygonPointsStr}" fill="var(--accent)" fill-opacity="0.14" stroke="var(--accent)" stroke-width="2" />
                        ${vertexDots}
                        ${labelsSvg}
                    </svg>
                </div>
                <div class="radar-pillars-grid">
                    ${pillarCards}
                </div>
            </div>
        `;
    }

    function copyAutoIntroduction() {
        const cvTextEl = document.getElementById("auto-cv-text");
        if (!cvTextEl) return;
        const text = cvTextEl.innerText;
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                if (typeof root.showToast === 'function') {
                    root.showToast("Đã sao chép đoạn CV Kỹ Sư vào Clipboard!");
                }
            }).catch(() => {});
        }
    }

    function copyPortfolioLink() {
        if (typeof window === 'undefined') return;
        const url = window.location.origin + window.location.pathname + "#profile";
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => {
                if (typeof root.showToast === 'function') {
                    root.showToast("Đã sao chép link Portfolio Online!");
                }
            }).catch(() => {});
        }
    }

    // Export module
    root.renderProfileView = renderProfileView;
    root.renderSkillsRadarMatrix = renderSkillsRadarMatrix;
    root.copyAutoIntroduction = copyAutoIntroduction;
    root.copyPortfolioLink = copyPortfolioLink;

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            renderProfileView,
            renderSkillsRadarMatrix,
            copyAutoIntroduction,
            copyPortfolioLink
        };
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
