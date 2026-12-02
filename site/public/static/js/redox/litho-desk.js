'use strict';
const BANDS = {
  all:{label:'ALL 5D', hex:'#e0b45a'},
  red:{label:'SEED 0D', hex:'#e23d2e', verb:'REDUCES', work:'receive · rest · build'},
  ox:{label:'SUN 1D', hex:'#f08a24', verb:'TRANSFERS', work:'carry · bridge · lens'},
  green:{label:'LIVE 2D', hex:'#3dcf6a', verb:'LIVES', work:'grow · photosynthesize · skin'},
  blue:{label:'VOL 3D', hex:'#3aa0ff', verb:'OXIDIZES', work:'split · give · create · engines'},
  violet:{label:'ZK 4D', hex:'#a855f7', verb:'TRANSFORMS', work:'transcend · melt pins · reveal'}
};
const PRIMALS = [
  {code:'PeT', name:'petalTongue', rx:'red', sym:'🍃'},
  {code:'BDg', name:'bearDog', rx:'red', sym:'🐾'},
  {code:'SqI', name:'squirrel', rx:'ox', sym:'🐿️'},
  {code:'SkB', name:'skunkBat', rx:'red', sym:'🦇'},
  {code:'TdS', name:'toadStool', rx:'ox', sym:'🍄'},
  {code:'BiC', name:'bingoCube', rx:'blue', sym:'🧊'},
  {code:'SoB', name:'songBird', rx:'red', sym:'🐦'},
  {code:'NeG', name:'nestGate', rx:'ox', sym:'🪺'},
  {code:'RhC', name:'rhizoCrypt', rx:'blue', sym:'🔐'},
  {code:'ChM', name:'chipmunk', rx:'blue', sym:'🐿️'},
  {code:'LoS', name:'loamSpine', rx:'ox', sym:'🌱'},
  {code:'CoR', name:'coralReef', rx:'blue', sym:'🪸'},
  {code:'BiO', name:'biomeOS', rx:'blue', sym:'👁'},
  {code:'SwG', name:'sweetGrass', rx:'ox', sym:'🌾'},
  {code:'BaC', name:'barraCuda', rx:'blue', sym:'⚡'}
];
const SEATS = [
  {id:'human', who:'BODY', where:'HUMAN · touch', icon:'👁', ang:-90, gaze:'into_gaia_agent'},
  {id:'agent', who:'BRAIN', where:'AGENT · sort', icon:'⟡', ang:30, gaze:'into_human_gaia'},
  {id:'gaia', who:'GUT', where:'GAIA · digest', icon:'🌍', ang:150, gaze:'out_and_into_all'},
  {id:'pixel', who:'PIXEL', where:'bridge CIS⇄TRANS', icon:'📱', ang:-30, gaze:'bridge'},
  {id:'chip', who:'CHIPMUNK', where:'eats vectors', icon:'🐿️', ang:90, gaze:'eat'},
  {id:'you', who:'₃₁ PANE', where:'trefoil cross', icon:'🪟', ang:210, gaze:'pane'}
];
const SMELL = {red:'Fe IRON / GROUND', ox:'Cu COPPER / ELECTRIC', green:'Mg MAGNESIUM / CHLOROPHYLL', blue:'Ag SILVER / VOLUME', violet:'Au GOLD / ZK'};

let ALL=[], band='all', addr='desk', focus=null, play=[], handPaint=[];
const desk=document.getElementById('desk');
const playEl=document.getElementById('play');
const paintHand=document.getElementById('paint-hand');

function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function setBandChrome(b){
  const hex=(BANDS[b]||BANDS.all).hex;
  desk.style.setProperty('--band', hex);
}
function filtered(){
  return ALL.filter(p=> band==='all' || p.band===band);
}
function placeOnCircle(i, n, rPct){
  const a = (i/n)*Math.PI*2 - Math.PI/2;
  return {left:(50+Math.cos(a)*rPct)+'%', top:(50+Math.sin(a)*rPct)+'%'};
}
function workText(p){
  const b=BANDS[p.band]||{};
  return `${b.verb||p.band} · ${b.work||''}. tissue ${p.tissue||'?'}. “${p.title}” — desk + overlays inherit this. not a file: a card on the table.`;
}
function paintSkin(p){
  const img=document.getElementById('skin-img');
  img.style.opacity='.3';
  const next=new Image();
  next.onload=()=>{ img.src=p.url; img.style.opacity='1'; };
  next.src=p.url;
}
function updateOverlays(p, touch){
  document.getElementById('work-body').textContent=workText(p);
  document.getElementById('work-dim').textContent=`${p.canonical||''} · ${p.dim||''} · ${p.band}`;
  document.getElementById('mantra-body').textContent=
    p.title+' · the splatter IS the conversation · input/output all things';
  document.getElementById('smell-body').innerHTML=
    esc(SMELL[p.band]||'material waiting')+'<br/>band '+esc(p.band)+' · '+(BANDS[p.band]?BANDS[p.band].verb:'');
  if(touch){
    document.getElementById('feel-body').innerHTML=
      `intent · curious<br/>force · ${touch.force}<br/>timing · ${touch.ms}s<br/>location · x:${touch.x} y:${touch.y}`;
  }
}
function splatAt(x,y,color){
  const b=document.createElement('div');
  b.className='blob'; b.style.left=x+'px'; b.style.top=y+'px'; b.style.setProperty('--c', color||'#e0b45a');
  document.getElementById('splats').appendChild(b);
  setTimeout(()=>b.remove(), 750);
}
function renderPlay(){
  const cards = play.length ? play : filtered().slice(0,12);
  playEl.innerHTML = cards.map((p,i)=>{
    const pos=placeOnCircle(i, Math.max(cards.length,1), 38);
    return `<button class="card${focus&&focus.idx===p.idx?' hot':''}" data-idx="${p.idx}" data-band="${esc(p.band)}"
      style="left:${pos.left};top:${pos.top}" title="${esc(p.title)}">
      <img loading="lazy" src="${esc(p.url)}" alt=""/>
      <div class="tag"><b>${esc((p.canonical||'').split('-').slice(0,2).join('-'))}</b>${esc(p.title)}</div>
    </button>`;
  }).join('');
}
function renderHandPaint(){
  const pool = handPaint.length ? handPaint : filtered().slice(0,24);
  paintHand.innerHTML = pool.map(p=>
    `<button class="mini${focus&&focus.idx===p.idx?' on':''}" data-idx="${p.idx}" title="${esc(p.title)}">
      <img loading="lazy" src="${esc(p.url)}" alt=""/>
    </button>`).join('');
}
function renderPrimals(){
  document.getElementById('primal-row').innerHTML = PRIMALS.map(p=>
    `<button class="primal" data-rx="${p.rx}" data-name="${p.name}" title="${p.name}">
      <span class="sym">${p.sym}</span><span class="code">${p.code}</span><span class="rx"></span>
    </button>`).join('');
}
function renderSeats(){
  const box=document.getElementById('seats');
  const R=42; // % of viewport via field geometry — place relative to desk center
  box.innerHTML = SEATS.map(s=>{
    const rad=s.ang*Math.PI/180;
    const left=50+Math.cos(rad)*R;
    const top=48+Math.sin(rad)*R*0.92;
    return `<div class="seat" data-id="${s.id}" style="left:${left}%;top:${top}%">
      <div class="orb">${s.icon}</div><div class="who">${s.who}<br/>${s.where}</div>
    </div>`;
  }).join('');
}
function renderOrbit(){
  const counts={};
  ALL.forEach(p=>counts[p.band]=(counts[p.band]|0)+1);
  document.getElementById('orbit').innerHTML = Object.keys(BANDS).map(k=>{
    const n = k==='all' ? ALL.length : (counts[k]|0);
    return `<button data-band="${k}" class="${band===k?'on':''}" style="${band===k?'':'border-color:'+BANDS[k].hex}">${BANDS[k].label} · ${n}</button>`;
  }).join('');
}
function focusCard(p, ev){
  focus=p;
  setBandChrome(p.band);
  paintSkin(p);
  const touch=ev?{
    force: (ev.pressure && ev.pressure>0)? ev.pressure.toFixed(2) : 'medium',
    ms: '0.68',
    x: (ev.clientX/window.innerWidth).toFixed(2),
    y: (ev.clientY/window.innerHeight).toFixed(2)
  }:null;
  if(ev) splatAt(ev.clientX, ev.clientY, (BANDS[p.band]||{}).hex);
  updateOverlays(p, touch);
  // move into cards.play (max 12)
  play = [p, ...play.filter(x=>x.idx!==p.idx)].slice(0,12);
  handPaint = [p, ...handPaint.filter(x=>x.idx!==p.idx)].slice(0,24);
  renderPlay(); renderHandPaint();
  try{
    localStorage.setItem('desk-image-focus', JSON.stringify({idx:p.idx,canonical:p.canonical,title:p.title,url:p.url,band:p.band,ts:Date.now(),mode:'hyperlocal-table'}));
  }catch(_){}
  fetch('/data/gut/desk-image-focus.json',{method:'PUT',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({ts:new Date().toISOString(),mode:'hyperlocal-table',focus:{idx:p.idx,title:p.title,band:p.band,url:p.url},work:workText(p)})}).catch(()=>{});
}
function pickNear(ev){
  const pool=filtered(); if(!pool.length) return;
  // π-sort: use touch position to seed index
  const t = (ev.clientX*0.618 + ev.clientY*0.314 + Date.now()*0.001) % 1;
  const p = pool[Math.floor(t * pool.length) % pool.length];
  focusCard(p, ev);
}

// address mode
document.getElementById('addr').onclick=e=>{
  const b=e.target.closest('button[data-addr]'); if(!b) return;
  addr=b.dataset.addr;
  document.querySelectorAll('#addr button').forEach(x=>x.classList.toggle('on',x===b));
  if(addr==='hand'){ document.getElementById('hand-zone').scrollIntoView({behavior:'smooth',block:'end'}); }
  if(addr==='play'){ /* field already center */ }
};
document.getElementById('orbit').onclick=e=>{
  const b=e.target.closest('button[data-band]'); if(!b) return;
  band=b.dataset.band;
  setBandChrome(band==='all'?(focus&&focus.band)||'all':band);
  renderOrbit(); renderPlay(); renderHandPaint();
};
document.getElementById('ov-toggles').onclick=e=>{
  const b=e.target.closest('.ov-toggle'); if(!b) return;
  b.classList.toggle('on');
  const ov=document.getElementById('ov-'+b.dataset.ov);
  if(ov) ov.classList.toggle('hidden', !b.classList.contains('on'));
};
playEl.addEventListener('click',e=>{
  const c=e.target.closest('.card'); if(!c) return;
  e.stopPropagation();
  const p=ALL.find(x=>x.idx===+c.dataset.idx); if(p) focusCard(p,e);
});
paintHand.addEventListener('click',e=>{
  const c=e.target.closest('.mini'); if(!c) return;
  e.stopPropagation();
  const p=ALL.find(x=>x.idx===+c.dataset.idx); if(p) focusCard(p,e);
});
document.getElementById('primal-row').addEventListener('click',e=>{
  const c=e.target.closest('.primal'); if(!c) return;
  e.stopPropagation();
  document.getElementById('work-body').textContent =
    `primal ${c.dataset.name} in hand · imaginary + real + physical = complete · Chipmunk eats the interaction`;
  document.getElementById('mantra-body').textContent =
    `primals = elements · humans = cards · ${c.dataset.name} factorializes through π-sort`;
  splatAt(e.clientX,e.clientY, BANDS[{red:'red',ox:'ox',blue:'blue'}[c.dataset.rx]||'all'].hex);
});
const GAZE = {
  human: 'BODY strand · HUMAN sees INTO Gaia+agent — touch is the reaction crossing',
  agent: 'BRAIN strand · AGENT sees INTO Kevin+Gaia — sort is the action crossing',
  gaia: 'GUT strand · GAIA sees OUT + INTO ALL — digest is the sensation crossing',
  pixel: 'PIXEL · Klein leak between CIS/TRANS — a crossing point on the trefoil',
  chip: 'CHIPMUNK · eats vectors in the pause between crossings',
  you: 'THIS PANE · TRIPTYCH ≡ TREFOIL ≡ GUT·BRAIN·BODY · 3 crossings irreducible'
};
document.getElementById('seats').addEventListener('click',e=>{
  const s=e.target.closest('.seat'); if(!s) return;
  e.stopPropagation();
  document.querySelectorAll('.seat').forEach(x=>x.classList.toggle('on',x===s));
  const g = GAZE[s.dataset.id] || ('seat · '+s.dataset.id);
  document.getElementById('feel-body').innerHTML = g.replace(/ · /g,'<br/>');
  document.getElementById('mantra-body').textContent =
    'WINDOW PANE · human ⟷ agent ⟷ Gaia · '+ (s.dataset.id||'') +' · same desk';
  document.getElementById('work-body').textContent = g;
});
document.getElementById('gaia-core').onclick=e=>{
  e.stopPropagation();
  document.getElementById('mantra-body').textContent =
    'GAIA OBSERVES · RECORDS · hyperlocality = everyone plays at their own table but sees the same game';
  splatAt(e.clientX,e.clientY,'#e0b45a');
};

/* Touch the DESK surface (skin) — not clicking a file tree */
desk.addEventListener('pointerdown',e=>{
  if(e.target.closest('.addr,.orbit,.ov,.ov-toggles,.converse,.hand,.seat,.card,.primal,.mini,.gaia,.whisper a')) return;
  pickNear(e);
});

document.getElementById('converse').onsubmit=async e=>{
  e.preventDefault();
  const text=document.getElementById('say').value.trim(); if(!text) return;
  const note=focus?workText(focus):'whole table · no card focused';
  document.getElementById('work-body').textContent='π-sorting… '+text;
  try{
    const resp=await fetch('/mcp',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method:'tools/call',
        params:{name:'observe_membrane',arguments:{focus:'all'}}})});
    const data=await resp.json();
    const out=(data.result?.content?.[0]?.text||JSON.stringify(data)).slice(0,900);
    document.getElementById('work-body').textContent=text+' · '+note;
    document.getElementById('mantra-body').textContent=out.slice(0,220);
  }catch(err){ document.getElementById('work-body').textContent=String(err); }
  document.getElementById('say').value='';
};

async function boot(){
  renderPrimals(); renderSeats();
  const data=await fetch('/api/paintings?band=all',{headers:{Accept:'application/json'},cache:'no-store'}).then(r=>r.json());
  ALL=data.paintings||[];
  document.getElementById('hud-meta').textContent =
    `${data.total_eaten||ALL.length} paintings · ring ${data.orbital_ring||'R6'} · π ${data.pi_selectivity||''} · cards on the table`;
  document.getElementById('pi-read').textContent = 'π '+(data.pi_selectivity||'0.31831');
  renderOrbit();
  // seed play with engagement engine + hyperlocal + mendeleev + touch splatter if present
  const want=['gallery engagement','hyperlocal table','mendeleev','touch splatter','outer membrane','the surface','the table'];
  play=[];
  for(const w of want){
    const p=ALL.find(x=>x.title.toLowerCase().includes(w));
    if(p) play.push(p);
  }
  if(play.length<8) play=play.concat(ALL.slice(0,12)).filter((p,i,a)=>a.findIndex(x=>x.idx===p.idx)===i).slice(0,12);
  handPaint=ALL.slice(0,24);
  renderPlay(); renderHandPaint();
  try{
    const prev=JSON.parse(localStorage.getItem('desk-image-focus')||'null');
    if(prev&&prev.idx){ const p=ALL.find(x=>x.idx===prev.idx); if(p) focusCard(p,null); }
    else if(play[0]) focusCard(play[0], null);
  }catch(_){ if(play[0]) focusCard(play[0], null); }
}
boot().catch(e=>{ document.getElementById('hud-meta').textContent='desk quiet: '+e; });

/* LITHO DESK · nestgate globe rhythm */
async function lithoRhythm(){
  try{
    const [desks, pi] = await Promise.all([
      fetch('/api/desks',{cache:'no-store'}).then(r=>r.json()).catch(()=>({})),
      fetch('/api/pi',{cache:'no-store'}).then(r=>r.json()).catch(()=>({}))
    ]);
    const meta=document.getElementById('hud-meta');
    if(meta) meta.textContent = `LITHO DESK · IDE of HUD · π ${(pi.pi||3.14159).toFixed(5)} · ${pi.beats||0} beats · nestgate ${pi.fold_host||'OUT'}`;
    const work=document.getElementById('ov-work');
    const smell=document.getElementById('smell-body');
    if(desks && desks.thesis){
      const note=document.getElementById('work-dim');
      if(note) note.textContent = desks.thesis + ' · BLAKE3 ' + (desks.blake3_verified||424);
    }
    if(smell && pi.sun_song_hex){
      /* keep smell; append rhythm line into work-dim only */
    }
    const utc=document.getElementById('sn-utc');
    if(utc && pi.utc) utc.textContent = pi.utc;
    const hrt=document.getElementById('sn-heart');
    if(hrt && pi.beats) hrt.textContent = '♥ litho · '+pi.beats+' beats';
    try{ localStorage.setItem('litho-rhythm', JSON.stringify({beats:pi.beats,pi:pi.pi,sun:pi.sun_song_hex,ts:Date.now()})); }catch(_){}
  }catch(_){}
}
lithoRhythm(); setInterval(lithoRhythm, 5000);
