/**
 * Project Thai: 3D Cybernetic Skill Tree & Project Constellation
 * Architectural Calm Minimal Three.js WebGL scene:
 * - Adaptive Light / Dark studio lighting & blueprint compass stage
 * - Sculptural 3-tier radial hierarchy (Root Core -> Knowledge Pillars -> Production Projects)
 * - Smooth Cubic Bezier TubeGeometry arches with soft circular signal pulses
 * - Crisp projected HTML pill labels & live category filtering
 */

(function(root) {
    'use strict';

    const PALETTES = {
        light: {
            bg: 0xf6f7fa,
            fog: 0xf6f7fa,
            gridMajor: 0xc5cad4,
            gridMinor: 0xdbe0e8,
            ring: 0xbac3d0,
            pulseRing: 0x2563eb,
            hemiSky: 0xffffff,
            hemiGround: 0xe4e4e7,
            ambientIntensity: 0.72,
            keyIntensity: 0.95,
            rimIntensity: 0.45,
            roughness: 0.26,
            metalness: 0.08,
            nodeColors: {
                root: '#2563eb',
                'branch-network': '#0284c7',
                'branch-rtos': '#059669',
                'branch-hardware': '#4f46e5',
                'branch-edgeai': '#7c3aed',
                vision: '#7c3aed',
                audio: '#d97706',
                iot: '#0284c7',
                dsp: '#4f46e5',
                imu: '#059669',
                default: '#2563eb'
            }
        },
        dark: {
            bg: 0x0d0e12,
            fog: 0x0d0e12,
            gridMajor: 0x272732,
            gridMinor: 0x191922,
            ring: 0x2e2e3c,
            pulseRing: 0x60a5fa,
            hemiSky: 0xdbeafe,
            hemiGround: 0x121216,
            ambientIntensity: 0.55,
            keyIntensity: 1.05,
            rimIntensity: 0.65,
            roughness: 0.22,
            metalness: 0.22,
            nodeColors: {
                root: '#60a5fa',
                'branch-network': '#38bdf8',
                'branch-rtos': '#34d399',
                'branch-hardware': '#818cf8',
                'branch-edgeai': '#a78bfa',
                vision: '#a78bfa',
                audio: '#fbbf24',
                iot: '#38bdf8',
                dsp: '#818cf8',
                imu: '#34d399',
                default: '#60a5fa'
            }
        }
    };

    function cleanLabelText(str) {
        if (!str) return '';
        // Strip leading pictographs/emojis/technical symbols for crisp Calm Minimal typography
        return String(str)
            .replace(/^[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\uFE0F\s]+/u, '')
            .trim();
    }

    function hexToInt(hex) {
        return parseInt(String(hex || '#2563eb').replace('#', '0x'), 16);
    }

    function isDarkThemeActive() {
        if (typeof document === 'undefined') return false;
        const attr = document.documentElement.getAttribute('data-theme');
        if (attr === 'dark') return true;
        if (attr === 'light') return false;
        return Boolean(
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-color-scheme: dark)').matches
        );
    }

    class CyberTree3DClass {
        constructor() {
            this.container = null;
            this.canvas = null;
            this.labelsLayer = null;
            this.legendEl = null;

            this.scene = null;
            this.camera = null;
            this.renderer = null;
            this.controls = null;
            this.raycaster = null;
            this.mouse = null;

            this.treeGroup = null;
            this.stageGroup = null;
            this.branchesGroup = null;

            this.lights = {};
            this.stageRefs = { grid: null, rings: [], pulseRings: [] };

            this.nodesMap = {}; // { id: { group, mesh, halo, ring, labelEl, data, position, semanticHex } }
            this.edgesList = []; // { mesh, curve, parentId, childId, baseOpacity }
            this.halosList = [];
            this.orbitalRings = [];
            this.particlesData = [];
            this.particlePositions = null;
            this.particleGeometry = null;
            this.particlePoints = null;

            this.hoveredNode = null;
            this.selectedNodeId = null;
            this.activeCategory = 'all';

            // Camera animation & responsive framing
            this.isCameraAnimating = false;
            this.targetCamPos = null;
            this.targetLookAt = null;
            this.defaultCamPos = { x: 0, y: 24, z: 128 };
            this.defaultLookAt = { x: 0, y: 5, z: 0 };

            this.prefersReducedMotion = Boolean(
                typeof window !== 'undefined' &&
                window.matchMedia &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
            );
            this.autoOrbit = !this.prefersReducedMotion;
            this.autoOrbitSpeed = 0.0014;

            this.initialized = false;
            this.is2DFallback = false;
            this._themeObserver = null;
            this._tempVec = null;
            this._rafId = null;
        }

        getPalette() {
            return isDarkThemeActive() ? PALETTES.dark : PALETTES.light;
        }

        getNodeColor(nodeData, palette = this.getPalette()) {
            const c = palette.nodeColors;
            if (nodeData.type === 'root') return c.root;
            if (c[nodeData.id]) return c[nodeData.id];
            if (nodeData.category && c[nodeData.category]) return c[nodeData.category];
            if (nodeData.parent && c[nodeData.parent]) return c[nodeData.parent];
            return c.default;
        }

        init() {
            if (this.initialized) return;
            if (typeof document === 'undefined') return;

            this.container = document.getElementById('galaxy-viewport-container');
            this.canvas = document.getElementById('galaxy-3d-canvas');
            if (!this.container) return;

            this.ensureStageOverlays();
            this.bindGlobalListeners();

            if (typeof THREE === 'undefined') {
                console.warn('[CyberTree3D] THREE is not loaded, activating 2D architectural fallback.');
                this.enable2DFallback();
                this.initialized = true;
                return;
            }

            try {
                this._tempVec = new THREE.Vector3();
                this.setupScene();
                this.setupCameraAndRenderer();
                this.setupLights();
                this.buildArchitecturalStage();
                this.buildCyberneticTree();
                this.setupInteraction();
                this.setupControls();
                this.observeThemeChanges();
                this.syncOrbitButtonUI();

                this.animate();
                this.initialized = true;
            } catch (err) {
                console.error('[CyberTree3D] WebGL setup failed, activating 2D fallback:', err);
                this.enable2DFallback();
                this.initialized = true;
            }
        }

        ensureStageOverlays() {
            if (!this.container) return;

            let labelsLayer = document.getElementById('cm-tree-labels-layer');
            if (!labelsLayer) {
                labelsLayer = document.createElement('div');
                labelsLayer.id = 'cm-tree-labels-layer';
                labelsLayer.className = 'cm-tree-labels-layer';
                labelsLayer.setAttribute('aria-hidden', 'false');
                this.container.appendChild(labelsLayer);
            }
            this.labelsLayer = labelsLayer;

            let legendEl = document.getElementById('cm-tree-legend');
            if (!legendEl) {
                legendEl = document.createElement('div');
                legendEl.id = 'cm-tree-legend';
                legendEl.className = 'cm-tree-legend';
                legendEl.setAttribute('aria-hidden', 'true');
                legendEl.innerHTML = `
                    <span class="cm-tree-legend-item"><span class="cm-tree-legend-dot" style="background: var(--accent);"></span>Core</span>
                    <span class="cm-tree-legend-item"><span class="cm-tree-legend-dot" style="background: var(--purple);"></span>Pillar</span>
                    <span class="cm-tree-legend-item"><span class="cm-tree-legend-dot" style="background: var(--success);"></span>Capstone</span>
                `;
                this.container.appendChild(legendEl);
            }
            this.legendEl = legendEl;
        }

        bindGlobalListeners() {
            if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;

            window.addEventListener('portfolio:filter-changed', (e) => {
                const cat = (e && e.detail && e.detail.category) ? e.detail.category : 'all';
                this.filterCategory(cat);
            });

            window.addEventListener('resize', () => this.onWindowResize());
        }

        observeThemeChanges() {
            if (typeof MutationObserver === 'undefined' || this._themeObserver) return;
            this._themeObserver = new MutationObserver(() => {
                this.applyTheme();
            });
            this._themeObserver.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['data-theme']
            });
        }

        computeResponsiveCamera() {
            const width = (this.container && this.container.clientWidth) ? this.container.clientWidth : 1000;
            const height = (this.container && this.container.clientHeight) ? this.container.clientHeight : 600;
            const aspect = width / Math.max(1, height);

            if (aspect < 0.85) {
                // Narrow mobile portrait (e.g., 360x460): full tree + labels framed inside
                return { cam: { x: 0, y: 32, z: 215 }, lookAt: { x: 0, y: 2, z: 0 } };
            }
            if (aspect < 1.35) {
                // Portrait / square tablet (e.g., 768x580)
                return { cam: { x: 0, y: 28, z: 162 }, lookAt: { x: 0, y: 2, z: 0 } };
            }
            // Desktop landscape: balanced 3-tier framing with generous margin around Core & Capstones
            return { cam: { x: 0, y: 26, z: 142 }, lookAt: { x: 0, y: 2, z: 0 } };
        }

        setupScene() {
            const pal = this.getPalette();
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(pal.bg);
            if (THREE.Fog) {
                this.scene.fog = new THREE.Fog(pal.fog, 145, 310);
            }
        }

        setupCameraAndRenderer() {
            const width = (this.container && this.container.clientWidth) ? this.container.clientWidth : 1000;
            const height = (this.container && this.container.clientHeight) ? this.container.clientHeight : 600;

            const framing = this.computeResponsiveCamera();
            this.defaultCamPos = framing.cam;
            this.defaultLookAt = framing.lookAt;

            this.camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 800);
            this.camera.position.set(this.defaultCamPos.x, this.defaultCamPos.y, this.defaultCamPos.z);
            this.camera.lookAt(this.defaultLookAt.x, this.defaultLookAt.y, this.defaultLookAt.z);

            if (this.canvas) {
                this.renderer = new THREE.WebGLRenderer({
                    canvas: this.canvas,
                    antialias: true,
                    alpha: false,
                    powerPreference: 'high-performance'
                });
                this.renderer.setSize(width, height);
                const pixelRatio = (typeof window !== 'undefined' && window.devicePixelRatio)
                    ? Math.min(window.devicePixelRatio, 2)
                    : 1;
                this.renderer.setPixelRatio(pixelRatio);
                if (typeof THREE.sRGBEncoding !== 'undefined') {
                    this.renderer.outputEncoding = THREE.sRGBEncoding;
                }
            }
        }

        setupLights() {
            const pal = this.getPalette();

            const hemi = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, pal.ambientIntensity);
            hemi.position.set(0, 120, 0);
            this.scene.add(hemi);

            const keyLight = new THREE.DirectionalLight(0xffffff, pal.keyIntensity);
            keyLight.position.set(60, 110, 80);
            this.scene.add(keyLight);

            const rimLight = new THREE.DirectionalLight(0x93c5fd, pal.rimIntensity);
            rimLight.position.set(-70, 50, -60);
            this.scene.add(rimLight);

            this.lights = { hemi, keyLight, rimLight };
        }

        /**
         * Precision Architectural Stage:
         * Clean hairline CAD floor grid + subtle concentric compass rings + slow root pulse.
         */
        buildArchitecturalStage() {
            const pal = this.getPalette();

            if (this.stageGroup) {
                this.scene.remove(this.stageGroup);
            }
            this.stageGroup = new THREE.Group();
            this.stageRefs = { grid: null, rings: [], pulseRings: [] };

            const floorY = -30;

            // 1. Hairline architectural floor grid
            if (THREE.GridHelper) {
                const grid = new THREE.GridHelper(220, 22, pal.gridMajor, pal.gridMinor);
                grid.position.y = floorY;
                if (grid.material) {
                    const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
                    mats.forEach((m) => {
                        m.transparent = true;
                        m.opacity = isDarkThemeActive() ? 0.55 : 0.72;
                    });
                }
                this.stageGroup.add(grid);
                this.stageRefs.grid = grid;
            }

            // 2. Three concentric elevation compass rings framing the 3 tiers
            if (THREE.RingGeometry) {
                const ringSpecs = [
                    { inner: 14.5, outer: 14.9, opacity: 0.45 },
                    { inner: 35.6, outer: 36.0, opacity: 0.35 },
                    { inner: 60.5, outer: 61.0, opacity: 0.25 }
                ];
                ringSpecs.forEach((spec) => {
                    const geom = new THREE.RingGeometry(spec.inner, spec.outer, 96);
                    const mat = new THREE.MeshBasicMaterial({
                        color: pal.ring,
                        transparent: true,
                        opacity: spec.opacity,
                        side: THREE.DoubleSide
                    });
                    const mesh = new THREE.Mesh(geom, mat);
                    mesh.rotation.x = -Math.PI / 2;
                    mesh.position.y = floorY + 0.08;
                    this.stageGroup.add(mesh);
                    this.stageRefs.rings.push(mesh);
                });

                // 3. Two gentle slow radial pulse rings from Root Core footprint
                for (let i = 0; i < 2; i++) {
                    const pGeom = new THREE.RingGeometry(0.92, 1.0, 72);
                    const pMat = new THREE.MeshBasicMaterial({
                        color: pal.pulseRing,
                        transparent: true,
                        opacity: 0.3,
                        side: THREE.DoubleSide
                    });
                    const pMesh = new THREE.Mesh(pGeom, pMat);
                    pMesh.rotation.x = -Math.PI / 2;
                    pMesh.position.y = floorY + 0.14;
                    pMesh.userData = { progress: i * 0.5, speed: 0.0022 };
                    this.stageGroup.add(pMesh);
                    this.stageRefs.pulseRings.push(pMesh);
                }
            }

            this.scene.add(this.stageGroup);
        }

        /**
         * Computes clean, symmetrical 3-tier architectural coordinates from hierarchical data
         * so all nodes & labels sit in harmonious balance without clipping or overlapping.
         */
        computeLayoutPositions(rawNodes) {
            const positions = {};
            const roots = rawNodes.filter((n) => n.type === 'root' || !n.parent);
            const branches = rawNodes.filter((n) => n.type === 'branch');
            const projects = rawNodes.filter((n) => n.type === 'project');

            // Tier 0: Root Core
            roots.forEach((r, idx) => {
                const offset = roots.length > 1 ? (idx - (roots.length - 1) / 2) * 20 : 0;
                positions[r.id] = new THREE.Vector3(offset, -20, 0);
            });

            // Tier 1: Knowledge Pillars evenly spaced at 45° phase offset
            const branchRadius = 35;
            const branchAngles = {};
            branches.forEach((b, idx) => {
                const angle = (idx / Math.max(1, branches.length)) * Math.PI * 2 + Math.PI / 4;
                branchAngles[b.id] = angle;
                const yStagger = idx % 2 === 0 ? 3 : 7;
                positions[b.id] = new THREE.Vector3(
                    Math.cos(angle) * branchRadius,
                    yStagger,
                    Math.sin(angle) * branchRadius
                );
            });

            // Group projects by parent branch for clean sibling fanning
            const byParent = {};
            projects.forEach((p) => {
                const key = p.parent || 'root-cpp';
                if (!byParent[key]) byParent[key] = [];
                byParent[key].push(p);
            });

            // Tier 2: Production Capstones arched above their parent pillar
            Object.keys(byParent).forEach((parentId) => {
                const siblings = byParent[parentId];
                const baseAngle = branchAngles[parentId] !== undefined ? branchAngles[parentId] : 0;
                const count = siblings.length;

                siblings.forEach((p, idx) => {
                    const spread = count === 1 ? 0 : (idx - (count - 1) / 2) * 0.44;
                    const angle = baseAngle + spread;
                    const radius = count > 2 && idx === 1 ? 56 : 60;
                    const yBase = count > 1 ? (26 + (idx % 2) * 8) : 30;
                    positions[p.id] = new THREE.Vector3(
                        Math.cos(angle) * radius,
                        yBase,
                        Math.sin(angle) * radius
                    );
                });
            });

            return positions;
        }

        createSoftDotTexture() {
            if (typeof document === 'undefined' || !THREE.CanvasTexture) return null;
            const size = 64;
            const c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            const ctx = c.getContext('2d');
            if (!ctx) return null;
            const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
            grad.addColorStop(0, 'rgba(255,255,255,1)');
            grad.addColorStop(0.45, 'rgba(255,255,255,0.75)');
            grad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
            return new THREE.CanvasTexture(c);
        }

        buildCyberneticTree() {
            if (!this.scene || typeof THREE === 'undefined') return;

            const data = root.PortfolioData || (typeof window !== 'undefined' ? window.PortfolioData : null) || {};
            const rawNodes = data.skillTreeNodes || [];
            const pal = this.getPalette();

            // Dispose/remove previous treeGroup cleanly on live Admin refresh
            if (this.treeGroup) {
                this.scene.remove(this.treeGroup);
            }
            if (this.labelsLayer) {
                this.labelsLayer.innerHTML = '';
            }

            this.treeGroup = new THREE.Group();
            this.branchesGroup = new THREE.Group();
            this.treeGroup.add(this.branchesGroup);

            this.nodesMap = {};
            this.edgesList = [];
            this.halosList = [];
            this.orbitalRings = [];
            this.particlesData = [];

            const layoutPos = this.computeLayoutPositions(rawNodes);

            // 1. Build Sculptural Nodes & Projected Pill Labels
            rawNodes.forEach((nodeData, idx) => {
                const pos = layoutPos[nodeData.id] || new THREE.Vector3(nodeData.x || 0, nodeData.y || 0, nodeData.z || 0);
                const semanticHex = this.getNodeColor(nodeData, pal);
                const colorInt = hexToInt(semanticHex);

                const nodeGroup = new THREE.Group();
                nodeGroup.position.copy(pos);

                let geom;
                let radius;
                if (nodeData.type === 'root') {
                    radius = 6.2;
                    geom = new THREE.IcosahedronGeometry(radius, 2);
                } else if (nodeData.type === 'branch') {
                    radius = 4.2;
                    geom = new THREE.SphereGeometry(radius, 32, 32);
                } else {
                    radius = 3.5;
                    geom = new THREE.OctahedronGeometry(radius * 1.12, 1);
                }

                const mat = new THREE.MeshStandardMaterial({
                    color: colorInt,
                    roughness: pal.roughness,
                    metalness: pal.metalness,
                    emissive: colorInt,
                    emissiveIntensity: isDarkThemeActive() ? 0.16 : 0.04,
                    transparent: true,
                    opacity: 1
                });

                const mesh = new THREE.Mesh(geom, mat);
                mesh.userData = { id: nodeData.id, data: nodeData };
                nodeGroup.add(mesh);

                // Precision hairline outer halo/collar ring (replaces jagged wireframe sphere)
                let ringMesh = null;
                if (THREE.TorusGeometry) {
                    const ringRadius = nodeData.type === 'root' ? radius * 1.58 : radius * 1.52;
                    const tubeR = nodeData.type === 'root' ? 0.16 : 0.11;
                    const ringGeo = new THREE.TorusGeometry(ringRadius, tubeR, 10, 64);
                    const ringMat = new THREE.MeshBasicMaterial({
                        color: colorInt,
                        transparent: true,
                        opacity: nodeData.type === 'root' ? 0.55 : 0.34
                    });
                    ringMesh = new THREE.Mesh(ringGeo, ringMat);
                    ringMesh.rotation.x = Math.PI / 2 + (idx % 3 - 1) * 0.28;
                    ringMesh.rotation.y = idx * 0.6;
                    ringMesh.userData = {
                        rotSpeedX: nodeData.type === 'root' ? 0.0025 : 0.003 + (idx % 3) * 0.001,
                        rotSpeedZ: nodeData.type === 'root' ? 0.004 : 0.0045
                    };
                    nodeGroup.add(ringMesh);
                    this.orbitalRings.push(ringMesh);

                    // Secondary orthogonal gimbal ring on Root Core
                    if (nodeData.type === 'root') {
                        const gimbal2 = new THREE.Mesh(
                            new THREE.TorusGeometry(radius * 1.9, 0.1, 10, 72),
                            new THREE.MeshBasicMaterial({
                                color: colorInt,
                                transparent: true,
                                opacity: 0.25
                            })
                        );
                        gimbal2.rotation.x = Math.PI / 3;
                        gimbal2.rotation.z = Math.PI / 4;
                        gimbal2.userData = { rotSpeedX: -0.002, rotSpeedZ: 0.003 };
                        nodeGroup.add(gimbal2);
                        this.orbitalRings.push(gimbal2);
                    }
                }

                // Soft selection aura sphere (invisible until hovered/selected)
                const auraGeo = new THREE.SphereGeometry(radius * 1.38, 24, 24);
                const auraMat = new THREE.MeshBasicMaterial({
                    color: colorInt,
                    transparent: true,
                    opacity: 0.0,
                    depthWrite: false
                });
                const auraMesh = new THREE.Mesh(auraGeo, auraMat);
                nodeGroup.add(auraMesh);

                this.treeGroup.add(nodeGroup);

                // Projected crisp HTML label pill
                const labelEl = this.createLabelElement(nodeData, semanticHex);

                this.nodesMap[nodeData.id] = {
                    group: nodeGroup,
                    mesh: mesh,
                    halo: auraMesh,
                    ring: ringMesh,
                    labelEl: labelEl,
                    data: nodeData,
                    position: pos.clone(),
                    radius: radius,
                    semanticHex: semanticHex
                };
            });

            // Backward compatibility alias
            if (this.nodesMap['root-cpp'] && !this.nodesMap['trunk-core']) {
                this.nodesMap['trunk-core'] = this.nodesMap['root-cpp'];
            }

            // 2. Build Smooth Cubic Bezier Architectural Branches
            rawNodes.forEach((nodeData) => {
                if (nodeData.parent && this.nodesMap[nodeData.parent] && this.nodesMap[nodeData.id]) {
                    const parentNode = this.nodesMap[nodeData.parent];
                    const childNode = this.nodesMap[nodeData.id];
                    this.createCurvedBranch(parentNode, childNode, nodeData);
                }
            });

            // 3. Soft circular luminous signal pulses gliding along Cubic Bezier curves
            this.initParticleStreams();

            this.scene.add(this.treeGroup);

            // Re-apply active category filter if set
            if (this.activeCategory && this.activeCategory !== 'all') {
                this.filterCategory(this.activeCategory);
            }
        }

        createLabelElement(nodeData, semanticHex) {
            if (!this.labelsLayer || typeof document === 'undefined') return null;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `cm-tree-label${nodeData.type === 'root' ? ' is-root' : ''}`;
            btn.setAttribute('data-node-id', nodeData.id);

            const cleanName = cleanLabelText(nodeData.label || nodeData.name);
            const tierBadge = nodeData.type === 'root'
                ? 'CORE'
                : (nodeData.type === 'branch' ? 'PILLAR' : '');

            btn.innerHTML = `
                <span class="cm-tree-label-dot" style="background: ${semanticHex};"></span>
                <span>${cleanName}</span>
                ${tierBadge ? `<span class="cm-tree-label-tier">${tierBadge}</span>` : ''}
            `;

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectNodeById(nodeData.id);
            });
            btn.addEventListener('mouseenter', () => {
                const item = this.nodesMap[nodeData.id];
                if (item) this.setHoveredNode(item);
            });
            btn.addEventListener('mouseleave', () => {
                this.clearHoveredNode();
            });

            this.labelsLayer.appendChild(btn);
            return btn;
        }

        createCurvedBranch(parentNode, childNode, childData) {
            if (!THREE.CubicBezierCurve3 || !THREE.TubeGeometry) return;

            const p0 = parentNode.position.clone();
            const p1 = childNode.position.clone();
            const dy = p1.y - p0.y;

            // Graceful organic architectural S-curve rising cleanly out of parent into child
            const c1 = new THREE.Vector3(p0.x + (p1.x - p0.x) * 0.12, p0.y + dy * 0.62, p0.z + (p1.z - p0.z) * 0.12);
            const c2 = new THREE.Vector3(p1.x - (p1.x - p0.x) * 0.18, p0.y + dy * 0.42, p1.z - (p1.z - p0.z) * 0.18);

            const curve = new THREE.CubicBezierCurve3(p0, c1, c2, p1);
            const tubeRadius = childData.type === 'branch' ? 0.36 : 0.24;
            const tubeGeo = new THREE.TubeGeometry(curve, 36, tubeRadius, 8, false);

            const colorInt = hexToInt(childNode.semanticHex);
            const baseOpacity = isDarkThemeActive() ? 0.46 : 0.36;
            const tubeMat = new THREE.MeshBasicMaterial({
                color: colorInt,
                transparent: true,
                opacity: baseOpacity
            });

            const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
            tubeMesh.userData = {
                isBranch: true,
                parentId: parentNode.data.id,
                childId: childData.id,
                baseOpacity
            };

            this.branchesGroup.add(tubeMesh);
            this.edgesList.push({
                mesh: tubeMesh,
                curve: curve,
                parentId: parentNode.data.id,
                childId: childData.id,
                colorHex: childNode.semanticHex,
                baseOpacity
            });
        }

        initParticleStreams() {
            if (this.is2DFallback || typeof THREE === 'undefined' || !THREE.BufferGeometry || !THREE.Points) return;
            if (this.edgesList.length === 0) return;

            this.particlesData = [];
            const particlesPerEdge = 3;

            this.edgesList.forEach((edge) => {
                const colorInt = hexToInt(edge.colorHex);
                const r = ((colorInt >> 16) & 255) / 255;
                const g = ((colorInt >> 8) & 255) / 255;
                const b = (colorInt & 255) / 255;

                for (let j = 0; j < particlesPerEdge; j++) {
                    this.particlesData.push({
                        curve: edge.curve,
                        t: j / particlesPerEdge,
                        speed: 0.0024 + (j % 3) * 0.0005,
                        r, g, b
                    });
                }
            });

            const count = this.particlesData.length;
            this.particlePositions = new Float32Array(count * 3);
            const particleColors = new Float32Array(count * 3);
            const tmp = new THREE.Vector3();

            for (let i = 0; i < count; i++) {
                const p = this.particlesData[i];
                p.curve.getPoint(p.t, tmp);
                this.particlePositions[i * 3] = tmp.x;
                this.particlePositions[i * 3 + 1] = tmp.y;
                this.particlePositions[i * 3 + 2] = tmp.z;

                particleColors[i * 3] = p.r;
                particleColors[i * 3 + 1] = p.g;
                particleColors[i * 3 + 2] = p.b;
            }

            this.particleGeometry = new THREE.BufferGeometry();
            this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
            this.particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

            const dotTex = this.createSoftDotTexture();
            const particleMaterial = new THREE.PointsMaterial({
                size: 3.4,
                map: dotTex || undefined,
                vertexColors: true,
                transparent: true,
                opacity: isDarkThemeActive() ? 0.9 : 0.78,
                alphaTest: 0.05,
                depthWrite: false
            });

            this.particlePoints = new THREE.Points(this.particleGeometry, particleMaterial);
            this.treeGroup.add(this.particlePoints);
        }

        applyTheme() {
            if (this.is2DFallback) {
                this.enable2DFallback();
                return;
            }
            if (!this.scene || typeof THREE === 'undefined') return;

            const pal = this.getPalette();
            const dark = isDarkThemeActive();

            this.scene.background = new THREE.Color(pal.bg);
            if (this.scene.fog) {
                this.scene.fog.color = new THREE.Color(pal.fog);
            }

            if (this.lights.hemi) {
                this.lights.hemi.color.setHex(pal.hemiSky);
                this.lights.hemi.groundColor.setHex(pal.hemiGround);
                this.lights.hemi.intensity = pal.ambientIntensity;
            }
            if (this.lights.keyLight) this.lights.keyLight.intensity = pal.keyIntensity;
            if (this.lights.rimLight) this.lights.rimLight.intensity = pal.rimIntensity;

            // Rebuild subtle floor grid/rings in new theme colors
            this.buildArchitecturalStage();

            // Update node materials, rings, labels & edges
            const seen = new Set();
            Object.values(this.nodesMap).forEach((item) => {
                if (!item || !item.data || seen.has(item.data.id)) return;
                seen.add(item.data.id);

                const hex = this.getNodeColor(item.data, pal);
                const cInt = hexToInt(hex);
                item.semanticHex = hex;

                if (item.mesh && item.mesh.material) {
                    item.mesh.material.color.setHex(cInt);
                    item.mesh.material.emissive.setHex(cInt);
                    item.mesh.material.emissiveIntensity = dark ? 0.16 : 0.04;
                    item.mesh.material.roughness = pal.roughness;
                    item.mesh.material.metalness = pal.metalness;
                }
                if (item.ring && item.ring.material) {
                    item.ring.material.color.setHex(cInt);
                }
                if (item.halo && item.halo.material) {
                    item.halo.material.color.setHex(cInt);
                }
                if (item.labelEl) {
                    const dot = item.labelEl.querySelector('.cm-tree-label-dot');
                    if (dot) dot.style.background = hex;
                }
            });

            this.edgesList.forEach((edge) => {
                const childNode = this.nodesMap[edge.childId];
                const hex = childNode ? childNode.semanticHex : pal.nodeColors.default;
                const cInt = hexToInt(hex);
                edge.colorHex = hex;
                edge.baseOpacity = dark ? 0.46 : 0.36;
                if (edge.mesh && edge.mesh.material) {
                    edge.mesh.material.color.setHex(cInt);
                    edge.mesh.material.opacity = edge.baseOpacity;
                }
            });

            if (this.particlePoints && this.particlePoints.material) {
                this.particlePoints.material.opacity = dark ? 0.9 : 0.78;
            }
        }

        /**
         * Live Category Highlighting in 3D when user clicks filter pills
         */
        filterCategory(category) {
            this.activeCategory = category || 'all';
            const cat = this.activeCategory;

            // Compute matching node IDs (matched projects + their parent branches + root)
            const matchedIds = new Set();
            const seen = new Set();
            const uniqueNodes = [];
            Object.values(this.nodesMap).forEach((item) => {
                if (item && item.data && !seen.has(item.data.id)) {
                    seen.add(item.data.id);
                    uniqueNodes.push(item);
                }
            });

            if (cat === 'all') {
                uniqueNodes.forEach((n) => matchedIds.add(n.data.id));
            } else {
                uniqueNodes.forEach((n) => {
                    const d = n.data;
                    if (d.type === 'root') {
                        matchedIds.add(d.id);
                    } else if (d.category === cat) {
                        matchedIds.add(d.id);
                        if (d.parent) matchedIds.add(d.parent);
                    } else if (d.type === 'branch') {
                        // Also check if branch itself represents the category
                        if (
                            (cat === 'iot' && (d.id === 'branch-network' || d.id === 'branch-rtos')) ||
                            (cat === 'dsp' && d.id === 'branch-hardware') ||
                            ((cat === 'vision' || cat === 'audio') && d.id === 'branch-edgeai')
                        ) {
                            matchedIds.add(d.id);
                        }
                    }
                });
            }

            uniqueNodes.forEach((item) => {
                const isMatch = matchedIds.has(item.data.id);
                if (item.mesh && item.mesh.material) {
                    item.mesh.material.opacity = isMatch ? 1.0 : 0.16;
                }
                if (item.ring && item.ring.material) {
                    item.ring.material.opacity = isMatch ? (item.data.type === 'root' ? 0.55 : 0.36) : 0.06;
                }
                if (item.labelEl) {
                    item.labelEl.classList.toggle('is-dimmed', !isMatch);
                }
            });

            this.edgesList.forEach((edge) => {
                const isMatch = matchedIds.has(edge.parentId) && matchedIds.has(edge.childId);
                if (edge.mesh && edge.mesh.material) {
                    edge.mesh.material.opacity = isMatch ? (cat === 'all' ? edge.baseOpacity : 0.72) : 0.06;
                }
            });

            // Sync active filter pill buttons in DOM
            if (typeof document !== 'undefined') {
                document.querySelectorAll('.galaxy-filter-pill').forEach((btn) => {
                    const t = btn.getAttribute('data-track');
                    btn.classList.toggle('active', t === cat);
                });
            }
        }

        setupInteraction() {
            this.raycaster = new THREE.Raycaster();
            this.mouse = new THREE.Vector2(-999, -999);
            if (!this.canvas) return;

            this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
            this.canvas.addEventListener('click', (e) => this.onClick(e));
        }

        setupControls() {
            if (typeof THREE.OrbitControls !== 'undefined' && this.renderer && this.camera) {
                this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
                this.controls.enableDamping = true;
                this.controls.dampingFactor = 0.06;
                this.controls.minDistance = 42;
                this.controls.maxDistance = 260;
                this.controls.maxPolarAngle = Math.PI * 0.56; // Prevent dipping beneath architectural floor
                this.controls.target.set(this.defaultLookAt.x, this.defaultLookAt.y, this.defaultLookAt.z);
            }
        }

        getUniqueInteractiveMeshes() {
            const seen = new Set();
            const meshes = [];
            Object.values(this.nodesMap).forEach((item) => {
                if (item && item.mesh && item.data && !seen.has(item.data.id)) {
                    seen.add(item.data.id);
                    meshes.push(item.mesh);
                }
            });
            return meshes;
        }

        onMouseMove(event) {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            if (!this.raycaster || !this.camera) return;
            this.raycaster.setFromCamera(this.mouse, this.camera);

            const intersects = this.raycaster.intersectObjects(this.getUniqueInteractiveMeshes());

            if (intersects.length > 0) {
                const hitMesh = intersects[0].object;
                const nodeItem = this.nodesMap[hitMesh.userData.id];
                if (nodeItem && this.hoveredNode !== nodeItem) {
                    this.clearHoveredNode();
                    this.setHoveredNode(nodeItem);
                    this.canvas.style.cursor = 'pointer';
                    this.showTooltip(event.clientX - rect.left, event.clientY - rect.top, nodeItem.data);
                }
            } else if (this.hoveredNode) {
                this.clearHoveredNode();
                this.canvas.style.cursor = 'grab';
                this.hideTooltip();
            }
        }

        onClick(event) {
            if (this.isCameraAnimating) return;
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            if (!this.raycaster || !this.camera) return;
            this.raycaster.setFromCamera(this.mouse, this.camera);

            const intersects = this.raycaster.intersectObjects(this.getUniqueInteractiveMeshes());

            if (intersects.length > 0) {
                const hitMesh = intersects[0].object;
                const nodeItem = this.nodesMap[hitMesh.userData.id];
                if (nodeItem) {
                    this.handleNodeClick(nodeItem);
                }
            } else {
                this.resetCameraFocus();
            }
        }

        setHoveredNode(nodeItem) {
            this.hoveredNode = nodeItem;
            if (!nodeItem) return;

            if (nodeItem.halo && nodeItem.halo.material) {
                nodeItem.halo.material.opacity = isDarkThemeActive() ? 0.24 : 0.16;
            }
            if (nodeItem.ring && nodeItem.ring.material) {
                nodeItem.ring.material.opacity = 0.85;
            }
            if (nodeItem.labelEl) {
                nodeItem.labelEl.classList.add('is-hovered');
            }

            const id = nodeItem.data.id;
            this.edgesList.forEach((edge) => {
                if (edge.parentId === id || edge.childId === id) {
                    edge.mesh.material.opacity = 0.85;
                }
            });
        }

        clearHoveredNode() {
            if (this.hoveredNode) {
                const isSelected = this.hoveredNode.data.id === this.selectedNodeId;
                if (this.hoveredNode.halo && this.hoveredNode.halo.material) {
                    this.hoveredNode.halo.material.opacity = isSelected ? 0.18 : 0.0;
                }
                if (this.hoveredNode.ring && this.hoveredNode.ring.material) {
                    this.hoveredNode.ring.material.opacity = this.hoveredNode.data.type === 'root' ? 0.55 : 0.34;
                }
                if (this.hoveredNode.labelEl) {
                    this.hoveredNode.labelEl.classList.remove('is-hovered');
                }
            }
            this.hoveredNode = null;
            if (this.activeCategory && this.activeCategory !== 'all') {
                this.filterCategory(this.activeCategory);
            } else {
                this.edgesList.forEach((edge) => {
                    if (edge.mesh && edge.mesh.material) {
                        edge.mesh.material.opacity = edge.baseOpacity;
                    }
                });
            }
        }

        handleNodeClick(nodeItem) {
            if (!nodeItem) return;
            const data = nodeItem.data;

            // Clear previous selected pill
            if (this.selectedNodeId && this.nodesMap[this.selectedNodeId]) {
                const prev = this.nodesMap[this.selectedNodeId];
                if (prev.labelEl) prev.labelEl.classList.remove('is-selected');
                if (prev.halo && prev.halo.material) prev.halo.material.opacity = 0.0;
            }

            this.selectedNodeId = data.id;
            if (nodeItem.labelEl) nodeItem.labelEl.classList.add('is-selected');
            if (nodeItem.halo && nodeItem.halo.material) nodeItem.halo.material.opacity = 0.2;

            // Compute current world position (accounting for treeGroup rotation)
            const worldPos = new THREE.Vector3();
            nodeItem.group.getWorldPosition(worldPos);
            this.flyToNode(worldPos);
            this.showInspector(data);

            const controller = root.PortfolioController || (typeof window !== 'undefined' ? window.PortfolioController : null);
            if (data && data.projectId && controller) {
                controller.selectProject(data.projectId);
            }
        }

        selectNodeById(nodeId) {
            const nodeItem = this.nodesMap[nodeId];
            if (nodeItem) {
                this.handleNodeClick(nodeItem);
            }
        }

        showInspector(data) {
            if (typeof document === 'undefined') return;
            const inspectorEl = document.getElementById('galaxy-node-inspector');
            if (!inspectorEl) return;

            const svgIcon = (name, size = 14) =>
                (typeof window !== 'undefined' && typeof window.cmIcon === 'function')
                    ? window.cmIcon(name, size)
                    : '';

            const portData = root.PortfolioData || (typeof window !== 'undefined' ? window.PortfolioData : null) || {};
            const allProjects = portData.projects || [];
            const project = data.projectId ? allProjects.find((p) => p.id === data.projectId) : null;

            let badgeClass = 'cm-badge cm-badge--mono';
            let badgeText = 'GỐC RỄ NỀN TẢNG // ROOT CORE';
            if (data.type === 'branch') {
                badgeClass = 'cm-badge cm-badge--mono cm-badge--accent';
                badgeText = 'NHÁNH KỸ NĂNG // PILLAR';
            } else if (data.type === 'project') {
                badgeClass = 'cm-badge cm-badge--mono cm-badge--success';
                badgeText = 'ĐỒ ÁN THỰC CHIẾN // CAPSTONE';
            }

            let breadcrumbHtml = '<span>C/C++ Core</span>';
            if (data.type === 'branch') {
                breadcrumbHtml += ` <span>/</span> <span style="color: var(--accent);">${cleanLabelText(data.label || data.name)}</span>`;
            } else if (data.type === 'project') {
                const parentBranch = this.nodesMap[data.parent]?.data;
                const branchName = parentBranch ? cleanLabelText(parentBranch.label || parentBranch.name) : 'Nhánh Chuyên Sâu';
                breadcrumbHtml += ` <span>/</span> <span>${branchName}</span> <span>/</span> <span style="color: var(--success);">${cleanLabelText(data.label || data.name)}</span>`;
            }

            const title = cleanLabelText(data.name || data.label);
            const summary = project
                ? (project.summary || (project.architecture && project.architecture.solution))
                : (data.summary || 'Nền tảng kiến trúc nhúng, tối ưu bộ nhớ SRAM/Flash/PSRAM và thời gian thực determinism.');

            const defaultSkills = (data.type === 'root')
                ? ['C/C++ Bare-Metal', 'ESP-IDF', 'FreeRTOS', 'DMA Direct Access', 'Xtensa PIE SIMD', 'Memory Hygiene']
                : (data.type === 'branch' ? ['Embedded AI', 'Signal Processing', 'Firmware Architecture', 'Edge Optimization'] : []);
            const skills = project ? (project.tags || []) : (data.skills && data.skills.length ? data.skills : defaultSkills);
            const tagsHtml = skills.map((s) => `<span class="cm-tag">${s}</span>`).join('');

            let childNodesHtml = '';
            const seenChild = new Set();
            let childNodes = Object.values(this.nodesMap)
                .filter((n) => n.data && n.data.parent === data.id && !seenChild.has(n.data.id) && seenChild.add(n.data.id))
                .map((n) => ({ data: n.data, hex: n.semanticHex }));

            if (childNodes.length === 0 && portData.skillTreeNodes) {
                childNodes = portData.skillTreeNodes
                    .filter((n) => n.parent === data.id)
                    .map((d) => ({ data: d, hex: this.getNodeColor(d) }));
            }

            if (childNodes.length > 0) {
                childNodesHtml = `
                    <div class="inspector-section-label">LIÊN KẾT TRỰC THUỘC (${childNodes.length})</div>
                    <div class="inspector-children-list">
                        ${childNodes.map(({ data: c, hex }) => `
                            <button type="button" class="inspector-child-item" onclick="cyberTree3D.selectNodeById('${c.id}')">
                                <span class="inspector-child-dot" style="background: ${hex};"></span>
                                <span class="inspector-child-info">
                                    <span class="inspector-child-name" style="display: block;">${cleanLabelText(c.label || c.name)}</span>
                                    <span class="inspector-child-type">${c.type === 'project' ? 'Đồ Án Thực Chiến' : 'Nhánh Kỹ Năng'}</span>
                                </span>
                                ${svgIcon('arrowRight', 14)}
                            </button>
                        `).join('')}
                    </div>
                `;
            }

            let metricsHtml = '';
            let actionsHtml = '';

            if (project) {
                metricsHtml = `
                    <div class="inspector-section-label">THÔNG SỐ VẬN HÀNH (BENCHMARKS)</div>
                    <div class="inspector-benchmarks-grid">
                        <div class="cm-stat">
                            <span class="cm-stat-label">TRẠNG THÁI</span>
                            <span class="cm-stat-value" style="font-size: var(--text-xs); color: var(--success);">${project.status || 'Completed'}</span>
                        </div>
                        <div class="cm-stat">
                            <span class="cm-stat-label">CHUYÊN NGÀNH</span>
                            <span class="cm-stat-value" style="font-size: var(--text-xs);">${project.category?.toUpperCase() || 'EDGE AI'}</span>
                        </div>
                        ${project.benchmarks?.latency ? `
                            <div class="cm-stat">
                                <span class="cm-stat-label">LATENCY</span>
                                <span class="cm-stat-value" style="font-size: var(--text-xs); color: var(--accent);">${project.benchmarks.latency}</span>
                            </div>
                        ` : ''}
                        ${project.benchmarks?.sramFootprint ? `
                            <div class="cm-stat">
                                <span class="cm-stat-label">SRAM</span>
                                <span class="cm-stat-value" style="font-size: var(--text-xs);">${project.benchmarks.sramFootprint}</span>
                            </div>
                        ` : ''}
                    </div>
                `;

                actionsHtml = `
                    <div class="inspector-actions">
                        <button type="button" class="cm-btn cm-btn--primary cm-btn--block" onclick="PortfolioHUD ? PortfolioHUD.open('${project.id}') : (PortfolioController && PortfolioController.selectProject('${project.id}'))">
                            ${svgIcon('terminal', 14)}
                            <span>Mở Deep-Dive HUD &amp; UART Console</span>
                        </button>
                        <button type="button" class="cm-btn cm-btn--block" onclick="PortfolioController && PortfolioController.switchView('grid')">
                            ${svgIcon('grid', 14)}
                            <span>Xem trong Lưới Đồ Án (Grid View)</span>
                        </button>
                    </div>
                `;
            } else if (data.type === 'branch') {
                actionsHtml = `
                    <div class="inspector-actions">
                        <button type="button" class="cm-btn cm-btn--primary cm-btn--block" onclick="PortfolioController ? (PortfolioController.switchView('grid'), PortfolioController.filterCategory('${data.category || 'all'}')) : null">
                            ${svgIcon('grid', 14)}
                            <span>Lọc Đồ Án Nhánh Này trên Grid View</span>
                        </button>
                        ${data.parent ? `
                            <button type="button" class="cm-btn cm-btn--block" onclick="cyberTree3D.selectNodeById('${data.parent}')">
                                ${svgIcon('rotate', 14)}
                                <span>Về Gốc Rễ Nền Tảng (C/C++ Core)</span>
                            </button>
                        ` : ''}
                    </div>
                `;
            } else {
                actionsHtml = `
                    <div class="inspector-actions">
                        <button type="button" class="cm-btn cm-btn--block" onclick="PortfolioController ? (PortfolioController.switchView('grid'), PortfolioController.filterCategory('all')) : null">
                            ${svgIcon('grid', 14)}
                            <span>Xem Toàn Bộ Đồ Án trên Lưới (Grid View)</span>
                        </button>
                    </div>
                `;
            }

            inspectorEl.innerHTML = `
                <div class="inspector-header">
                    <span class="${badgeClass}">${badgeText}</span>
                    <button type="button" class="cm-btn cm-btn--ghost cm-btn--icon cm-btn--sm" onclick="cyberTree3D.hideInspector()" title="Đóng bảng thanh tra" aria-label="Đóng bảng thanh tra">
                        ${svgIcon('close', 15)}
                    </button>
                </div>
                <div class="inspector-breadcrumb">${breadcrumbHtml}</div>
                <h3 class="inspector-title">${title}</h3>
                <div class="inspector-summary">${summary}</div>
                ${tagsHtml ? `
                    <div class="inspector-section-label">KỸ NĂNG &amp; CÔNG NGHỆ CỐT LÕI</div>
                    <div class="inspector-tags">${tagsHtml}</div>
                ` : ''}
                ${metricsHtml}
                ${childNodesHtml}
                ${actionsHtml}
            `;

            if (inspectorEl.style) {
                inspectorEl.style.display = 'flex';
            }
        }

        hideInspector() {
            if (typeof document === 'undefined') return;
            const inspectorEl = document.getElementById('galaxy-node-inspector');
            if (inspectorEl && inspectorEl.style) {
                inspectorEl.style.display = 'none';
            }
            if (this.selectedNodeId && this.nodesMap[this.selectedNodeId]) {
                const prev = this.nodesMap[this.selectedNodeId];
                if (prev.labelEl) prev.labelEl.classList.remove('is-selected');
                if (prev.halo && prev.halo.material) prev.halo.material.opacity = 0.0;
            }
            this.selectedNodeId = null;
        }

        flyToNode(targetPos) {
            if (typeof THREE === 'undefined') return;
            this.targetLookAt = targetPos.clone();
            const dir = targetPos.clone().normalize();
            if (dir.lengthSq() < 0.01) dir.set(0, 0.2, 1);
            this.targetCamPos = new THREE.Vector3(
                targetPos.x + dir.x * 46,
                targetPos.y + 14,
                targetPos.z + Math.max(44, dir.z * 46)
            );
            this.isCameraAnimating = true;
        }

        resetCameraFocus() {
            if (typeof THREE !== 'undefined') {
                const framing = this.computeResponsiveCamera();
                this.defaultCamPos = framing.cam;
                this.defaultLookAt = framing.lookAt;
                this.targetLookAt = new THREE.Vector3(this.defaultLookAt.x, this.defaultLookAt.y, this.defaultLookAt.z);
                this.targetCamPos = new THREE.Vector3(this.defaultCamPos.x, this.defaultCamPos.y, this.defaultCamPos.z);
                this.isCameraAnimating = true;
            }
            this.hideInspector();
        }

        syncOrbitButtonUI() {
            if (typeof document === 'undefined') return;
            const btn = document.getElementById('btn-toggle-orbit');
            if (btn && btn.classList) {
                btn.classList.toggle('active', this.autoOrbit);
                const svgIcon = (typeof window !== 'undefined' && typeof window.cmIcon === 'function')
                    ? window.cmIcon(this.autoOrbit ? 'compass' : 'pause', 14)
                    : '';
                btn.innerHTML = `${svgIcon}<span>${this.autoOrbit ? 'Auto-Orbit: ON' : 'Auto-Orbit: OFF'}</span>`;
            }
        }

        toggleAutoOrbit() {
            this.autoOrbit = !this.autoOrbit;
            this.syncOrbitButtonUI();
            return this.autoOrbit;
        }

        showTooltip(x, y, data) {
            const tt = document.getElementById('galaxy-node-tooltip');
            if (!tt || !tt.style) return;
            const badgeText = data.type === 'project'
                ? 'Đồ Án Sản Xuất'
                : (data.type === 'branch' ? 'Nhánh Kỹ Năng' : 'Gốc Rễ Nền Tảng');

            tt.innerHTML = `
                <div style="font-weight: 600; color: var(--text-primary); font-size: 12px;">${cleanLabelText(data.label || data.name)}</div>
                <div style="font-size: 11px; color: var(--text-secondary); display: flex; align-items: center; gap: 5px;">
                    <span>${badgeText}</span>
                    <span style="color: var(--text-muted);">•</span>
                    <span style="color: var(--accent);">Nhấp để xem chi tiết</span>
                </div>
            `;

            const containerW = this.container?.clientWidth || 800;
            const containerH = this.container?.clientHeight || 600;
            const clampedX = Math.max(12, Math.min(x + 14, containerW - 230));
            const clampedY = Math.max(12, Math.min(y - 54, containerH - 64));
            tt.style.left = `${clampedX}px`;
            tt.style.top = `${clampedY}px`;
            tt.style.display = 'flex';
        }

        hideTooltip() {
            const tt = document.getElementById('galaxy-node-tooltip');
            if (tt && tt.style) tt.style.display = 'none';
        }

        onWindowResize() {
            if (this.is2DFallback) {
                this.enable2DFallback();
                return;
            }
            if (!this.container || !this.camera || !this.renderer) return;
            const width = this.container.clientWidth || 1000;
            const height = this.container.clientHeight || 600;
            if (width <= 0 || height <= 0) return;

            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);

            const framing = this.computeResponsiveCamera();
            this.defaultCamPos = framing.cam;
            this.defaultLookAt = framing.lookAt;
            if (!this.selectedNodeId && !this.isCameraAnimating) {
                this.camera.position.set(framing.cam.x, framing.cam.y, framing.cam.z);
                if (this.controls) {
                    this.controls.target.set(framing.lookAt.x, framing.lookAt.y, framing.lookAt.z);
                }
            }
        }

        updateProjectedLabels() {
            if (!this.container || !this.camera || !this._tempVec) return;
            const width = this.container.clientWidth;
            const height = this.container.clientHeight;
            if (width <= 0 || height <= 0) return;

            const seen = new Set();
            Object.values(this.nodesMap).forEach((item) => {
                if (!item || !item.labelEl || !item.group || seen.has(item.data.id)) return;
                seen.add(item.data.id);

                item.group.getWorldPosition(this._tempVec);
                this._tempVec.y -= (item.radius || 4) + 3.2;
                this._tempVec.project(this.camera);

                const inFront = this._tempVec.z < 1.0 && this._tempVec.z > -1.0;
                const x = (this._tempVec.x * 0.5 + 0.5) * width;
                const y = (-this._tempVec.y * 0.5 + 0.5) * height;
                const inBounds = x > -40 && x < width + 40 && y > -20 && y < height + 20;

                if (inFront && inBounds) {
                    item.labelEl.style.display = 'inline-flex';
                    item.labelEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, 0)`;
                    // Subtle depth-based layering & gentle fade for rear nodes
                    const depthNorm = Math.max(0, Math.min(1, (this._tempVec.z - 0.88) / 0.12));
                    const baseAlpha = 1.0 - depthNorm * 0.3;
                    if (!item.labelEl.classList.contains('is-dimmed')) {
                        item.labelEl.style.opacity = baseAlpha.toFixed(2);
                    }
                    item.labelEl.style.zIndex = String(Math.round((1 - this._tempVec.z) * 100));
                } else {
                    item.labelEl.style.display = 'none';
                }
            });
        }

        animate() {
            if (typeof requestAnimationFrame === 'undefined') return;
            this._rafId = requestAnimationFrame(() => this.animate());

            const time = (typeof performance !== 'undefined' && performance.now)
                ? performance.now() * 0.001
                : Date.now() * 0.001;

            // 1. Subtle precision ring rotation
            if (!this.prefersReducedMotion && this.orbitalRings.length > 0) {
                for (let i = 0; i < this.orbitalRings.length; i++) {
                    const ring = this.orbitalRings[i];
                    ring.rotation.x += ring.userData.rotSpeedX || 0.003;
                    ring.rotation.z += ring.userData.rotSpeedZ || 0.004;
                }
            }

            // 2. Gentle harmonic breathing on nodes
            if (!this.prefersReducedMotion) {
                const seen = new Set();
                let idx = 0;
                Object.values(this.nodesMap).forEach((item) => {
                    if (!item || !item.mesh || seen.has(item.data.id)) return;
                    seen.add(item.data.id);
                    const isActive = item === this.hoveredNode || item.data.id === this.selectedNodeId;
                    const targetScale = isActive ? 1.14 : (1.0 + Math.sin(time * 1.4 + idx * 0.7) * 0.025);
                    item.mesh.scale.setScalar(targetScale);
                    idx++;
                });
            }

            // 3. Slow concentric blueprint pulse rings on floor
            if (!this.prefersReducedMotion && this.stageRefs.pulseRings.length > 0) {
                for (let i = 0; i < this.stageRefs.pulseRings.length; i++) {
                    const pr = this.stageRefs.pulseRings[i];
                    pr.userData.progress = (pr.userData.progress + pr.userData.speed) % 1.0;
                    const s = 12 + pr.userData.progress * 54;
                    pr.scale.set(s, s, 1);
                    if (pr.material) {
                        pr.material.opacity = (1.0 - pr.userData.progress) * (isDarkThemeActive() ? 0.28 : 0.2);
                    }
                }
            }

            // 4. Smooth signal pulses gliding along Cubic Bezier branches
            if (!this.prefersReducedMotion && this.particleGeometry && this.particlesData.length > 0) {
                const tmp = new THREE.Vector3();
                for (let i = 0; i < this.particlesData.length; i++) {
                    const p = this.particlesData[i];
                    p.t = (p.t + p.speed) % 1.0;
                    p.curve.getPoint(p.t, tmp);
                    this.particlePositions[i * 3] = tmp.x;
                    this.particlePositions[i * 3 + 1] = tmp.y;
                    this.particlePositions[i * 3 + 2] = tmp.z;
                }
                this.particleGeometry.attributes.position.needsUpdate = true;
            }

            // 5. Smooth camera fly-to or calm auto-orbit
            if (this.isCameraAnimating && this.targetCamPos && this.targetLookAt) {
                this.camera.position.lerp(this.targetCamPos, 0.075);
                if (this.controls) {
                    this.controls.target.lerp(this.targetLookAt, 0.075);
                } else {
                    this.camera.lookAt(this.targetLookAt);
                }
                if (this.camera.position.distanceTo(this.targetCamPos) < 0.8) {
                    this.isCameraAnimating = false;
                }
            } else if (this.autoOrbit && !this.hoveredNode && !this.selectedNodeId && this.treeGroup) {
                this.treeGroup.rotation.y += this.autoOrbitSpeed;
            }

            if (this.controls && this.controls.update) {
                this.controls.update();
            }

            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
                this.updateProjectedLabels();
            }
        }

        /**
         * Calm Minimal Architectural 2D Vector Fallback (Zero WebGL required)
         */
        enable2DFallback() {
            this.is2DFallback = true;
            if (typeof document === 'undefined') return;

            const fallbackContainer = document.getElementById('galaxy-2d-fallback');
            const fallbackCanvas = document.getElementById('galaxy-2d-canvas');
            if (fallbackContainer) fallbackContainer.style.display = 'block';
            if (!fallbackCanvas) return;

            const ctx = fallbackCanvas.getContext('2d');
            if (!ctx) return;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cssW = fallbackContainer?.clientWidth || 860;
            const cssH = 440;
            fallbackCanvas.width = cssW * dpr;
            fallbackCanvas.height = cssH * dpr;
            fallbackCanvas.style.width = `${cssW}px`;
            fallbackCanvas.style.height = `${cssH}px`;
            ctx.scale(dpr, dpr);

            const dark = isDarkThemeActive();
            const pal = this.getPalette();

            ctx.fillStyle = dark ? '#0d0e12' : '#f6f7fa';
            ctx.fillRect(0, 0, cssW, cssH);

            const data = root.PortfolioData || (typeof window !== 'undefined' ? window.PortfolioData : null) || {};
            const nodes = data.skillTreeNodes || [];
            const roots = nodes.filter((n) => n.type === 'root');
            const branches = nodes.filter((n) => n.type === 'branch');
            const projects = nodes.filter((n) => n.type === 'project');

            const coords = {};
            roots.forEach((r) => { coords[r.id] = { x: cssW * 0.5, y: cssH * 0.82 }; });
            branches.forEach((b, i) => {
                coords[b.id] = { x: cssW * ((i + 1) / (branches.length + 1)), y: cssH * 0.5 };
            });
            projects.forEach((p, i) => {
                coords[p.id] = { x: cssW * ((i + 1) / (projects.length + 1)), y: cssH * 0.2 };
            });

            // Smooth Bezier edges
            nodes.forEach((n) => {
                if (n.parent && coords[n.parent] && coords[n.id]) {
                    const p = coords[n.parent];
                    const c = coords[n.id];
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.bezierCurveTo(p.x, (p.y + c.y) / 2, c.x, (p.y + c.y) / 2, c.x, c.y);
                    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.26)';
                    ctx.lineWidth = 1.6;
                    ctx.stroke();
                }
            });

            // Crisp nodes & Inter labels
            nodes.forEach((n) => {
                const pt = coords[n.id];
                if (!pt) return;
                const hex = this.getNodeColor(n, pal);
                const r = n.type === 'root' ? 11 : (n.type === 'branch' ? 8 : 7);

                ctx.beginPath();
                ctx.arc(pt.x, pt.y, r + 4, 0, Math.PI * 2);
                ctx.strokeStyle = hex;
                ctx.globalAlpha = 0.28;
                ctx.lineWidth = 1.2;
                ctx.stroke();
                ctx.globalAlpha = 1;

                ctx.beginPath();
                ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
                ctx.fillStyle = hex;
                ctx.fill();

                ctx.fillStyle = dark ? '#f4f4f5' : '#18181b';
                ctx.font = '500 11px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(cleanLabelText(n.label || n.name), pt.x, pt.y + r + 18);
            });
        }
    }

    const cyberTree3D = new CyberTree3DClass();

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CyberTree3DClass;
    }
    if (typeof window !== 'undefined') {
        window.CyberTree3D = CyberTree3DClass;
        window.cyberTree3D = cyberTree3D;
        window.skillGalaxy3D = cyberTree3D; // ADR-0004 backward compatibility alias
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
