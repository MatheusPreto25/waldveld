(function () {
  function initOpticalConsole() {
    const mount = document.getElementById('wd-tree-mount');
    if (!mount) return;
    const viewport = mount.closest('.wd-viewport') || mount;
    if (viewport.closest('.wd-hud-console')) return;

    const consoleWrap = document.createElement('div');
    consoleWrap.className = 'wd-hud-console';

    const leftWingSvg = `
      <svg class="wd-hud-wing-svg" viewBox="0 0 230 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Contorno externo com borda direita concava abracando a lente -->
        <path d="M 10 8 H 222 Q 178 180 222 352 H 10 Z" stroke="rgba(255,255,255,0.42)" stroke-width="1"/>
        <!-- Divisores horizontais e verticais da grade de telemetria -->
        <line x1="54" y1="8" x2="54" y2="352" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="10" y1="44" x2="213" y2="44" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="10" y1="98" x2="203" y2="98" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="10" y1="176" x2="198" y2="176" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="10" y1="244" x2="203" y2="244" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="10" y1="292" x2="210" y2="292" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="34" y1="292" x2="34" y2="352" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>

        <!-- Rotulos verticais/laterais -->
        <text x="32" y="29" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle" letter-spacing="1.4">MODE</text>
        <text x="32" y="74" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle" letter-spacing="1.2">STATUS</text>
        <text x="32" y="140" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle" letter-spacing="1.4">OPT</text>
        <text x="32" y="213" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle" letter-spacing="1.4">DIAL</text>

        <!-- Linhas de telemetria STATUS -->
        <line x1="64" y1="57" x2="132" y2="57" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <line x1="64" y1="66" x2="165" y2="66" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
        <line x1="64" y1="75" x2="148" y2="75" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <line x1="64" y1="84" x2="178" y2="84" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>

        <!-- Linhas de telemetria DIAL -->
        <text x="64" y="193" fill="#8A8F98" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1">AXIS // 360.0°</text>
        <line x1="64" y1="203" x2="152" y2="203" stroke="rgba(255,255,255,0.32)" stroke-width="1"/>
        <text x="64" y="217" fill="#8A8F98" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1">KERN // LOCKED</text>
        <line x1="64" y1="227" x2="172" y2="227" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>

        <!-- Barras de espectro / equalizador -->
        <g stroke="#FFFFFF" stroke-width="1.2" opacity="0.72">
          <line x1="20" y1="278" x2="20" y2="262"/><line x1="26" y1="278" x2="26" y2="256"/>
          <line x1="32" y1="278" x2="32" y2="268"/><line x1="38" y1="278" x2="38" y2="254"/>
          <line x1="44" y1="278" x2="44" y2="264"/><line x1="62" y1="278" x2="62" y2="258"/>
          <line x1="68" y1="278" x2="68" y2="252"/><line x1="74" y1="278" x2="74" y2="265"/>
          <line x1="80" y1="278" x2="80" y2="255"/><line x1="86" y1="278" x2="86" y2="270"/>
          <line x1="92" y1="278" x2="92" y2="253"/><line x1="98" y1="278" x2="98" y2="261"/>
          <line x1="104" y1="278" x2="104" y2="257"/><line x1="110" y1="278" x2="110" y2="267"/>
          <line x1="116" y1="278" x2="116" y2="254"/><line x1="122" y1="278" x2="122" y2="263"/>
          <line x1="128" y1="278" x2="128" y2="259"/><line x1="134" y1="278" x2="134" y2="269"/>
          <line x1="140" y1="278" x2="140" y2="255"/><line x1="146" y1="278" x2="146" y2="264"/>
        </g>
      </svg>
    `;

    const leftPeakChartSvg = `
      <svg class="wd-hud-wing-chart" viewBox="0 0 230 150" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text x="64" y="22" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8" letter-spacing="1.4">PEAK</text>
        <polyline points="86,20 100,20 112,48" stroke="rgba(255,255,255,0.55)" stroke-width="1"/>
        <circle cx="112" cy="48" r="2" fill="#FFFFFF"/>
        <!-- Linhas horizontais escalonadas sob a curva -->
        <g stroke="rgba(255,255,255,0.16)" stroke-width="1">
          <line x1="10" y1="62" x2="168" y2="62"/><line x1="10" y1="70" x2="174" y2="70"/>
          <line x1="10" y1="78" x2="178" y2="78"/><line x1="10" y1="86" x2="182" y2="86"/>
          <line x1="10" y1="94" x2="186" y2="94"/><line x1="10" y1="102" x2="190" y2="102"/>
          <line x1="10" y1="110" x2="194" y2="110"/><line x1="10" y1="118" x2="198" y2="118"/>
          <line x1="10" y1="126" x2="202" y2="126"/>
        </g>
        <!-- Curva PEAK principal -->
        <polyline points="10,92 34,74 52,88 76,68 98,66 112,48 134,54 156,74 176,66 196,86" stroke="#FFFFFF" stroke-width="1.2"/>
        <!-- Base com no branco -->
        <line x1="10" y1="138" x2="218" y2="138" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <circle cx="218" cy="138" r="2.5" fill="#FFFFFF"/>
      </svg>
    `;

    const rightWingSvg = `
      <svg class="wd-hud-wing-svg" viewBox="0 0 230 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="wdDiagHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,0.34)" stroke-width="3"/>
          </pattern>
        </defs>
        <!-- Contorno externo com borda esquerda concava abracando a lente -->
        <path d="M 8 8 H 220 V 352 H 8 Q 52 180 8 8 Z" stroke="rgba(255,255,255,0.42)" stroke-width="1"/>
        <line x1="172" y1="8" x2="172" y2="52" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="16" y1="52" x2="220" y2="52" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="28" y1="158" x2="220" y2="158" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="30" y1="220" x2="220" y2="220" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="26" y1="274" x2="220" y2="274" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="172" y1="158" x2="172" y2="220" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="154" y1="274" x2="154" y2="352" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>

        <!-- Mira superior direita -->
        <g stroke="rgba(255,255,255,0.55)" stroke-width="1">
          <line x1="196" y1="24" x2="196" y2="36"/>
          <line x1="190" y1="30" x2="202" y2="30"/>
        </g>

        <!-- Grade e grafico de linha com ponto branco -->
        <g stroke="rgba(255,255,255,0.10)" stroke-width="1">
          <line x1="42" y1="84" x2="208" y2="84"/>
          <line x1="42" y1="112" x2="208" y2="112"/>
          <line x1="42" y1="138" x2="208" y2="138"/>
          <line x1="84" y1="64" x2="84" y2="148"/>
          <line x1="128" y1="64" x2="128" y2="148"/>
          <line x1="172" y1="64" x2="172" y2="148"/>
        </g>
        <polyline points="42,134 62,118 82,126 106,96 128,108 154,94 176,72 198,92" stroke="#FFFFFF" stroke-width="1.2"/>
        <circle cx="128" cy="108" r="2.8" fill="#FFFFFF"/>

        <!-- Bloco STAT -->
        <text x="196" y="192" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" text-anchor="middle" letter-spacing="1.4">STAT</text>
        <line x1="52" y1="174" x2="156" y2="174" stroke="rgba(255,255,255,0.42)" stroke-width="1"/>
        <line x1="52" y1="184" x2="140" y2="184" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>
        <line x1="52" y1="194" x2="156" y2="194" stroke="rgba(255,255,255,0.42)" stroke-width="1"/>
        <line x1="52" y1="204" x2="128" y2="204" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>

        <!-- Barra de progresso 73% -->
        <rect x="144" y="227" width="28" height="13" stroke="rgba(255,255,255,0.55)" stroke-width="1" fill="#000000"/>
        <text x="158" y="236" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="7.5" text-anchor="middle">73%</text>
        <rect x="48" y="246" width="154" height="10" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
        <rect x="48" y="246" width="112" height="10" fill="rgba(255,255,255,0.45)"/>

        <!-- Indicadores e caixa hachurada -->
        <circle cx="54" cy="292" r="2" stroke="#FFFFFF" stroke-width="1"/>
        <text x="64" y="295" fill="#8A8F98" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1">TELEMETRY OK</text>
        <circle cx="54" cy="312" r="2" fill="#FFFFFF"/>
        <text x="64" y="315" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1">CORE ONLINE</text>
        <circle cx="54" cy="332" r="2" stroke="#FFFFFF" stroke-width="1"/>
        <text x="64" y="335" fill="#8A8F98" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1">SYNC READY</text>

        <rect x="154" y="274" width="66" height="78" fill="url(#wdDiagHatch)"/>
      </svg>
    `;

    const rightSpectrumSvg = `
      <svg class="wd-hud-wing-chart" viewBox="0 0 230 150" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#FFFFFF" stroke-width="1.3" opacity="0.82">
          <line x1="28" y1="138" x2="28" y2="108"/><line x1="36" y1="138" x2="36" y2="96"/>
          <line x1="44" y1="138" x2="44" y2="114"/><line x1="52" y1="138" x2="52" y2="88"/>
          <line x1="60" y1="138" x2="60" y2="102"/><line x1="68" y1="138" x2="68" y2="76"/>
          <line x1="76" y1="138" x2="76" y2="94"/><line x1="84" y1="138" x2="84" y2="112"/>
          <line x1="92" y1="138" x2="92" y2="84"/><line x1="100" y1="138" x2="100" y2="98"/>
          <line x1="108" y1="138" x2="108" y2="66"/><line x1="116" y1="138" x2="116" y2="92"/>
          <line x1="124" y1="138" x2="124" y2="104"/><line x1="132" y1="138" x2="132" y2="78"/>
          <line x1="140" y1="138" x2="140" y2="90"/><line x1="148" y1="138" x2="148" y2="54"/>
          <line x1="156" y1="138" x2="156" y2="86"/><line x1="164" y1="138" x2="164" y2="100"/>
          <line x1="172" y1="138" x2="172" y2="72"/><line x1="180" y1="138" x2="180" y2="95"/>
          <line x1="188" y1="138" x2="188" y2="82"/><line x1="196" y1="138" x2="196" y2="110"/>
          <line x1="204" y1="138" x2="204" y2="92"/><line x1="212" y1="138" x2="212" y2="116"/>
        </g>
        <line x1="12" y1="138" x2="220" y2="138" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <circle cx="12" cy="138" r="2.5" fill="#FFFFFF"/>
      </svg>
    `;

    const centerReticleSvg = `
      <svg class="wd-hud-reticle-overlay" viewBox="0 0 900 560" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Arcos externos de lente esquerda e direita -->
        <path d="M 46 18 Q -32 280 46 542" stroke="rgba(255,255,255,0.52)" stroke-width="1.4"/>
        <path d="M 854 18 Q 932 280 854 542" stroke="rgba(255,255,255,0.52)" stroke-width="1.4"/>
        <!-- Moldura interna chanfrada do visor -->
        <path d="M 66 36 H 295 L 315 52 H 585 L 605 36 H 834 Q 872 280 834 524 H 605 L 585 508 H 315 L 295 524 H 66 Q 28 280 66 36 Z" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
        <!-- Linhas pontilhadas superior e inferior -->
        <line x1="322" y1="42" x2="578" y2="42" stroke="rgba(255,255,255,0.35)" stroke-width="1" stroke-dasharray="2 3"/>
        <line x1="322" y1="518" x2="578" y2="518" stroke="rgba(255,255,255,0.35)" stroke-width="1" stroke-dasharray="2 3"/>
        <!-- Cantoneiras internas do visor -->
        <polyline points="175,92 225,92 212,136" stroke="rgba(255,255,255,0.25)" stroke-width="1" stroke-dasharray="2 2"/>
        <polyline points="725,92 675,92 688,136" stroke="rgba(255,255,255,0.25)" stroke-width="1" stroke-dasharray="2 2"/>
        <polyline points="175,468 225,468 212,424" stroke="rgba(255,255,255,0.25)" stroke-width="1" stroke-dasharray="2 2"/>
        <polyline points="725,468 675,468 688,424" stroke="rgba(255,255,255,0.25)" stroke-width="1" stroke-dasharray="2 2"/>
        <!-- Barras horizontais laterais -->
        <line x1="92" y1="280" x2="155" y2="280" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>
        <line x1="745" y1="280" x2="808" y2="280" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>
      </svg>
    `;

    consoleWrap.innerHTML = `
      <div class="wd-hud-top-bar">
        <div></div>
        <div class="wd-hud-top-rail">
          <span class="wd-hud-scan-label"><span class="wd-hud-scan-dot"></span>SCANNING.</span>
          <span class="wd-hud-top-line"></span>
          <span class="wd-hud-serial">#WK-070626</span>
        </div>
        <div></div>
      </div>

      <div class="wd-hud-main-grid">
        <aside class="wd-hud-wing" aria-label="Telemetria Esquerda">
          ${leftWingSvg}
          <div class="wd-hud-wing-controls">
            <div class="wd-hud-mode-row">
              <button type="button" class="wd-hud-mode-btn is-active" data-hud-mode="0" title="Todos os setores">A</button>
              <button type="button" class="wd-hud-mode-btn" data-hud-mode="1" title="Setor 01">B</button>
              <button type="button" class="wd-hud-mode-btn" data-hud-mode="2" title="Setor 02">C</button>
              <button type="button" class="wd-hud-mode-btn" data-hud-mode="3" title="Setor 03">D</button>
            </div>
            <div class="wd-hud-opt-list">
              <button type="button" class="wd-hud-opt-item" data-hud-opt="reset">NONE DETECTED</button>
              <button type="button" class="wd-hud-opt-item is-active" data-hud-opt="explore">ACTIVATE</button>
              <button type="button" class="wd-hud-opt-item" data-hud-opt="zoom">ZOOM</button>
            </div>
          </div>
          ${leftPeakChartSvg}
        </aside>

        <div class="wd-hud-center-visor" id="wd-hud-visor-slot">
          ${centerReticleSvg}
        </div>

        <aside class="wd-hud-wing" aria-label="Telemetria Direita">
          ${rightWingSvg}
          ${rightSpectrumSvg}
        </aside>
      </div>

      <div class="wd-hud-bottom-bar">
        <div></div>
        <div class="wd-hud-bottom-rail">
          <span class="wd-hud-sector-readout" id="wd-hud-sector-label">SECTOR 01 // KERN CORE</span>
          <span class="wd-hud-top-line"></span>
          <span class="wd-hud-sys-status">SYSTEMS ACTIVE</span>
        </div>
        <div></div>
      </div>
    `;

    viewport.parentNode.insertBefore(consoleWrap, viewport);
    const visorSlot = consoleWrap.querySelector('#wd-hud-visor-slot');
    visorSlot.appendChild(viewport);

    // Conecta botoes MODE [A][B][C][D] as abas reais do mapa radial
    consoleWrap.querySelectorAll('[data-hud-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        consoleWrap.querySelectorAll('[data-hud-mode]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const idx = Number(btn.getAttribute('data-hud-mode'));
        const tabs = document.querySelectorAll('#wd-tabs .wd-tab');
        if (tabs[idx]) tabs[idx].click();
      });
    });

    // Conecta OPT (NONE DETECTED / ACTIVATE / ZOOM) aos controles do mapa
    consoleWrap.querySelectorAll('[data-hud-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-hud-opt');
        if (action === 'reset') {
          const resetBtn = document.getElementById('wd-reset-btn');
          if (resetBtn) resetBtn.click();
        } else if (action === 'explore') {
          const expBtn = document.getElementById('wd-toggle-explore');
          if (expBtn) expBtn.click();
        } else if (action === 'zoom') {
          const zoomBtn = document.getElementById('wd-zoom-in');
          if (zoomBtn) zoomBtn.click();
        }
      });
    });

    // Atualiza SECTOR 01 // ... em tempo real ao passar o mouse nos nos da arvore
    const sectorReadout = document.getElementById('wd-hud-sector-label');
    mount.addEventListener('mouseover', (e) => {
      const nodeG = e.target.closest('g[tabindex], g[data-node], g');
      if (!nodeG || !sectorReadout) return;
      const kickerEl = document.querySelector('#habilidades .kicker');
      if (kickerEl && kickerEl.textContent.trim()) {
        sectorReadout.textContent = kickerEl.textContent.trim().toUpperCase();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOpticalConsole);
  } else {
    initOpticalConsole();
  }
})();