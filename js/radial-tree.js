(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ICONS = {
    cpu: (c) => `<rect x="-8" y="-8" width="16" height="16" rx="2.5" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="0" cy="0" r="2.5" fill="${c}"/>`,
    code: (c) => `<path d="M-7 -4 L-2 0 L-7 4 M0 4 L7 4" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    server: (c) => `<rect x="-8" y="-7" width="16" height="6" rx="1.5" fill="none" stroke="${c}" stroke-width="1.8"/><rect x="-8" y="1" width="16" height="6" rx="1.5" fill="none" stroke="${c}" stroke-width="1.8"/>`,
    shield: (c) => `<path d="M0 -9 L7 -6 V0 C7 5 0 9 0 9 C0 9 -7 5 -7 0 V-6 Z" fill="none" stroke="${c}" stroke-width="1.8"/>`,
    database: (c) => `<ellipse cx="0" cy="-6" rx="8" ry="3" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M-8 -6 V0 C-8 2 8 2 8 0 V-6 M-8 0 V6 C-8 8 8 8 8 6 V0" fill="none" stroke="${c}" stroke-width="1.8"/>`,
    heart: (c) => `<path d="M0 -8 V8 M-8 0 H8" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
    activity: (c) => `<path d="M-9 0 H-4 L-1 -7 L2 7 L5 0 H9" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    chart: (c) => `<path d="M-6 6 V0 M0 6 V-5 M6 6 V-2" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`,
    dna: (c) => `<circle cx="0" cy="0" r="2.8" fill="${c}"/><circle cx="-6" cy="-6" r="2" fill="${c}"/><circle cx="6" cy="6" r="2" fill="${c}"/><line x1="-5" y1="-5" x2="5" y2="5" stroke="${c}" stroke-width="1.6"/>`,
    radio: (c) => `<circle cx="0" cy="0" r="2.8" fill="${c}"/><path d="M-7 -6 A10 10 0 0 1 7 -6 M-9 6 A13 13 0 0 0 9 6" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
    network: (c) => `<circle cx="0" cy="-6" r="2.4" fill="${c}"/><circle cx="-6" cy="5" r="2.4" fill="${c}"/><circle cx="6" cy="5" r="2.4" fill="${c}"/><line x1="0" y1="-6" x2="-6" y2="5" stroke="${c}" stroke-width="1.6"/><line x1="0" y1="-6" x2="6" y2="5" stroke="${c}" stroke-width="1.6"/>`,
    layers: (c) => `<polygon points="0,-8 8,-3 0,2 -8,-3" fill="none" stroke="${c}" stroke-width="1.7"/><polyline points="-8,2 0,7 8,2" fill="none" stroke="${c}" stroke-width="1.7"/>`,
    gear: (c) => `<circle cx="0" cy="0" r="4" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M0 -8 V-6 M0 6 V8 M-8 0 H-6 M6 0 H8 M-5.5 -5.5 L-4 -4 M4 4 L5.5 5.5 M5.5 -5.5 L4 -4 M-4 4 L-5.5 5.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
    star: (c) => `<polygon points="0,-8 2.4,-2.6 8,-2 3.8,1.8 5,7.4 0,4.5 -5,7.4 -3.8,1.8 -8,-2 -2.4,-2.6" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`
  };

  window.WALDVELD_ICONS = Object.keys(ICONS);

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function countLeaves(node) {
    if (!node.children || node.children.length === 0) return 1;
    return node.children.reduce((acc, ch) => acc + countLeaves(ch), 0);
  }

  function maxDepth(nodes, d = 1) {
    let m = d;
    for (const n of nodes) {
      if (n.children && n.children.length) m = Math.max(m, maxDepth(n.children, d + 1));
    }
    return m;
  }

  function wrapLines(text, maxLen = 20) {
    if (!text) return [''];
    if (text.length <= maxLen) return [text];
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length <= maxLen) {
        cur = (cur + ' ' + w).trim();
      } else {
        if (cur) lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 3);
  }

  function boxesOverlap(a, b) {
    return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
  }

  function boxHitsCircle(box, c) {
    const closestX = Math.max(box.x1, Math.min(c.x, box.x2));
    const closestY = Math.max(box.y1, Math.min(c.y, box.y2));
    return Math.hypot(c.x - closestX, c.y - closestY) < c.r;
  }

  window.renderWaldveldTree = function (containerEl, treeData, options = {}) {
    if (!containerEl || !Array.isArray(treeData) || treeData.length === 0) return;

    const onSelectNode = options.onSelectNode || null;
    const selectedId = options.selectedId || null;
    const tabsEl = options.tabsEl || null;
    const countEl = options.countEl || null;
    const resetBtn = options.resetBtn || null;

    const depthCount = maxDepth(treeData, 1);
    const R_RING = 88;
    const getRadius = (depth) => {
      if (depth === 1) return 215;
      if (depth === 2) return 355;
      return 355 + (depth - 2) * 130;
    };
    const maxRadius = getRadius(depthCount) + 135;
    const vbW = Math.max(1140, maxRadius * 2 + 120);
    const vbH = Math.max(840, maxRadius * 2 + 60);

    containerEl.innerHTML = '';
    const svg = el('svg', {
      class: 'wd-svg',
      viewBox: `${(-vbW / 2).toFixed(0)} ${(-vbH / 2).toFixed(0)} ${vbW.toFixed(0)} ${vbH.toFixed(0)}`,
      role: 'img',
      'aria-label': 'Mapa vetorial interativo de habilidades'
    }, containerEl);

    const defs = el('defs', null, svg);
    const camera = el('g', { id: 'wd-camera' }, svg);
    const wedgesLayer = el('g', null, camera);
    const guidesLayer = el('g', null, camera);
    const linesLayer = el('g', null, camera);
    const ringLayer = el('g', null, camera);
    const nodesLayer = el('g', null, camera);
    const labelsLayer = el('g', null, camera);

    for (let d = 1; d <= depthCount; d++) {
      el('circle', {
        cx: 0, cy: 0, r: getRadius(d),
        fill: 'none', stroke: '#F3F4F6', 'stroke-width': 1.2, 'stroke-dasharray': '4 5'
      }, guidesLayer);
    }

    const GAP = treeData.length > 1 ? 0.08 : 0;
    const totalAvail = Math.PI * 2 - treeData.length * GAP;
    const weights = treeData.map(s => Math.max(2.2, countLeaves(s)));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const spans = weights.map(w => (w / totalWeight) * totalAvail);

    let cursorAngle = -Math.PI / 2 - spans[0] / 2;
    let totalNodes = 0;

    const wedgesMap = new Map();
    const tabsMap = new Map();
    const placedCircles = [{ x: 0, y: 0, r: R_RING + 14 }];
    const pendingLabels = [];

    el('circle', { cx: 0, cy: 0, r: 74, fill: '#FFFFFF', stroke: '#E5E7EB', 'stroke-width': 1.5 }, ringLayer);
    const centerKicker = el('text', {
      x: 0, y: -18, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700,
      'letter-spacing': 1.2, fill: '#6B7280'
    }, ringLayer);
    centerKicker.textContent = 'ÁREA · 1º NÍVEL';

    const centerTitle = el('text', {
      x: 0, y: 6, 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, fill: '#111827'
    }, ringLayer);
    centerTitle.textContent = treeData[0].shortTitle || treeData[0].title;

    const centerSub = el('text', {
      x: 0, y: 26, 'text-anchor': 'middle', 'font-size': 11.5, fill: '#6B7280'
    }, ringLayer);
    centerSub.textContent = treeData[0].title;

    function activateSector(sectorId, kicker, title, sub) {
      wedgesMap.forEach((w, id) => w.classList.toggle('is-active', id === sectorId));
      tabsMap.forEach((t, id) => t.classList.toggle('is-active', id === sectorId));
      if (kicker) centerKicker.textContent = kicker;
      if (title) centerTitle.textContent = title;
      if (sub) centerSub.textContent = sub;
    }

    if (tabsEl) tabsEl.innerHTML = '';

    treeData.forEach((sector, sIdx) => {
      const span = spans[sIdx];
      const startA = cursorAngle;
      const endA = cursorAngle + span;
      const midA = (startA + endA) / 2;
      cursorAngle = endA + GAP;

      const color = sector.color || '#2563EB';
      const gradId = 'wd-grad-' + sector.id + '-' + sIdx;
      const grad = el('radialGradient', {
        id: gradId, cx: 0, cy: 0, r: maxRadius, gradientUnits: 'userSpaceOnUse'
      }, defs);
      el('stop', { offset: '20%', 'stop-color': color, 'stop-opacity': '0.10' }, grad);
      el('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': '0' }, grad);

      const wStart = startA - GAP / 2;
      const wEnd = endA + GAP / 2;
      const wx1 = Math.cos(wStart) * maxRadius;
      const wy1 = Math.sin(wStart) * maxRadius;
      const wx2 = Math.cos(wEnd) * maxRadius;
      const wy2 = Math.sin(wEnd) * maxRadius;
      const largeArc = (wEnd - wStart) > Math.PI ? 1 : 0;

      const wedge = el('path', {
        class: 'wd-wedge' + (sIdx === 0 ? ' is-active' : ''),
        d: `M 0 0 L ${wx1.toFixed(1)} ${wy1.toFixed(1)} A ${maxRadius} ${maxRadius} 0 ${largeArc} 1 ${wx2.toFixed(1)} ${wy2.toFixed(1)} Z`,
        fill: `url(#${gradId})`
      }, wedgesLayer);
      wedgesMap.set(sector.id, wedge);

      const ax1 = Math.cos(startA) * R_RING;
      const ay1 = Math.sin(startA) * R_RING;
      const ax2 = Math.cos(endA) * R_RING;
      const ay2 = Math.sin(endA) * R_RING;
      const arcLarge = span > Math.PI ? 1 : 0;

      const arc = el('path', {
        class: 'wd-arc',
        d: `M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${R_RING} ${R_RING} 0 ${arcLarge} 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)}`,
        fill: 'none', stroke: color, 'stroke-width': 15
      }, ringLayer);

      arc.addEventListener('mouseenter', () => activateSector(sector.id, 'ÁREA · 1º NÍVEL', sector.shortTitle || sector.title, sector.title));
      arc.addEventListener('click', () => activateSector(sector.id, 'ÁREA · 1º NÍVEL', sector.shortTitle || sector.title, sector.title));

      if (tabsEl) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wd-tab' + (sIdx === 0 ? ' is-active' : '');
        btn.innerHTML = `<span class="wd-legend-dot" style="background:${color};"></span>${sector.shortTitle || sector.title}`;
        btn.addEventListener('click', () => activateSector(sector.id, 'ÁREA · 1º NÍVEL', sector.shortTitle || sector.title, sector.title));
        tabsEl.appendChild(btn);
        tabsMap.set(sector.id, btn);
      }

      function renderNode(node, depth, aStart, aEnd, parentPos) {
        totalNodes++;
        const angle = (aStart + aEnd) / 2;
        const radius = getRadius(depth);
        const nx = Math.cos(angle) * radius;
        const ny = Math.sin(angle) * radius;
        const nodeColor = node.color || color;
        const isRoot = depth === 1;
        const hasChildren = node.children && node.children.length > 0;
        const circleR = isRoot ? 22 : (depth === 2 ? 18 : 15);

        placedCircles.push({ x: nx, y: ny, r: circleR + 6 });

        el('line', {
          x1: parentPos.x.toFixed(1), y1: parentPos.y.toFixed(1),
          x2: nx.toFixed(1), y2: ny.toFixed(1),
          stroke: nodeColor, 'stroke-width': isRoot ? 2.3 : 1.8,
          'stroke-opacity': isRoot ? 0.95 : 0.8
        }, linesLayer);

        // Grupo estatico posicionado em (nx, ny) - sem CSS transform para evitar qualquer salto
        const g = el('g', {
          class: 'wd-node' + (node.id === selectedId ? ' is-selected' : ''),
          transform: `translate(${nx.toFixed(1)}, ${ny.toFixed(1)})`,
          tabindex: 0,
          role: 'link',
          'aria-label': node.title
        }, nodesLayer);

        el('circle', {
          class: 'wd-node-halo',
          cx: 0, cy: 0, r: circleR + 6,
          fill: 'none', stroke: nodeColor, 'stroke-width': 2
        }, g);

        el('circle', {
          cx: 0, cy: 0, r: circleR,
          fill: isRoot ? nodeColor : '#FFFFFF',
          stroke: isRoot ? '#FFFFFF' : nodeColor,
          'stroke-width': isRoot ? 2.8 : 2.3
        }, g);

        const iconFn = ICONS[node.icon] || ICONS.layers;
        const iconHolder = el('g', null, g);
        iconHolder.innerHTML = iconFn(isRoot ? '#FFFFFF' : nodeColor);

        // Posicao inicial inteligente do rotulo (evitando o leque de filhos)
        const ux = Math.cos(angle);
        const uy = Math.sin(angle);
        const lines = wrapLines(node.title, isRoot ? 20 : 22);
        let lx = nx, ly = ny, anchor = 'middle';

        if (isRoot && hasChildren) {
          // Para areas com sub-ramos saindo para fora, posiciona o rotulo fora da trajetoria do leque
          if (Math.abs(ux) < 0.45) {
            anchor = 'middle';
            if (uy < 0) {
              // Topo: coloca abaixo da bolinha (entre bolinha e anel central)
              ly = ny + circleR + 18;
            } else {
              // Base: coloca acima da bolinha (entre bolinha e anel central)
              ly = ny - circleR - 12 - (lines.length - 1) * 15;
            }
          } else {
            // Laterais: coloca acima da bolinha para nao cruzar as linhas horizontais dos filhos
            anchor = 'middle';
            lx = nx;
            ly = ny - circleR - 12 - (lines.length - 1) * 15;
          }
        } else {
          // Nos folha ou externos: posiciona radialmente para fora
          if (Math.abs(ux) < 0.30) {
            anchor = 'middle';
            if (uy < 0) {
              ly = ny - circleR - 11 - (lines.length - 1) * 15;
            } else {
              ly = ny + circleR + 18;
            }
          } else if (ux >= 0) {
            anchor = 'start';
            lx = nx + circleR + 11;
            ly = ny + 4 - ((lines.length - 1) * 7.5);
          } else {
            anchor = 'end';
            lx = nx - circleR - 11;
            ly = ny + 4 - ((lines.length - 1) * 7.5);
          }
        }

        pendingLabels.push({ lx, ly, anchor, lines, isRoot, ny });

        const kickerLabel = depth === 1 ? 'ÁREA · 1º NÍVEL' : `${depth}º NÍVEL · RAMO`;
        const handleHover = () => activateSector(sector.id, kickerLabel, node.shortTitle || node.title, node.subtitle || sector.title);

        g.addEventListener('mouseenter', handleHover);
        g.addEventListener('focus', handleHover);
        g.addEventListener('click', (e) => {
          if (dragMoved) return;
          if (onSelectNode) {
            e.preventDefault();
            onSelectNode(node, sector);
          } else if (node.page) {
            window.location.href = node.page;
          }
        });
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (onSelectNode) onSelectNode(node, sector);
            else if (node.page) window.location.href = node.page;
          }
        });

        if (hasChildren) {
          const childWeights = node.children.map(ch => Math.max(1, countLeaves(ch)));
          const sumW = childWeights.reduce((a, b) => a + b, 0);
          const spread = Math.max(span * 0.88, node.children.length * 0.40);
          let subCursor = angle - spread / 2;

          node.children.forEach((child, cIdx) => {
            const cSpan = (childWeights[cIdx] / sumW) * spread;
            renderNode(child, depth + 1, subCursor, subCursor + cSpan, { x: nx, y: ny });
            subCursor += cSpan;
          });
        }
      }

      const ringAttach = { x: Math.cos(midA) * (R_RING + 7), y: Math.sin(midA) * (R_RING + 7) };
      renderNode(sector, 1, startA, endA, ringAttach);
    });

    // Resolvedor de colisao de rotulos (evita sobreposicao entre textos e circulos)
    const placedBoxes = [];
    pendingLabels.forEach(item => {
      const maxChars = Math.max(...item.lines.map(l => l.length));
      const w = maxChars * 7.2 + 8;
      const h = item.lines.length * 15 + 4;

      function makeBox(yTopBase) {
        let x1 = item.lx;
        if (item.anchor === 'middle') x1 = item.lx - w / 2;
        else if (item.anchor === 'end') x1 = item.lx - w;
        return { x1, y1: yTopBase - 12, x2: x1 + w, y2: yTopBase - 12 + h };
      }

      let testY = item.ly;
      const stepDir = item.ny >= 0 ? 16 : -16;
      for (let attempt = 0; attempt < 10; attempt++) {
        const box = makeBox(testY);
        const hitCircle = placedCircles.some(c => boxHitsCircle(box, c));
        const hitLabel = placedBoxes.some(b => boxesOverlap(box, b));
        if (!hitCircle && !hitLabel) break;
        testY += stepDir;
      }
      placedBoxes.push(makeBox(testY));

      const txt = el('text', {
        class: 'wd-lbl' + (item.isRoot ? ' wd-lbl--area' : ''),
        x: item.lx.toFixed(1),
        y: testY.toFixed(1),
        'text-anchor': item.anchor
      }, labelsLayer);

      item.lines.forEach((lineStr, idx) => {
        const tspan = el('tspan', { x: item.lx.toFixed(1), dy: idx === 0 ? 0 : 15 }, txt);
        tspan.textContent = lineStr;
      });
    });

    if (countEl) {
      countEl.textContent = `${totalNodes} nós · ${depthCount} camadas`;
    }

    // Zoom vetorial (Scroll do mouse + Pinca no toque) e Pan (Arrastar)
    const cam = { x: 0, y: 0, k: 1 };
    let dragMoved = false;
    const pointers = new Map();
    let lastPan = null;
    let lastPinchDist = null;

    function updateResetVisibility() {
      if (!resetBtn) return;
      const moved = Math.abs(cam.k - 1) > 0.03 || Math.hypot(cam.x, cam.y) > 8;
      resetBtn.classList.toggle('is-visible', moved);
    }

    function applyCamera() {
      camera.setAttribute('transform', `translate(${cam.x.toFixed(2)} ${cam.y.toFixed(2)}) scale(${cam.k.toFixed(4)})`);
      updateResetVisibility();
    }

    function toSvgPoint(clientX, clientY) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svg.getScreenCTM();
      return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 0, y: 0 };
    }

    function zoomAt(svgPt, factor) {
      const nextK = Math.min(4.8, Math.max(0.55, cam.k * factor));
      const realFactor = nextK / cam.k;
      cam.x = svgPt.x - (svgPt.x - cam.x) * realFactor;
      cam.y = svgPt.y - (svgPt.y - cam.y) * realFactor;
      cam.k = nextK;
      applyCamera();
    }

    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const pt = toSvgPoint(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      zoomAt(pt, factor);
    }, { passive: false });

    svg.addEventListener('pointerdown', (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragMoved = false;
      if (pointers.size === 1) {
        lastPan = { x: e.clientX, y: e.clientY };
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    svg.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1 && lastPan) {
        const dx = e.clientX - lastPan.x;
        const dy = e.clientY - lastPan.y;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        const p0 = toSvgPoint(lastPan.x, lastPan.y);
        const p1 = toSvgPoint(e.clientX, e.clientY);
        cam.x += (p1.x - p0.x);
        cam.y += (p1.y - p0.y);
        lastPan = { x: e.clientX, y: e.clientY };
        applyCamera();
      } else if (pointers.size === 2) {
        dragMoved = true;
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const midClient = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        if (lastPinchDist && dist > 0) {
          const midSvg = toSvgPoint(midClient.x, midClient.y);
          zoomAt(midSvg, dist / lastPinchDist);
        }
        lastPinchDist = dist;
      }
    });

    function endPointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) lastPinchDist = null;
      if (pointers.size === 1) {
        const rem = Array.from(pointers.values())[0];
        lastPan = { x: rem.x, y: rem.y };
      } else {
        lastPan = null;
      }
    }

    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);
    svg.addEventListener('dblclick', () => {
      cam.x = 0; cam.y = 0; cam.k = 1;
      applyCamera();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        cam.x = 0; cam.y = 0; cam.k = 1;
        applyCamera();
      });
    }
  };
})();