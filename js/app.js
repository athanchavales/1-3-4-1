// Barnet Nightingales FC — 1-3-4-1 coaching system
// APP CODE: draws the pitch diagrams and the four tabs. Content lives in data.js.

// ════════════════════════════════════════════════════════ SVG HELPERS

function pitchBase(){
  return `
    <rect width="200" height="280" rx="4" fill="#14532d"/>
    <rect x="10" y="10" width="180" height="260" rx="2" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
    <line x1="10" y1="140" x2="190" y2="140" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
    <circle cx="100" cy="140" r="22" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="1"/>
    <rect x="68" y="10" width="64" height="26" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
    <rect x="82" y="10" width="36" height="14" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
    <rect x="68" y="244" width="64" height="26" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
    <rect x="82" y="256" width="36" height="14" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="1"/>`;
}

function dot(x,y,color,label,active,size=9){
  const glow = active ? `<circle cx="${x}" cy="${y}" r="${size+5}" fill="${color}" opacity=".2"/>` : '';
  const fill = active ? color : 'rgba(255,255,255,.13)';
  const sw = active ? 2.5 : 1.5;
  const fs = label.length > 2 ? 5.6 : 6.6;
  return `${glow}<circle cx="${x}" cy="${y}" r="${size}" fill="${fill}" stroke="${color}" stroke-width="${sw}"/>
    <text x="${x}" y="${y+fs*0.36}" text-anchor="middle" font-size="${fs}" fill="white" font-family="sans-serif" font-weight="bold">${label}</text>`;
}

function arrow(x1,y1,x2,y2,color,id){
  return `<defs><marker id="ah${id}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
    <path d="M0,0 L6,3 L0,6 Z" fill="${color}"/></marker></defs>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#ah${id})" opacity=".9"/>`;
}

function getPlayers(phase){
  const s = SHAPES[phase] || SHAPES.defend;
  return PLAYER_LIST.map(p=>({id:p.id,label:p.label,pos:p.pos,x:s[p.id][0],y:s[p.id][1],color:POS_COLOR[p.pos]}));
}

function getArrows(selected,phase){
  const list = (ARROWS[selected] && ARROWS[selected][phase]) || [];
  const color = PHASES[phase].color;
  return list.map((a,i)=>[a[0],a[1],a[2],a[3],color,selected+phase+i]);
}

function buildPitchSVG(selected,phase,maxWidth='200px'){
  const players = getPlayers(phase);
  const arrows = getArrows(selected,phase);
  let html = `<svg viewBox="0 0 200 280" class="pitch-svg"${maxWidth?` style="max-width:${maxWidth}"`:''} role="img" aria-label="${PHASES[phase].label} shape">`;
  html += pitchBase();
  arrows.forEach(a=>html+=arrow(...a));
  players.forEach(p=>html+=dot(p.x,p.y,p.color,p.label,selected===p.pos));
  html += '</svg>';
  return html;
}

// Turn pairs like "ocb" (LCB/RCB) into the two players they stand for.
function expandPos(list){
  return [].concat(...list.map(id => (typeof POS_GROUPS!=='undefined' && POS_GROUPS[id]) ? POS_GROUPS[id] : [id]));
}
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function buildMiniSVG(focusPositions,phase='defend'){
  const players = getPlayers(phase);
  let html = `<svg viewBox="0 0 200 280" class="mini-svg" style="max-width:150px">`;
  html += pitchBase();
  const focus = expandPos(focusPositions);
  players.forEach(p=>html+=dot(p.x,p.y,p.color,p.label,focus.includes(p.pos),8));
  html += '</svg>';
  return html;
}

// ════════════════════════════════════════════════════════ STATE

let currentPos = 'gk';
let currentPhase = 'defend';

// ════════════════════════════════════════════════════════ TAB

function showTab(id,btn){
  if(id==='transitions') renderTransitions();
  document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('tab-'+id).classList.add('active');
  btn.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
}

// ════════════════════════════════════════════════════════ ROLES

function setPos(id,fromQuick){
  currentPos = id;
  renderRoleCard();
  renderQuickGrid();
  bringCardIntoView(fromQuick);
}

// On phones and tablets the card can be scrolled out of view: bring it back
// so the player sees what changed.
function bringCardIntoView(force){
  const card = document.getElementById('role-card');
  const controls = document.getElementById('role-controls');
  const top = card.getBoundingClientRect().top;
  const limit = controls ? controls.getBoundingClientRect().bottom : 0;
  if(force || top < limit - 4) card.scrollIntoView({behavior:'smooth',block:'start'});
}

// Keep the card's scroll position clear of the pinned position/phase bar.
function updateControlsHeight(){
  const c = document.getElementById('role-controls');
  if(c) document.documentElement.style.setProperty('--controls-h', (c.offsetHeight + 12) + 'px');
}
window.addEventListener('resize', updateControlsHeight, {passive:true});

function setPhase(ph){
  currentPhase = ph;
  Object.keys(PHASES).forEach(k=>{
    document.getElementById('btn-'+k).className = 'phase-btn' + (k===ph?' active-'+k:'');
  });
  renderRoleCard();
  renderQuickGrid();
  bringCardIntoView(false);
  document.getElementById('quick-label').textContent =
    'All Positions — Quick Reference (' + PHASES[ph].label + ')';
}

function renderPosBar(){
  const bar = document.getElementById('pos-bar');
  bar.innerHTML = POSITIONS.map(p=>`
    <button class="pos-btn" id="pbtn-${p.id}" onclick="setPos('${p.id}')"
      style="background:${currentPos===p.id?p.color:'rgba(255,255,255,.06)'};
             color:${currentPos===p.id?'#000':'#e2e8f0'};
             border-color:${currentPos===p.id?p.color:'transparent'}"
    >${p.label}</button>`).join('');
}

function renderRoleCard(){
  renderPosBar();
  const p = POSITIONS.find(x=>x.id===currentPos);
  const ph = p[currentPhase];
  const P = PHASES[currentPhase];

  const html = `
  <div class="role-card" style="background:${p.bg};border-color:${p.color}">
    <div class="role-card-hdr" style="border-bottom:1px solid ${p.color}22">
      <div class="role-badge" style="background:${p.color}22;border-color:${p.color};color:${p.color}">${p.num}</div>
      <div style="flex:1;min-width:0">
        <div class="role-name">${p.name} <span style="color:${p.color};font-weight:700">(${p.label})</span></div>
        <div class="role-sub" style="color:${p.color}">${esc(p.unit)} · 9-a-side · 1-3-4-1</div>
        <div class="phase-indicator" style="background:${P.bg};color:${P.color};border:1px solid ${P.color}44">
          ${P.icon} ${P.label} — ${P.sub}
        </div>
      </div>
    </div>
    <div class="role-card-body">
      <div class="pitch-col">
        <div class="pitch-label">Movement Diagram — ${P.label}</div>
        ${buildPitchSVG(currentPos,currentPhase,null)}
        <div class="pitch-legend">
          <div class="legend-row"><div class="legend-dot" style="background:${p.color}"></div><span class="legend-text">${p.label} (active)</span></div>
          <div class="legend-row"><div class="legend-dot" style="background:rgba(255,255,255,.25)"></div><span class="legend-text">Other players</span></div>
          <div class="legend-row"><svg class="legend-line" width="18" height="8"><line x1="0" y1="4" x2="18" y2="4" stroke="${P.color}" stroke-width="2" stroke-dasharray="4,2"/></svg><span class="legend-text">Movement arrows</span></div>
        </div>
      </div>
      <div class="detail-col">
        <p class="detail-desc">${esc(p.job)}</p>
        <div class="moves-label" style="color:${p.color}">Key Movements — ${P.label}</div>
        <ul class="moves-list">
          ${ph.map((m,i)=>`<li><span class="move-num" style="color:${p.color}">${i+1}.</span>${esc(m)}</li>`).join('')}
        </ul>
        <div class="card-extras">
          <div class="shout-box">
            <div class="extras-label">📣 Shout it</div>
            <div class="shout-chips">${p.talk.map(t=>`<span class="shout-chip">${esc(t)}</span>`).join('')}</div>
          </div>
          <div class="cue-box remember-box" style="background:${p.color}10;border-left-color:${p.color}">
            <div class="extras-label" style="color:${p.color}">💡 Remember</div>
            <div class="remember-text">${esc(p.remember)}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  document.getElementById('role-card').innerHTML = html;
}

function renderQuickGrid(){
  document.getElementById('quick-grid').innerHTML = POSITIONS.map(pos=>`
    <div class="quick-card ${currentPos===pos.id?'selected':''}"
      style="${currentPos===pos.id?'background:'+pos.bg+';border-color:'+pos.color+';--pos-color:'+pos.color:''}"
      onclick="setPos('${pos.id}',true)" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();setPos('${pos.id}',true)}">
      <div class="quick-card-hdr">
        <div class="quick-badge" style="background:${pos.color}22;border-color:${pos.color};color:${pos.color}">${pos.num}</div>
        <div>
          <div class="quick-name">${pos.name}</div>
          <div class="quick-sub" style="color:${pos.color}">${pos.label}</div>
        </div>
      </div>
      <ul class="quick-moves">${pos[currentPhase].map(m=>`<li>${esc(m)}</li>`).join('')}</ul>
    </div>`).join('');
}

// ════════════════════════════════════════════════════════ SESSIONS

function renderSessions(){
  document.getElementById('sessions-list').innerHTML = SESSIONS.map((s,si)=>`
    <div class="session-card">
      <div class="session-hdr ${si===0?'open':''}" onclick="toggleSession(this,${si})">
        <div class="session-num">${s.num}</div>
        <div style="flex:1">
          <div class="session-title">${s.title}</div>
          <div class="session-tags">
            <span class="tag tag-green">${s.duration}</span>
            ${s.tags.map((t,i)=>`<span class="tag tag-${s.tagColors&&s.tagColors[i]?s.tagColors[i]:'green'}">${t}</span>`).join('')}
          </div>
        </div>
        <span class="chevron">${si===0?'▲':'▼'}</span>
      </div>
      <div class="session-body ${si===0?'open':''}">
        <div class="objective-box">
          <div class="obj-label">Session Objective</div>
          <div class="obj-text">${s.objective}</div>
        </div>
        <div class="focus-row">
          <span class="focus-label">Focus:</span>
          ${s.focus.map(pid=>`<span class="focus-tag" style="background:${POS_COLOR[pid]}18;color:${POS_COLOR[pid]};border-color:${POS_COLOR[pid]}33">${POS_LABEL[pid]}</span>`).join('')}
        </div>
        ${s.drills.map((d,di)=>buildDrillCard(d,si,di,di===0)).join('')}
      </div>
    </div>`).join('');
}

function buildDrillCard(d,si,di,open){
  const dt = DRILL_TYPE[d.type]||DRILL_TYPE.drill;
  const phase = d.phase || (d.type==='game'?'attack':'defend');
  return `
    <div class="drill-card">
      <div class="drill-hdr" onclick="toggleDrill(this,${si},${di})">
        <span class="drill-type-tag" style="background:${dt.bg};color:${dt.color}">${dt.label}</span>
        <span class="drill-name-text">${d.name}</span>
        <span class="drill-time">${d.time}</span>
        <span class="drill-chev">${open?'▲':'▼'}</span>
      </div>
      <div class="drill-body ${open?'open':''}">
        <div class="drill-pos-row">
          ${d.positions.map(pid=>`<span class="focus-tag" style="background:${POS_COLOR[pid]}18;color:${POS_COLOR[pid]};border-color:${POS_COLOR[pid]}33">${POS_LABEL[pid]}</span>`).join('')}
          <span class="focus-tag" style="background:${PHASES[phase].bg};color:${PHASES[phase].color};border-color:${PHASES[phase].color}44">${PHASES[phase].icon} ${PHASES[phase].label} shape</span>
        </div>
        <div class="drill-grid">
          <div>${buildMiniSVG(d.positions, phase)}</div>
          <div>
            ${d.setup?`<div class="drill-section-label">Setup</div><p class="drill-text muted">${d.setup}</p>`:''}
            <div class="drill-section-label">Description</div>
            <p class="drill-text">${d.desc}</p>
            ${d.progression?`<div class="drill-section-label amber">Progression</div><p class="drill-text muted">${d.progression}</p>`:''}
            <div class="drill-cue">💬 ${d.cue}</div>
          </div>
        </div>
      </div>
    </div>`;
}

function toggleSession(hdr,si){
  const body = hdr.nextElementSibling;
  const isOpen = hdr.classList.contains('open');
  hdr.classList.toggle('open',!isOpen);
  body.classList.toggle('open',!isOpen);
  hdr.querySelector('.chevron').textContent = isOpen?'▼':'▲';
}

function toggleDrill(hdr,si,di){
  const body = hdr.nextElementSibling;
  const isOpen = body.classList.contains('open');
  body.classList.toggle('open',!isOpen);
  hdr.querySelector('.drill-chev').textContent = isOpen?'▼':'▲';
}

// ════════════════════════════════════════════════════════ RULES

function renderRules(){
  document.getElementById('rules-list').innerHTML = `<div class="rules-list">${
    RULES.map(r=>`
      <div class="rule-item">
        <div class="rule-num">${r.num}</div>
        <div><div class="rule-title">${r.title}</div><div class="rule-desc">${r.desc}</div></div>
      </div>`).join('')
  }</div>`;
  document.getElementById('principles-grid').innerHTML = `<div class="principles-grid">${
    PRINCIPLES.map(p=>`
      <div class="principle-card">
        <div class="principle-icon">${p.icon}</div>
        <div class="principle-title">${p.title}</div>
        <div class="principle-desc">${p.desc}</div>
      </div>`).join('')
  }</div>`;
}

let currentTransDir = 'd2a';

function renderTransitions(){
  const dir = TRANSITIONS[currentTransDir];
  const isD2A = currentTransDir === 'd2a';

  function tPitchSVG(phase){
    const players = getPlayers(phase);
    let h = `<svg viewBox="0 0 200 280" style="width:100%;max-width:220px;display:block;margin:0 auto">`;
    h += pitchBase();
    players.forEach(p => h += dot(p.x, p.y, p.color, p.label, true));
    h += '</svg>';
    return h;
  }

  const content = `
  <div class="section-label">Shape Transition</div>
  <div class="heading">${isD2A ? 'Defend → Attack' : 'Attack → Defend'}</div>

  <div class="trans-direction-wrap">
    <button class="trans-dir-btn ${currentTransDir==='d2a'?'active-d2a':''}" onclick="setTransDir('d2a')">🛡️→⚡ Defend to Attack</button>
    <button class="trans-dir-btn ${currentTransDir==='a2d'?'active-a2d':''}" onclick="setTransDir('a2d')">⚡→🛡️ Attack to Defend</button>
  </div>

  <!-- Overview -->
  <div class="trans-overview">
    <div class="trans-flow">
      <div class="trans-shape">${dir.fromShape}<small>${dir.fromDesc}</small></div>
      <div class="trans-arrow">→</div>
      <div class="trans-shape" style="border-color:rgba(245,158,11,.5);color:#f59e0b">TRIGGER<small>${isD2A?'Win ball':'Lose ball'}</small></div>
      <div class="trans-arrow">→</div>
      <div class="trans-shape" style="border-color:rgba(52,211,153,.5);color:#34d399">${dir.toShape}<small>${dir.toDesc}</small></div>
    </div>
    <div class="trans-trigger-box">
      <div class="trans-trigger-label">⚡ The Trigger</div>
      <div class="trans-trigger-text">${dir.trigger}</div>
    </div>
    <div class="trans-timing-grid">
      ${dir.timings.map(t=>`
        <div class="trans-timing-card">
          <div class="trans-timing-num">${t.num}</div>
          <div class="trans-timing-label">${t.label}</div>
        </div>`).join('')}
    </div>
  </div>

  <!-- Pitch comparison -->
  <div class="section-label">Shape Comparison</div>
  <div class="trans-pitch-compare">
    <div class="trans-pitch-wrap">
      <div class="trans-pitch-title" style="color:${isD2A?'#f87171':'#34d399'}">${dir.fromShape} — ${dir.fromDesc}</div>
      ${tPitchSVG(isD2A?'defend':'attack')}
    </div>
    <div class="trans-pitch-wrap">
      <div class="trans-pitch-title" style="color:${isD2A?'#34d399':'#f87171'}">${dir.toShape} — ${dir.toDesc}</div>
      ${tPitchSVG(isD2A?'attack':'defend')}
    </div>
  </div>

  <!-- Team as a whole -->
  <div class="section-label">Team Movement — Wave by Wave</div>
  <div class="trans-whole-team">
    <div class="trans-whole-title">🌊 How the team moves together</div>
    <div class="trans-wave">
      ${dir.teamWave.map(w=>`
        <div class="trans-wave-step">
          <div class="trans-wave-num">${w.num}</div>
          <div>
            <div class="trans-wave-label">${w.label}</div>
            <div class="trans-wave-text">${w.text}</div>
          </div>
        </div>`).join('')}
    </div>
  </div>

  <!-- Per-player cards -->
  <div class="section-label">Every Player's Transition — Step by Step</div>
  <div class="trans-player-cards">
    ${dir.players.map((pl,i)=>`
      <div class="trans-player-card">
        <div class="trans-player-hdr ${i===0?'open':''}" onclick="toggleTransPlayer(this)">
          <div class="trans-player-badge" style="background:${pl.color}22;border-color:${pl.color};color:${pl.color}">${pl.label}</div>
          <div style="flex:1;min-width:0">
            <div class="trans-player-name">${pl.name}</div>
            <div class="trans-player-sub" style="color:${pl.color}">${pl.subtitle}</div>
          </div>
          <span style="color:#94a3b8;font-size:.8rem;flex-shrink:0">${i===0?'▲':'▼'}</span>
        </div>
        <div class="trans-player-body ${i===0?'open':''}">
          <div class="trans-player-content">
            <div class="trans-mini">
              ${(()=>{
                const beforePhase = isD2A ? 'defend' : 'attack';
                const afterPhase  = isD2A ? 'attack' : 'defend';
                function miniP(phase, labelText){
                  const players2 = getPlayers(phase);
                  let h2 = `<div class="trans-mini-pitch"><div class="mini-label" style="color:${isD2A?'#f87171':'#34d399'}">${labelText}</div>`;
                  h2 += `<svg viewBox="0 0 200 280" style="width:100%;max-width:140px;display:block;margin:0 auto">`;
                  h2 += pitchBase();
                  players2.forEach(p => h2 += dot(p.x, p.y, p.color, p.label, expandPos([pl.id]).includes(p.pos)));
                  h2 += '</svg></div>';
                  return h2;
                }
                return miniP(beforePhase, 'Before') + '<div class="trans-mini-arrow" aria-hidden="true">↓</div>' + miniP(afterPhase, 'After');
              })()}
            </div>
            <div>
              <div class="steps-label" style="color:${pl.color}">Step-by-Step</div>
              <div class="trans-steps">
                ${pl.steps.map(s=>`
                  <div class="trans-step">
                    <span class="trans-step-time" style="background:${pl.color}18;color:${pl.color}">${s.t}</span>
                    <span class="trans-step-text">${s.text}</span>
                  </div>`).join('')}
              </div>
              <div class="trans-cue" style="background:${pl.color}10;border-left-color:${pl.color};color:${pl.color}">
                💬 ${pl.cue}
              </div>
            </div>
          </div>
        </div>
      </div>`).join('')}
  </div>

  <!-- Common mistakes -->
  <div class="section-label">Common Mistakes to Avoid</div>
  <div class="trans-common-mistakes">
    <div class="trans-mistakes-title">⚠️ What breaks the transition</div>
    ${dir.mistakes.map(m=>`
      <div class="trans-mistake">
        <span class="trans-mistake-icon">✕</span>
        <span>${m}</span>
      </div>`).join('')}
  </div>
  `;

  document.getElementById('transitions-content').innerHTML = content;
}

function setTransDir(dir){
  currentTransDir = dir;
  renderTransitions();
}

function toggleTransPlayer(hdr){
  const body = hdr.nextElementSibling;
  const isOpen = hdr.classList.contains('open');
  hdr.classList.toggle('open', !isOpen);
  body.classList.toggle('open', !isOpen);
  hdr.querySelector('span:last-child').textContent = isOpen ? '▼' : '▲';
}

// ════════════════════════════════════════════════════════ INIT

renderRoleCard();
renderQuickGrid();
renderSessions();
renderRules();
updateControlsHeight();


// ════════════════════════════════════════════════════════ UX

// Back-to-top button
window.addEventListener('scroll',function(){
  const btn = document.getElementById('back-top');
  if(window.scrollY > 400) btn.classList.add('visible');
  else btn.classList.remove('visible');
},{passive:true});
