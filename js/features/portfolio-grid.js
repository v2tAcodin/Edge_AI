/**
 * Project Thai: Portfolio Grid & Category Filtering Module
 * Renders high-tech responsive project cards with status badges, benchmark metrics,
 * and category filtering synchronized with PortfolioController.
 */

(function(root) {
    'use strict';

    class PortfolioGridClass {
        constructor() {
            this.container = null;
            this.currentCategory = 'all';
            this.initialized = false;
        }

        init() {
            if (typeof document === 'undefined') return;
            this.container = document.getElementById("projects-grid-container");
            if (this.initialized) return;
            this.initialized = true;

            // Listen to global filter changes from PortfolioController
            if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
                window.addEventListener('portfolio:filter-changed', (e) => {
                    if (e && e.detail && e.detail.category) {
                        this.filterCategory(e.detail.category, false);
                    }
                });
            }
        }

        render() {
            if (!this.container) {
                if (typeof document !== 'undefined') {
                    this.container = document.getElementById("projects-grid-container");
                }
            }
            if (!this.container) return;

            const controller = root.PortfolioController || (typeof window !== 'undefined' ? window.PortfolioController : null);
            const data = root.PortfolioData || (typeof window !== 'undefined' ? window.PortfolioData : null);
            
            let projects = [];
            if (controller && typeof controller.getProjects === 'function') {
                projects = controller.getProjects(this.currentCategory);
            } else if (data && Array.isArray(data.projects)) {
                projects = (this.currentCategory === 'all') 
                    ? data.projects 
                    : data.projects.filter(p => p.category === this.currentCategory);
            }

            const svgIcon = (name, size = 14) =>
                (typeof window !== 'undefined' && typeof window.cmIcon === 'function')
                    ? window.cmIcon(name, size)
                    : '';

            if (projects.length === 0) {
                this.container.innerHTML = `
                    <div class="cm-empty" style="grid-column: 1 / -1;">
                        <div class="cm-empty-icon">${svgIcon('search', 20)}</div>
                        <div class="cm-empty-title">Không tìm thấy dự án trong danh mục này</div>
                        <div class="cm-empty-desc">Vui lòng chọn danh mục khác trên thanh lọc.</div>
                    </div>
                `;
                return;
            }

            this.container.innerHTML = projects.map(p => this.renderProjectCard(p)).join('');
        }

        renderProjectCard(p) {
            const svgIcon = (name, size = 14) =>
                (typeof window !== 'undefined' && typeof window.cmIcon === 'function')
                    ? window.cmIcon(name, size)
                    : '';

            const catIconMap = {
                vision: 'eye',
                audio: 'mic',
                iot: 'radio',
                dsp: 'zap',
                imu: 'activity'
            };

            const categoryMeta = (root.PortfolioData && typeof root.PortfolioData.getCategoryMeta === 'function')
                ? root.PortfolioData.getCategoryMeta(p.category)
                : (root.PortfolioData && root.PortfolioData.categoryMeta && root.PortfolioData.categoryMeta[p.category])
                || { label: p.category || 'Embedded' };

            const catIconName = catIconMap[p.category] || 'cpu';

            const statusBadgeClass = p.status === 'In Progress'
                ? 'cm-badge cm-badge--warning'
                : (p.status === 'Architecture Design' ? 'cm-badge cm-badge--accent' : 'cm-badge cm-badge--success');

            const b = p.benchmarks || {};
            const metricsCells = Object.keys(b).slice(0, 3).map(k => {
                const label = k.replace(/([A-Z])/g, ' $1').trim();
                return `
                    <div class="cm-metric-cell">
                        <span class="cm-metric-key">${label}</span>
                        <span class="cm-metric-val">${b[k]}</span>
                    </div>
                `;
            }).join('');

            const tagPills = (p.tags || []).map(t =>
                `<span class="cm-tag">${t}</span>`
            ).join('');

            return `
                <article class="cm-card cm-card--interactive cm-project-card" id="card-${p.id}" tabindex="0" role="button" onclick="PortfolioGrid.onCardClick('${p.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();PortfolioGrid.onCardClick('${p.id}')}">
                    <div class="cm-project-card-top">
                        <span class="cm-project-cat">
                            ${svgIcon(catIconName, 14)}
                            <span>${categoryMeta.label}</span>
                        </span>
                        <span class="${statusBadgeClass}">
                            <span class="cm-status-dot" aria-hidden="true"></span>
                            <span>${p.status}</span>
                        </span>
                    </div>

                    <h3 class="cm-project-title">${p.title}</h3>
                    <p class="cm-project-summary">${p.summary}</p>

                    <div class="cm-project-tags">
                        ${tagPills}
                    </div>

                    <div class="cm-project-metrics">
                        ${metricsCells}
                    </div>

                    <div class="cm-project-footer">
                        <span>Khám Phá Kiến Trúc &amp; Telemetry</span>
                        ${svgIcon('arrowRight', 15)}
                    </div>
                </article>
            `;
        }

        onCardClick(projectId) {
            const controller = root.PortfolioController || (typeof window !== 'undefined' ? window.PortfolioController : null);
            if (controller && typeof controller.selectProject === 'function') {
                controller.selectProject(projectId);
            }
        }

        filterCategory(category, notifyController = true) {
            this.currentCategory = category || 'all';
            this.render();

            // Update active pill button in UI
            if (typeof document !== 'undefined') {
                document.querySelectorAll('.galaxy-filter-pill, .grid-filter-pill').forEach(btn => {
                    const cat = btn.getAttribute('data-track') || btn.getAttribute('data-cat');
                    if (cat === this.currentCategory) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }

            if (notifyController) {
                const controller = root.PortfolioController || (typeof window !== 'undefined' ? window.PortfolioController : null);
                if (controller && typeof controller.filterCategory === 'function') {
                    controller.filterCategory(this.currentCategory);
                }
            }
        }
    }

    const PortfolioGrid = new PortfolioGridClass();

    // Export module
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = PortfolioGrid;
    }
    if (typeof window !== 'undefined') {
        window.PortfolioGrid = PortfolioGrid;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
