// ============================================================================
// HEX 333 — app.js — main controller: renders every screen, wires every
// action, owns the modal/toast system, and boots the whole app.
// ============================================================================

let AssistCtx = { equipment:null, goal:null };
let WorkoutsUI = { tab:'programs', cat:null, query:'', subfilter:'all' };
let ExercisesUI = { query:'', cat:'all', equipment:null };
let BuilderState = null;
let ProgressUI = { tab:'overview' };
let ExDetailUI = { tab:'overview' };

// ---------------------------------------------------------------------------
// UTIL
// ---------------------------------------------------------------------------
function $(id){ return document.getElementById(id); }
function esc(s){ return (s==null?'':String(s)).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function unitLabel(){ return Store.get().profile.unit === 'lb' ? 'LB' : 'KG'; }
function displayWeight(kgVal){
  const unit = Store.get().profile.unit;
  return unit==='lb' ? kgToLb(kgVal) : kgVal;
}

function youtubeSearchUrl(query){
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
}
function openYouTubeSearch(query){
  const url = youtubeSearchUrl(query);
  if (navigator.onLine === false){ toast('YouTube needs an internet connection','err'); return; }
  window.open(url, '_blank', 'noopener,noreferrer');
}
function youtubeButton(query, label){
  return `<button class="media-btn youtube-btn" data-action="open-youtube" data-query="${esc(query)}" aria-label="${esc(label||'Open YouTube')}" title="${esc(label||'Open YouTube')}">${svgIcon('youtube')}</button>`;
}

function toast(msg, type){
  const root = $('toast-root');
  const t = document.createElement('div');
  t.className = 'toast ' + (type||'ok');
  const iconName = type==='pr' ? 'trophy' : type==='err' ? 'close' : 'check';
  t.innerHTML = svgIcon(iconName) + `<span>${esc(msg)}</span>`;
  root.appendChild(t);
  setTimeout(()=>{ t.classList.add('leaving'); setTimeout(()=>t.remove(), 200); }, 2600);
}

let isClosingModal = false;

function closeModal(){
  if (isClosingModal) return;
  const modalRoot = $('modal-root');
  if (!modalRoot || !modalRoot.classList.contains('is-open')) return;
  
  isClosingModal = true;
  const scrim = $('modal-scrim');
  const sheet = modalRoot.querySelector('.sheet');
  
  if (scrim) scrim.classList.add('closing');
  if (sheet) sheet.classList.add('closing');
  
  setTimeout(()=>{
    modalRoot.classList.remove('is-open');
    if (scrim) scrim.classList.remove('closing');
    $('modal-sheet-wrap').innerHTML = '';
    isClosingModal = false;
  }, 140);
}

function openSheet(html, opts){
  opts = opts || {};
  isClosingModal = false;
  const wrap = $('modal-sheet-wrap');
  wrap.innerHTML = `<div class="sheet ${opts.center?'center':''}">${opts.center?'':'<div class="sheet-handle"></div>'}${html}</div>`;
  $('modal-root').classList.add('is-open');

  const sheet = wrap.querySelector('.sheet');
  if (sheet && !opts.center) {
    let startY = 0;
    let currentY = 0;
    let isDragging = false;
    const handle = sheet.querySelector('.sheet-handle') || sheet;

    const onTouchStart = (e) => {
      // Only drag if scrolled to the top or grabbing handle
      if (sheet.scrollTop <= 0 || e.target.classList.contains('sheet-handle')) {
        startY = e.touches[0].clientY;
        currentY = startY;
        isDragging = true;
        sheet.style.transition = 'none';
      }
    };

    const onTouchMove = (e) => {
      if (!isDragging) return;
      currentY = e.touches[0].clientY;
      const deltaY = currentY - startY;
      if (deltaY > 0) {
        if (e.cancelable) e.preventDefault();
        sheet.style.transform = `translateY(${deltaY}px)`;
      } else {
        sheet.style.transform = '';
      }
    };

    const onTouchEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      const deltaY = currentY - startY;
      sheet.style.transition = 'transform var(--dur-fast) var(--ease-out)';
      if (deltaY > 80) {
        closeModal();
      } else {
        sheet.style.transform = 'translateY(0)';
        setTimeout(() => { sheet.style.transition = ''; }, 150);
      }
    };

    handle.addEventListener('touchstart', onTouchStart, { passive: true });
    sheet.addEventListener('touchmove', onTouchMove, { passive: false });
    sheet.addEventListener('touchend', onTouchEnd, { passive: true });
  }
}

// ---------------------------------------------------------------------------
// NAV / FAB ICON INJECTION
// ---------------------------------------------------------------------------
function spawnHeart(x, y) {
  const heart = document.createElement('div');
  heart.className = 'glass-heart-particle';
  const swayX = (Math.random() * 50 - 25) + 'px';
  const swayXEnd = (Math.random() * 80 - 40) + 'px';
  heart.style.setProperty('--sway-x', swayX);
  heart.style.setProperty('--sway-x-end', swayXEnd);
  heart.style.left = (x - 7.5) + 'px';
  heart.style.top = (y - 7.5) + 'px';
  heart.innerHTML = `
    <svg viewBox="0 0 24 24" fill="rgba(255, 75, 152, 0.45)" stroke="rgba(255, 255, 255, 0.85)" stroke-width="1.5" style="width:100%;height:100%;">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
    </svg>
  `;
  document.body.appendChild(heart);
  heart.addEventListener('animationend', () => heart.remove());
}

let fabSavedPosition = null;

function setupDraggableFAB() {
  const fab = $('fab-assist');
  if (!fab) return;

  // Periodic heartbeat particles when visible & idle
  setInterval(() => {
    if (fab.style.display !== 'none') {
      const rect = fab.getBoundingClientRect();
      if (rect.width > 0) {
        spawnHeart(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }
  }, 2400);

  let isDragging = false;
  let startX = 0, startY = 0;
  let initialLeft = 0, initialTop = 0;
  let dragDistance = 0;
  let lastSpawnX = 0, lastSpawnY = 0;

  function getX(e) { return e.touches ? e.touches[0].clientX : e.clientX; }
  function getY(e) { return e.touches ? e.touches[0].clientY : e.clientY; }

  function onStart(e) {
    if (!e.touches && e.button !== 0) return;
    isDragging = true;
    startX = getX(e);
    startY = getY(e);

    const rect = fab.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;
    
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
    fab.style.left = initialLeft + 'px';
    fab.style.top = initialTop + 'px';
    fab.style.transition = 'none';

    dragDistance = 0;
    lastSpawnX = startX;
    lastSpawnY = startY;
  }

  function onMove(e) {
    if (!isDragging) return;
    const currentX = getX(e);
    const currentY = getY(e);
    
    const dx = currentX - startX;
    const dy = currentY - startY;
    
    dragDistance = Math.hypot(dx, dy);

    let newLeft = initialLeft + dx;
    let newTop = initialTop + dy;

    const padding = 12;
    const maxLeft = window.innerWidth - fab.offsetWidth - padding;
    const maxTop = window.innerHeight - fab.offsetHeight - padding;

    if (newLeft < padding) newLeft = padding;
    if (newLeft > maxLeft) newLeft = maxLeft;
    if (newTop < padding) newTop = padding;
    if (newTop > maxTop) newTop = maxTop;

    fab.style.left = newLeft + 'px';
    fab.style.top = newTop + 'px';

    // Particle emission while dragging
    const distFromLastSpawn = Math.hypot(currentX - lastSpawnX, currentY - lastSpawnY);
    if (distFromLastSpawn > 20) {
      const rect = fab.getBoundingClientRect();
      spawnHeart(rect.left + rect.width / 2, rect.top + rect.height / 2);
      lastSpawnX = currentX;
      lastSpawnY = currentY;
    }
  }

  function onEnd() {
    if (!isDragging) return;
    isDragging = false;

    // Trigger navigation on click/tap
    if (dragDistance < 6) {
      const rect = fab.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      for (let i = 0; i < 6; i++) {
        setTimeout(() => spawnHeart(cx, cy), i * 50);
      }
      Router.navigate('#/assist');
      return;
    }

    // Snap to nearest edge (left or right)
    const rect = fab.getBoundingClientRect();
    const fabWidth = fab.offsetWidth;
    const centerX = rect.left + fabWidth / 2;
    const padding = 14;

    let targetLeft = padding;
    if (centerX > window.innerWidth / 2) {
      targetLeft = window.innerWidth - fabWidth - padding;
    }

    const maxTop = window.innerHeight - fab.offsetHeight - padding;
    let targetTop = Math.max(padding, Math.min(rect.top, maxTop));

    fab.style.transition = 'left 320ms cubic-bezier(0.19, 1, 0.22, 1), top 320ms cubic-bezier(0.19, 1, 0.22, 1)';
    fab.style.left = targetLeft + 'px';
    fab.style.top = targetTop + 'px';

    fabSavedPosition = { left: targetLeft + 'px', top: targetTop + 'px' };
    
    setTimeout(() => {
      if (!isDragging) {
        fab.style.transition = '';
      }
    }, 350);
  }

  fab.addEventListener('mousedown', onStart);
  fab.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onEnd);
  window.addEventListener('touchend', onEnd);
}

function setupChrome(){
  const navIcons = { '/home':'home', '/workouts':'workouts', '/exercises':'exercises', '/progress':'progress', '/profile':'profile' };
  const navLabels = { '/home':'Home', '/workouts':'Workouts', '/exercises':'Exercises', '/progress':'Progress', '/profile':'Profile' };
  document.querySelectorAll('.navitem').forEach(el=>{
    const r = el.dataset.route;
    el.innerHTML = svgIcon(navIcons[r]) + `<span>${navLabels[r]}</span>`;
  });
  $('fab-btn-inner').innerHTML = botAvatarSVG();
  setupDraggableFAB();
  $('modal-scrim').addEventListener('click', closeModal);
  hideChrome();
}
function showChrome(){
  $('bottomnav').style.display = 'flex';
  const fab = $('fab-assist');
  fab.style.display = '';
  if (fabSavedPosition) {
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
    fab.style.left = fabSavedPosition.left;
    fab.style.top = fabSavedPosition.top;
  }
}
function hideChrome(){ $('bottomnav').style.display = 'none'; $('fab-assist').style.display = 'none'; }

// ---------------------------------------------------------------------------
// SPLASH → ONBOARDING / HOME
// ---------------------------------------------------------------------------
function bootSplash(){
  setTimeout(()=>{
    const d = Store.get();
    if (d.profile.onboarded){
      showScreen('screen-home');
      showChrome();
      Router.start();
    } else {
      showScreen('screen-onboard');
      setupOnboarding();
    }
  }, 1500);
}

const OB_GOALS = [
  {key:'muscle', label:'Muscle Gain', icon:'biceps'}, {key:'fatloss', label:'Fat Loss', icon:'flame'},
  {key:'strength', label:'Strength', icon:'barbell_eq'}, {key:'fitness', label:'Fitness', icon:'fullbody'},
  {key:'endurance', label:'Endurance', icon:'cardio'},
];
const OB_EXPERIENCE = [
  {key:'Beginner', label:'Beginner', icon:'star'}, {key:'Intermediate', label:'Intermediate', icon:'bolt'}, {key:'Advanced', label:'Advanced', icon:'trophy'},
];
const OB_EQUIPMENT = [
  {key:'Gym', label:'Full Gym', icon:'machine_eq'}, {key:'Dumbbells', label:'Dumbbells', icon:'dumbbell_eq'},
  {key:'Home', label:'Home Setup', icon:'bench_eq'}, {key:'Bodyweight', label:'Bodyweight', icon:'bodyweight_eq'},
];

function setupOnboarding(){
  const sel = { goal:null, experience:null, equipment:[] };
  const goalGrid = $('ob-goal'), expGrid = $('ob-experience'), eqGrid = $('ob-equipment');

  goalGrid.innerHTML = OB_GOALS.map(g=>`<button class="selectcard" data-k="${g.key}">${svgIcon(g.icon)}<span>${g.label}</span></button>`).join('');
  expGrid.innerHTML = OB_EXPERIENCE.map(g=>`<button class="selectcard" data-k="${g.key}">${svgIcon(g.icon)}<span>${g.label}</span></button>`).join('');
  eqGrid.innerHTML = OB_EQUIPMENT.map(g=>`<button class="selectcard" data-k="${g.key}">${svgIcon(g.icon)}<span>${g.label}</span></button>`).join('');

  goalGrid.querySelectorAll('.selectcard').forEach(b=> b.addEventListener('click', ()=>{
    goalGrid.querySelectorAll('.selectcard').forEach(x=>x.classList.remove('is-active'));
    b.classList.add('is-active'); sel.goal = b.dataset.k;
  }));
  expGrid.querySelectorAll('.selectcard').forEach(b=> b.addEventListener('click', ()=>{
    expGrid.querySelectorAll('.selectcard').forEach(x=>x.classList.remove('is-active'));
    b.classList.add('is-active'); sel.experience = b.dataset.k;
  }));
  eqGrid.querySelectorAll('.selectcard').forEach(b=> b.addEventListener('click', ()=>{
    b.classList.toggle('is-active');
    sel.equipment = [...eqGrid.querySelectorAll('.selectcard.is-active')].map(x=>x.dataset.k);
  }));

  function finish(skip){
    Store.set(d=>{
      d.profile.onboarded = true;
      if (!skip){
        d.profile.goal = sel.goal || '';
        d.profile.experience = sel.experience || '';
        d.profile.equipment = sel.equipment;
        d.profile.name = $('ob-name').value.trim() || d.profile.name;
      }
      if (!d.profile.name) d.profile.name = 'Athlete';
    });
    showScreen('screen-home');
    showChrome();
    Router.start();
    toast('Welcome to HEX 333');
  }
  $('ob-continue').onclick = ()=> finish(false);
  $('ob-skip-top').onclick = ()=> finish(true);
  $('ob-skip-bottom').onclick = ()=> finish(true);
}

// ---------------------------------------------------------------------------
// HOME
// ---------------------------------------------------------------------------
function pickTodayWorkout(){
  const d = Store.get();
  const dayKeys = ['sun','mon','tue','wed','thu','fri','sat'];
  const todayKey = dayKeys[new Date().getDay()];
  const plannedId = d.planner[todayKey];
  if (plannedId && WK_BY_ID[plannedId]) return WK_BY_ID[plannedId];
  const idx = new Date().getDate() % WORKOUTS.length;
  return WORKOUTS[idx];
}

function renderHome(){
  const d = Store.get();
  const stats = computeStats();
  const today = pickTodayWorkout();
  const initials = (d.profile.name||'A').slice(0,1).toUpperCase();
  const recentExIds = d.recentItems.exercises.slice(0,6);

  $('home-content').innerHTML = `
    <div class="home-header ref-topbar">
      <button class="iconbtn" data-action="open-quick-menu" aria-label="Open menu">${svgIcon('menu')}</button>
      <div class="home-brand"><span>HEX <b>333</b></span></div>
      <div class="home-actions">
        <button class="iconbtn" data-action="open-notifications" aria-label="Notifications">${svgIcon('bell')}</button>
        <div class="avatar" data-action="go-profile" aria-label="Profile">${initials}</div>
      </div>
    </div>
    <div class="greet-block">
      <div class="greet-eyebrow">${greetingForNow()}</div>
      <div class="greet-name">${esc(d.profile.name || 'Athlete')} 👋</div>
    </div>

    <div class="glass today-card card reference-card">
      <div class="today-copy">
        <div class="today-eyebrow">Today's Training</div>
        <div class="today-title">${esc(today.name)}</div>
        <div class="today-meta"><span><b>${today.exerciseCount}</b> Exercises</span><span><b>${today.minutes}</b> Min</span></div>
      </div>
      <div class="today-figure" aria-hidden="true">${hicon('fullbody',{size:'xl',accent:true})}</div>
      <div class="today-actions">
        <button class="btn btn-primary btn-block" data-action="start-workout" data-id="${today.id}">Start Workout ${svgIcon('chevron')}</button>
        ${youtubeButton(today.name + ' workout routine', 'Watch workout on YouTube')}
      </div>
    </div>

    <div class="qstats">
      <div class="glass qstat"><div class="n">${stats.currentStreak}</div><div class="l">🔥 Streak</div></div>
      <div class="glass qstat"><div class="n">${stats.totalWorkouts}</div><div class="l">🏋 Workouts</div></div>
      <div class="glass qstat"><div class="n">${Math.round(stats.totalMs/3600000)}H</div><div class="l">⏱ Training</div></div>
      <div class="glass qstat"><div class="n">${stats.prCount}</div><div class="l">🏆 PRs</div></div>
    </div>

    <div class="section-head ref-section"><h3>Workout Categories</h3><a href="#/workouts">All Workouts</a></div>
    <div class="cat-grid" style="margin-bottom:12px;">
      ${WORKOUT_CATEGORY_LIST.map(c=>{
        const count = workoutsByCategoryFlexible(c.key).length;
        return `<div class="glass cat-tile card-tap" data-action="filter-workout-cat" data-cat="${c.key}">
          ${hicon(c.icon)}
          <span>${c.label}</span>
          <div class="cat-count">${count} routines</div>
        </div>`;
      }).join('')}
    </div>

    <div class="section-head ref-section"><h3>Weekly Activity</h3><a href="#/progress">View all</a></div>
    ${weeklyActivityHTML()}
  `;
}
function qaItem(route, label, icon){
  return `<button class="glass qa-item card-tap" data-action="nav" data-route="${route}">${hicon(icon,{size:'sm'})}<span>${label}</span></button>`;
}
function programCardHTML(p){
  const icon = p.goal==='strength' ? 'barbell_eq' : p.goal==='fatloss' ? 'flame' : p.goal==='endurance' ? 'cardio' : 'biceps';
  return `<div class="program-card card-tap" data-action="open-program" data-id="${p.id}">
    <div class="pc-tag">FEATURED PROGRAM</div>
    <div class="pc-visual">${hicon(icon,{size:'lg',accent:false})}</div>
    <div class="pc-week">${p.weeks}</div><div class="pc-weeklabel">WEEKS</div>
    <h4>${esc(p.name).toUpperCase()}</h4>
  </div>`;
}
function weeklyActivityHTML(){
  const days=['M','T','W','T','F','S','S'];
  const history=Store.get().workoutHistory||[];
  const doneDays=new Set(history.map(h=>new Date(h.date).toDateString()));
  const now=new Date();
  const vals=days.map((_,i)=>{ const d=new Date(now); const day=(now.getDay()+6)%7; d.setDate(now.getDate()-day+i); return doneDays.has(d.toDateString()) ? 1 : 0; });
  const max=Math.max(1,...vals);
  return `<div class="weekly-card glass">${vals.map((v,i)=>`<div class="week-col"><div class="week-bar-track"><div class="week-bar" style="height:${v?Math.max(24,(v/max)*78):10}px"></div></div><span>${days[i]}</span></div>`).join('')}</div>`;
}
function exMiniWorkoutHTML(w){
  const cat = EX_BY_ID[w.exerciseIds[0]] ? EX_BY_ID[w.exerciseIds[0]].category : 'fullbody';
  return `<div class="glass exmini card-tap" data-action="open-workout" data-id="${w.id}">
    <div class="thumb">${hicon(CATEGORY_META[cat] ? CATEGORY_META[cat].icon : 'fullbody')}</div>
    <div class="body"><div class="name">${esc(w.name)}</div><div class="sub">${w.exerciseCount} ex · ${w.minutes} min</div><div class="mini-actions">${youtubeButton(w.name + ' workout routine', 'Watch workout on YouTube')}</div></div>
  </div>`;
}
function exMiniHTML(e){
  return `<div class="glass exmini card-tap" data-action="open-exercise" data-id="${e.id}">
    <div class="thumb">${hicon(CATEGORY_META[e.category]?CATEGORY_META[e.category].icon:'fullbody')}</div>
    <div class="body"><div class="name">${esc(e.name)}</div><div class="sub">${esc(e.primaryMuscle)}</div><div class="mini-actions">${youtubeButton(e.name + ' proper form tutorial', 'Watch exercise tutorial on YouTube')}</div></div>
  </div>`;
}

function openQuickMenu(){
  openSheet(`
    <div class="sheet-menu-head"><div><div class="eyebrow">HEX 333</div><h3 class="h-display" style="font-size:21px;margin-top:3px;">Quick menu</h3></div><button class="iconbtn" data-action="close-modal">${svgIcon('close')}</button></div>
    <div class="sheet-menu-grid">
      ${qaItem('workouts','Workouts','workouts')}
      ${qaItem('exercises','Exercises','exercises')}
      ${qaItem('progress','Progress','progress')}
      ${qaItem('assist','Gym Assist','sparkle')}
      ${qaItem('planner','Planner','calendar')}
      ${qaItem('profile','Profile','profile')}
    </div>
  `);
}

// ---------------------------------------------------------------------------
// WORKOUTS LIBRARY
// ---------------------------------------------------------------------------
function renderWorkouts(){
  const params = Router.params || {};
  if (params.tab) WorkoutsUI.tab = params.tab;
  if ('cat' in params) WorkoutsUI.cat = params.cat || null;

  const tab = WorkoutsUI.tab;
  const query = (WorkoutsUI.query || '').trim();
  const subfilter = WorkoutsUI.subfilter || 'all';
  let body = '';

  const catPillsHTML = `
    <div class="cat-pill-scroll">
      <button class="cat-pill ${!WorkoutsUI.cat ? 'is-active' : ''}" data-action="wk-cat-pill" data-cat="">
        ${svgIcon('workouts')} <span>All</span>
      </button>
      ${WORKOUT_CATEGORY_LIST.map(c => `
        <button class="cat-pill ${WorkoutsUI.cat === c.key ? 'is-active' : ''}" data-action="wk-cat-pill" data-cat="${c.key}">
          ${svgIcon(c.icon)} <span>${c.label}</span>
        </button>
      `).join('')}
    </div>
  `;

  if (WorkoutsUI.cat){
    const allCatWks = workoutsByCategoryFlexible(WorkoutsUI.cat);
    let filteredWks = allCatWks.filter(w => !query || w.name.toLowerCase().includes(query.toLowerCase()));
    filteredWks = filterWorkoutsBySubfilter(filteredWks, subfilter);

    const activeCatObj = WORKOUT_CATEGORY_LIST.find(c => c.key === WorkoutsUI.cat) || { key: WorkoutsUI.cat, label: WorkoutsUI.cat, icon: 'workouts', desc: 'Targeted workouts and routines' };
    const subfilters = [
      {key:'all', label:'All Workouts'},
      {key:'beginner', label:'Beginner'},
      {key:'intermediate', label:'Intermediate'},
      {key:'advanced', label:'Advanced'},
      {key:'dumbbell', label:'Dumbbell'},
      {key:'barbell', label:'Barbell'},
      {key:'bodyweight', label:'Bodyweight'}
    ];

    body = `
      ${catPillsHTML}
      <div class="cat-hero">
        <div class="cat-hero-top">
          <button class="cat-hero-back" data-action="clear-workout-cat">${svgIcon('back')} All Categories</button>
          <span class="cat-hero-count">${allCatWks.length} Routines</span>
        </div>
        <div class="cat-hero-main">
          <div class="hicon">${hicon(activeCatObj.icon)}</div>
          <div>
            <div class="cat-hero-title">${esc(activeCatObj.label)}</div>
            <div class="cat-hero-sub">${esc(activeCatObj.desc || 'Targeted training & muscle focus')}</div>
          </div>
        </div>
      </div>

      <div class="filter-chips-row">
        ${subfilters.map(sf => `
          <button class="filter-chip ${subfilter === sf.key ? 'is-active' : ''}" data-action="wk-subfilter" data-subfilter="${sf.key}">
            ${sf.label}
          </button>
        `).join('')}
      </div>

      <div class="page-pad stack" style="margin-top:6px;">
        ${filteredWks.map(workoutListRow).join('') || emptyRow('No workouts match the selected filters. Try another filter.')}
      </div>
    `;
  } else if (tab==='programs'){
    const filtered = searchWorkouts(query);
    body = `
      ${catPillsHTML}
      <div class="section-head" style="padding-top:0;"><h3>Categories</h3><a href="#/workouts?tab=quick">View all</a></div>
      <div class="cat-grid">${WORKOUT_CATEGORY_LIST.map(c=>{
        const count = workoutsByCategoryFlexible(c.key).length;
        return `<div class="glass cat-tile card-tap" data-action="filter-workout-cat" data-cat="${c.key}">
          ${hicon(c.icon)}
          <span>${c.label}</span>
          <div class="cat-count">${count} routines</div>
        </div>`;
      }).join('')}</div>

      <div class="section-head" style="margin-top:8px;"><h3>Featured Programs</h3><a href="#/workouts?tab=quick">Quick start</a></div>
      <div class="hscroll">${PROGRAMS.map(programCardHTML).join('')}</div>

      <div class="section-head"><h3>${query ? 'Search Results' : 'Popular Workouts'}</h3></div>
      <div class="page-pad stack">${filtered.slice(0,12).map(workoutListRow).join('') || emptyRow('No matching workouts. Try chest, back, legs or quick.')}</div>
    `;
  } else if (tab==='quick'){
    const quick = WORKOUTS.filter(w=>w.category==='quick' || w.minutes<=20).filter(w=>!query || w.name.toLowerCase().includes(query.toLowerCase()));
    body = `
      ${catPillsHTML}
      <div class="page-pad stack" style="padding-top:8px;">${quick.map(workoutListRow).join('') || emptyRow('No quick workouts match your search.')}</div>
    `;
  } else if (tab==='custom'){
    const d = Store.get();
    body = `
      ${catPillsHTML}
      <div class="page-pad" style="padding-top:10px;">
        <button class="btn btn-primary btn-block" data-action="nav" data-route="builder">${svgIcon('plus')} Create Workout</button>
      </div>
      <div class="page-pad stack" style="margin-top:12px;">
        ${d.customWorkouts.length ? d.customWorkouts.map(customWorkoutRow).join('') : emptyStateHTML('workouts','Create your first workout','Build a workout that fits you.', 'Create', 'nav', 'builder')}
      </div>`;
  }

  $('workouts-content').innerHTML = `
    <div class="topbar solid ref-topbar"><button class="iconbtn" data-action="open-quick-menu" aria-label="Open menu">${svgIcon('menu')}</button><div class="topbar-title">Workouts</div><button class="iconbtn" data-action="nav" data-route="exercises" aria-label="Search exercises">${svgIcon('search')}</button></div>
    <div class="page-pad workout-search-wrap"><div class="searchbar">${svgIcon('search')}<input id="wk-search-input" placeholder="Search workouts..." value="${esc(query)}"></div></div>
    ${WorkoutsUI.cat ? '' : `
    <div class="seg-tabs">
      <button class="seg-tab ${tab==='programs'?'is-active':''}" data-action="wk-tab" data-tab="programs">Programs</button>
      <button class="seg-tab ${tab==='quick'?'is-active':''}" data-action="wk-tab" data-tab="quick">Quick Workouts</button>
      <button class="seg-tab ${tab==='custom'?'is-active':''}" data-action="wk-tab" data-tab="custom">Custom</button>
    </div>`}
    ${body}
  `;
  const input = $('wk-search-input');
  if (input){
    input.addEventListener('input', ()=>{ WorkoutsUI.query=input.value; renderWorkouts(); const next=$('wk-search-input'); next.focus(); next.setSelectionRange(next.value.length,next.value.length); });
  }
}

function filterWorkoutsBySubfilter(wks, subfilter){
  if (!subfilter || subfilter === 'all') return wks;
  const sf = subfilter.toLowerCase();
  return wks.filter(w => {
    if (sf === 'beginner' || sf === 'intermediate' || sf === 'advanced') {
      return (w.difficulty || '').toLowerCase() === sf;
    }
    if (sf === 'dumbbell') {
      return (w.equipment || '').toLowerCase().includes('dumbbell') || w.name.toLowerCase().includes('dumbbell');
    }
    if (sf === 'barbell') {
      return (w.equipment || '').toLowerCase().includes('barbell') || w.name.toLowerCase().includes('barbell');
    }
    if (sf === 'bodyweight') {
      return (w.equipment || '').toLowerCase().includes('bodyweight') || w.name.toLowerCase().includes('no-equipment') || w.name.toLowerCase().includes('bodyweight');
    }
    return true;
  });
}

function workoutListRow(w){
  const cat = EX_BY_ID[w.exerciseIds[0]] ? EX_BY_ID[w.exerciseIds[0]].category : (w.category || 'fullbody');
  const exNames = (w.exerciseIds || []).slice(0, 3).map(id => EX_BY_ID[id]?.name).filter(Boolean);
  const diffClass = (w.difficulty || 'intermediate').toLowerCase();
  return `<div class="glass list-workout card-tap" data-action="open-workout" data-id="${w.id}">
    <div class="thumb">${hicon(CATEGORY_META[cat]?CATEGORY_META[cat].icon:'fullbody', {size:'sm'})}</div>
    <div class="info">
      <div class="name">${esc(w.name)}</div>
      <div class="meta">
        <span>${w.exerciseCount} exercises · ${w.minutes} min</span>
        <span class="pill-lvl ${diffClass}">${esc(w.difficulty)}</span>
      </div>
      ${exNames.length ? `<div class="workout-ex-preview">${esc(exNames.join(', '))}${w.exerciseIds.length > 3 ? '…' : ''}</div>` : ''}
    </div>
    <div class="row-actions">
      ${youtubeButton(w.name + ' workout routine', 'Watch workout on YouTube')}
      <button class="star-btn ${Store.isFavorite('workouts',w.id)?'is-fav':''}" data-action="toggle-fav-workout" data-id="${w.id}" aria-label="Favorite">${svgIcon('star')}</button>
    </div>
  </div>`;
}
function customWorkoutRow(w){
  return `<div class="glass list-workout card-tap" data-action="open-custom-workout" data-id="${w.id}">
    <div class="thumb">${hicon('workouts',{size:'sm'})}</div>
    <div class="info"><div class="name">${esc(w.name)}</div><div class="meta">${w.exercises.length} exercises</div></div>
    <div class="row-actions">
      ${youtubeButton(w.name + ' workout routine', 'Watch workout on YouTube')}
      <button class="iconbtn" data-action="delete-custom-workout" data-id="${w.id}" aria-label="Delete workout">${svgIcon('trash')}</button>
    </div>
  </div>`;
}
function splitRow(s){
  return `<div class="glass card">
    <div class="row"><div style="font-weight:700;font-size:14px;">${esc(s.name)}</div><span class="pill-tag muted">${s.days.length} DAY</span></div>
    <div class="chip-row" style="margin-top:10px;">${s.days.map(d=>`<span class="chip">${esc(d)}</span>`).join('')}</div>
  </div>`;
}

// ---------------------------------------------------------------------------
// WORKOUT DETAIL
// ---------------------------------------------------------------------------
function renderWorkoutDetail(){
  const id = Router.params.id;
  const isCustom = id && id.startsWith('c');
  const d = Store.get();
  const w = isCustom ? d.customWorkouts.find(x=>x.id===id) : WK_BY_ID[id];
  if (!w){ Router.navigate('#/workouts'); return; }
  Store.addRecent('workouts', id);

  const exIds = isCustom ? w.exercises.map(e=>e.exerciseId) : w.exerciseIds;
  const rows = exIds.map((exId,i)=>{
    const ex = EX_BY_ID[exId]; if (!ex) return '';
    return `<div class="glass builder-exrow card-tap" data-action="open-exercise" data-id="${ex.id}">
      <div class="hicon sm">${svgIcon(CATEGORY_META[ex.category]?CATEGORY_META[ex.category].icon:'fullbody')}</div>
      <div class="info"><div class="n">${i+1}. ${esc(ex.name)}</div><div class="s">${ex.sets} sets · ${ex.reps} reps</div></div>
      <div class="row-actions">${youtubeButton(ex.name + ' proper form tutorial', 'Watch exercise tutorial on YouTube')}${svgIcon('chevron')}</div>
    </div>`;
  }).join('');

  $('workout-detail-content').innerHTML = `
    <div class="topbar solid">
      <button class="iconbtn" data-action="back">${svgIcon('back')}</button>
      <div class="topbar-title">${esc(w.name)}</div>
      <button class="star-btn ${Store.isFavorite('workouts',id)?'is-fav':''} iconbtn" data-action="toggle-fav-workout" data-id="${id}">${svgIcon('star')}</button>
    </div>
    <div class="page-pad">
      <div class="glass card" style="margin-bottom:16px;">
        <div class="row"><span class="pill-tag">${w.difficulty||'All Levels'}</span><span class="text-3" style="font-size:12px;">${exIds.length} exercises · ${w.minutes||Math.round(exIds.length*5.5)} min</span></div>
        <p class="text-2" style="margin-top:10px;font-size:13px;">${esc(w.description||'A structured session built for this goal.')}</p>
        <div class="detail-media-actions">${youtubeButton(w.name + ' full workout routine', 'Watch this workout on YouTube')}</div>
      </div>
      <div class="stack">${rows}</div>
    </div>
    <div class="ex-actionbar">
      <button class="btn btn-primary btn-block" data-action="start-workout" data-id="${id}">${svgIcon('play')} Start Workout</button>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// EXERCISES LIBRARY
// ---------------------------------------------------------------------------
function renderExercises(){
  if (Router.params.cat) ExercisesUI.cat = Router.params.cat;
  if (Router.params.q) ExercisesUI.query = Router.params.q;

  const results = searchExercises(ExercisesUI.query, {category: ExercisesUI.cat, equipment: ExercisesUI.equipment});
  const cats = [{key:'all',label:'All'}].concat(Object.entries(CATEGORY_META).slice(0,6).map(([k,v])=>({key:k,label:v.label})));

  $('exercises-content').innerHTML = `
    <div class="topbar solid ref-topbar"><button class="iconbtn" data-action="back" aria-label="Back">${svgIcon('back')}</button><div class="topbar-title">Exercises</div><button class="iconbtn" data-action="open-muscle-finder" aria-label="Muscle finder">${svgIcon('filter')}</button></div>
    <div class="page-pad" style="margin-bottom:12px;">
      <div class="searchbar">
        ${svgIcon('search')}
        <input id="ex-search-input" placeholder="Search exercises..." value="${esc(ExercisesUI.query)}">
        <button class="iconbtn" style="width:32px;height:32px;" data-action="open-eq-filter">${svgIcon('filter')}</button>
      </div>
    </div>
    <div class="chip-row page-pad">
      ${cats.map(c=>`<button class="chip ${ExercisesUI.cat===c.key?'is-active':''}" data-action="ex-cat" data-cat="${c.key}">${c.label}</button>`).join('')}
    </div>
    <div class="page-pad" id="ex-results-wrap" style="margin-top:8px;">
      ${results.length ? results.map(exerciseRow).join('') : emptyStateHTML('search','No exercises found','Try a different search term or filter.', null,null,null)}
    </div>
  `;
  const input = $('ex-search-input');
  input.addEventListener('input', ()=>{ ExercisesUI.query = input.value; renderExerciseListOnly(); });
}
function renderExerciseListOnly(){
  const results = searchExercises(ExercisesUI.query, {category: ExercisesUI.cat, equipment: ExercisesUI.equipment});
  const wrap = $('ex-results-wrap');
  if (wrap) wrap.innerHTML = results.length ? results.map(exerciseRow).join('') : emptyStateHTML('search','No exercises found','Try a different search term or filter.', null,null,null);
}
function exerciseRow(e){
  return `<div class="list-exercise card-tap" data-action="open-exercise" data-id="${e.id}">
    <div class="thumb">${hicon(CATEGORY_META[e.category]?CATEGORY_META[e.category].icon:'fullbody',{size:'sm'})}</div>
    <div class="info"><div class="name">${esc(e.name)}</div><div class="meta">${esc(e.primaryMuscle)} · ${esc(e.equipment)}</div></div>
    <div class="row-actions">
      ${youtubeButton(e.name + ' proper form tutorial', 'Watch exercise tutorial on YouTube')}
      <button class="star-btn ${Store.isFavorite('exercises',e.id)?'is-fav':''}" data-action="toggle-fav-exercise" data-id="${e.id}" aria-label="Favorite">${svgIcon('star')}</button>
    </div>
  </div>`;
}

// ---- muscle finder modal ----
function openMuscleFinder(){
  const groups = [
    {key:'chest', x:150, y:95}, {key:'shoulders', x:90, y:80}, {key:'biceps', x:70, y:130},
    {key:'abs', x:150, y:150}, {key:'obliques', x:120, y:150}, {key:'quads', x:130, y:250},
    {key:'forearms', x:60, y:180}, {key:'glutes', x:150, y:225}, {key:'hamstrings', x:130, y:290},
    {key:'calves', x:130, y:340}, {key:'back', x:230, y:110}, {key:'triceps', x:230, y:130},
  ];
  openSheet(`
    <h3 class="h-display" style="font-size:18px;margin-bottom:4px;">Muscle Finder</h3>
    <p class="text-2" style="font-size:12.5px;margin-bottom:14px;">Tap a muscle to see matching exercises.</p>
    <div style="display:flex;justify-content:center;">
      <svg viewBox="0 0 300 380" width="220" style="overflow:visible;">
        <ellipse cx="150" cy="30" rx="24" ry="26" fill="var(--surface-3)"/>
        <path d="M110 55 q40 -15 80 0 l14 90 q-54 24 -108 0 Z" fill="var(--surface-2)" stroke="var(--hairline)"/>
        <path d="M100 60 q-30 10 -34 70 l16 60 q14 -6 20 -40 Z" fill="var(--surface-2)" stroke="var(--hairline)"/>
        <path d="M200 60 q30 10 34 70 l-16 60 q-14 -6 -20 -40 Z" fill="var(--surface-2)" stroke="var(--hairline)"/>
        <path d="M120 150 q30 10 60 0 l6 100 q-36 14 -72 0 Z" fill="var(--surface-2)" stroke="var(--hairline)"/>
        <path d="M118 250 q16 6 30 6 l-4 110 q-18 4 -30 -2 Z" fill="var(--surface-2)" stroke="var(--hairline)"/>
        <path d="M182 250 q-16 6 -30 6 l4 110 q18 4 30 -2 Z" fill="var(--surface-2)" stroke="var(--hairline)"/>
        ${groups.map(g=>`<circle data-action="finder-pick" data-key="${g.key}" cx="${g.x+0.1}" cy="${g.y+0.1}" r="16" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4" style="cursor:pointer;"/>`).join('')}
      </svg>
    </div>
    <div class="chip-row" style="margin-top:16px;justify-content:center;flex-wrap:wrap;">
      ${groups.map(g=>`<button class="chip" data-action="finder-pick" data-key="${g.key}">${g.key.charAt(0).toUpperCase()+g.key.slice(1)}</button>`).join('')}
    </div>
    <div id="finder-results" class="stack" style="margin-top:16px;"></div>
  `);
}
function finderPick(key){
  const results = exercisesByMuscleGroup(key).slice(0,8);
  $('finder-results').innerHTML = `<div class="eyebrow" style="margin-bottom:6px;">${key.toUpperCase()} EXERCISES</div>` +
    results.map(e=>`<div class="glass list-exercise card-tap" style="border-radius:14px;" data-action="open-exercise-from-modal" data-id="${e.id}">
      <div class="thumb">${hicon(CATEGORY_META[e.category]?CATEGORY_META[e.category].icon:'fullbody',{size:'sm'})}</div>
      <div class="info"><div class="name">${esc(e.name)}</div><div class="meta">${esc(e.equipment)}</div></div>
    </div>`).join('');
}

// ---------------------------------------------------------------------------
// EXERCISE DETAIL
// ---------------------------------------------------------------------------
function renderExerciseDetail(){
  const e = EX_BY_ID[Router.params.id];
  if (!e){ Router.navigate('#/exercises'); return; }
  Store.addRecent('exercises', e.id);
  ExDetailUI.tab = 'overview';
  paintExerciseDetail(e);
}
function paintExerciseDetail(e){
  const pr = Store.get().personalRecords[e.id];
  const lastSets = lastLoggedSetsFor(e.id);
  const alts = e.alternativeIds.map(id=>EX_BY_ID[id]).filter(Boolean);

  const tabs = ['overview','how to','muscles','tips'];
  const tabBody = {
    overview: `
      <div class="ex-quickstats">
        <div class="glass ex-quickstat"><div class="n">${e.sets}</div><div class="l">Sets</div></div>
        <div class="glass ex-quickstat"><div class="n">${e.reps}</div><div class="l">Reps</div></div>
        <div class="glass ex-quickstat"><div class="n">${e.rest}s</div><div class="l">Rest</div></div>
      </div>
      ${lastSets.length ? `<div class="glass prev-perf" style="margin:0 0 16px;"><div class="l">Last Session</div><div class="rows" style="flex-direction:column;gap:4px;">${lastSets.map(s=>`<div>${displayWeight(s.weight)} ${unitLabel()} × ${s.reps}</div>`).join('')}</div></div>` : ''}
      ${pr ? `<div class="glass card" style="margin-bottom:16px;display:flex;align-items:center;gap:12px;">${hicon('trophy',{size:'sm',accent:true})}<div><div style="font-size:11px;color:var(--text-3);">PERSONAL RECORD</div><div style="font-weight:700;">${displayWeight(pr.weight)} ${unitLabel()} × ${pr.reps}</div></div></div>` : ''}
      <div class="eyebrow" style="margin-bottom:10px;">MOVEMENT TYPE</div>
      <p class="text-2" style="font-size:13.5px;line-height:1.6;">${e.movementType.charAt(0).toUpperCase()+e.movementType.slice(1)} pattern using ${e.equipment.toLowerCase()}, targeting the ${e.primaryMuscle.toLowerCase()}.</p>
    `,
    'how to': e.instructions.map((s,i)=>`<div class="instr-step"><div class="num">${i+1}</div><p>${esc(s)}</p></div>`).join(''),
    muscles: `
      <div class="eyebrow" style="margin-bottom:8px;">PRIMARY</div>
      <span class="pill-tag" style="margin-bottom:16px;display:inline-block;">${esc(e.primaryMuscle)}</span>
      ${e.secondaryMuscles.length ? `<div class="eyebrow" style="margin:12px 0 8px;">SECONDARY</div><div style="display:flex;gap:8px;flex-wrap:wrap;">${e.secondaryMuscles.map(m=>`<span class="pill-tag muted">${esc(m)}</span>`).join('')}</div>` : '<p class="text-2" style="font-size:13px;">No secondary muscles logged.</p>'}
    `,
    tips: `
      <div class="eyebrow" style="margin-bottom:8px;">FORM TIPS</div>
      <div class="stack" style="margin-bottom:18px;">${e.tips.map(t=>`<div class="glass card" style="padding:12px 14px;font-size:13px;color:var(--text-2);">${esc(t)}</div>`).join('')}</div>
      <div class="eyebrow" style="margin-bottom:8px;">COMMON MISTAKES</div>
      <div class="stack">${e.commonMistakes.map(t=>`<div class="glass card" style="padding:12px 14px;font-size:13px;color:var(--text-2);border-color:rgba(255,77,94,0.25);">${esc(t)}</div>`).join('')}</div>
    `,
  };

  $('exercise-detail-content').innerHTML = `
    <div class="ex-hero">
      <div class="ex-hero-top">
        <button class="iconbtn" data-action="back">${svgIcon('back')}</button>
        <div style="display:flex;gap:8px;">
          ${youtubeButton(e.name + ' proper form tutorial', 'Watch exercise tutorial on YouTube')}
          <button class="iconbtn star-btn ${Store.isFavorite('exercises',e.id)?'is-fav':''}" data-action="toggle-fav-exercise" data-id="${e.id}">${svgIcon('star')}</button>
        </div>
      </div>
      ${hicon(CATEGORY_META[e.category]?CATEGORY_META[e.category].icon:'fullbody',{size:'xl',accent:true})}
    </div>
    <div class="ex-sheet">
      <div class="ex-title">${esc(e.name)}</div>
      <div class="ex-tags">
        <span class="pill-tag">${esc(e.category)}</span>
        <span class="pill-tag muted">${esc(e.equipment)}</span>
        <span class="pill-tag muted">${esc(e.difficulty)}</span>
      </div>
      <div class="ex-tabs">${tabs.map(t=>`<button class="ex-tab ${ExDetailUI.tab===t?'is-active':''}" data-action="ex-tab" data-tab="${t}">${t.toUpperCase()}</button>`).join('')}</div>
      <div id="ex-tab-body">${tabBody[ExDetailUI.tab]}</div>

      ${alts.length ? `
      <div class="eyebrow" style="margin:22px 0 10px;">NEED AN ALTERNATIVE?</div>
      <div class="hscroll" style="padding:0 0 6px;margin:0 -18px;padding-left:18px;">
        ${alts.map(a=>`<div class="glass altchip card-tap" data-action="open-exercise" data-id="${a.id}"><div class="n">${esc(a.name)}</div></div>`).join('')}
      </div>` : ''}
    </div>
    <div class="ex-actionbar">
      <button class="btn btn-ghost btn-icon" data-action="add-to-workout" data-id="${e.id}">${svgIcon('plus')}</button>
      ${youtubeButton(e.name + ' proper form tutorial', 'Watch exercise tutorial on YouTube')}
      <button class="btn btn-primary btn-block" data-action="start-single-exercise" data-id="${e.id}">Start ${svgIcon('chevron')}</button>
    </div>
  `;
  window._exDetailTabBody = tabBody;
}

// ---------------------------------------------------------------------------
// WORKOUT PLAYER
// ---------------------------------------------------------------------------
function startWorkoutFlow(id){
  const d = Store.get();
  const w = id.startsWith('c') ? d.customWorkouts.find(x=>x.id===id) : WK_BY_ID[id];
  if (!w){ toast('Workout not found','err'); return; }
  const normalized = id.startsWith('c') ? { id:w.id, name:w.name, exerciseIds:w.exercises.map(e=>e.exerciseId) } : w;
  Player.buildFromWorkout(normalized);
  WorkoutTimer.start(()=> updatePlayerFooterTime());
  hideChrome();
  showScreen('screen-player');
  renderPlayer();
}
function startSingleExercise(exId){
  const ex = EX_BY_ID[exId];
  Player.buildFromGenerated({ name: ex.name, exercises:[ex] });
  WorkoutTimer.start(()=> updatePlayerFooterTime());
  hideChrome();
  showScreen('screen-player');
  renderPlayer();
}
function startGeneratedWorkout(gen){
  Player.buildFromGenerated(gen);
  WorkoutTimer.start(()=> updatePlayerFooterTime());
  hideChrome();
  showScreen('screen-player');
  renderPlayer();
}

function renderPlayer(){
  const s = Player.session;
  if (!s){ Router.navigate('#/home'); return; }
  const ex = Player.current();
  const total = s.exercises.length;
  const doneCount = s.exercises.filter(e=>e.loggedSets.length>=e.plannedSets).length;
  const exCat = EX_BY_ID[ex.exerciseId] ? EX_BY_ID[ex.exerciseId].category : 'fullbody';

  $('player-content').innerHTML = `
    <div class="player-top">
      <button class="iconbtn" data-action="exit-player">${svgIcon('close')}</button>
      <div class="player-title"><div class="n">${esc(s.workoutName).toUpperCase()}</div><div class="s">${s.exIndex+1} / ${total}</div></div>
      <button class="iconbtn" data-action="player-menu">${svgIcon('menu')}</button>
    </div>
    <div class="player-progress"><div class="progress-bar"><div style="width:${Math.round((doneCount/total)*100)}%"></div></div></div>

    <div class="player-hero">${hicon(CATEGORY_META[exCat]?CATEGORY_META[exCat].icon:'fullbody', {size:'xl', accent:true})}</div>
    <div class="player-name">${esc(ex.name)}</div>
    <div class="player-setrow">SET <span class="player-set-badge">${ex.loggedSets.length+1}</span> / ${ex.plannedSets} · TARGET ${ex.repsTarget} REPS</div>

    ${ex.lastSessionSets.length ? `<div class="glass prev-perf"><div class="l">Last Session</div><div class="rows">${ex.lastSessionSets.slice(0,3).map(st=>`<span>${displayWeight(st.weight)}${unitLabel()}×${st.reps}</span>`).join(' ')}</div></div>` : ''}

    <div class="player-inputs">
      <div class="player-input-col">
        <div class="stepper">
          <button class="stepbtn" data-action="player-weight-dec">−</button>
          <div><div class="stepval" id="player-weight-val">${displayWeight(ex.currentWeight)}</div><div class="stepunit">${unitLabel()}</div></div>
          <button class="stepbtn" data-action="player-weight-inc">+</button>
        </div>
      </div>
      <div class="player-input-col">
        <div class="stepper">
          <button class="stepbtn" data-action="player-reps-dec">−</button>
          <div><div class="stepval" id="player-reps-val">${ex.currentReps}</div><div class="stepunit">REPS</div></div>
          <button class="stepbtn" data-action="player-reps-inc">+</button>
        </div>
      </div>
    </div>

    <div class="player-actions">
      <button class="btn btn-primary btn-block" data-action="complete-set">${svgIcon('check')} Complete Set</button>
    </div>
    <div class="player-navrow">
      <button class="btn btn-dark btn-block" data-action="prev-exercise" ${s.exIndex===0?'disabled':''}>${svgIcon('skipback')} Previous</button>
      <button class="btn btn-dark btn-block" data-action="next-exercise-skip">Next Exercise ${svgIcon('skipfwd')}</button>
    </div>

    <div class="player-footer">
      <div class="glass fstat"><div class="n" id="player-time">00:00</div><div class="l">Workout Time</div></div>
      <div class="glass fstat"><div class="n">${ex.plannedSets - ex.loggedSets.length}</div><div class="l">Sets Remaining</div></div>
    </div>
  `;
}
function updatePlayerFooterTime(){
  const el = $('player-time');
  if (el) el.textContent = fmtClock(WorkoutTimer.elapsedMs()/1000);
}

function onCompleteSet(){
  Player.logCurrentSet();
  const ex = Player.current();
  if (Player.hasMoreSetsInExercise()){
    goToRest(ex.restSeconds, ()=>{ renderPlayer(); showScreen('screen-player'); });
  } else if (!Player.isLastExercise()){
    Player.nextExercise();
    goToRest(ex.restSeconds, ()=>{ renderPlayer(); showScreen('screen-player'); });
  } else {
    finishWorkout();
  }
}
function goToRest(seconds, onDone){
  showScreen('screen-rest');
  renderRest(seconds, onDone);
}
function renderRest(seconds, onDone){
  const s = Player.session;
  const nextEx = Player.current();
  const nextCat = EX_BY_ID[nextEx.exerciseId] ? EX_BY_ID[nextEx.exerciseId].category : 'fullbody';
  $('rest-content').innerHTML = `
    <div class="rest-top">
      <button class="iconbtn" data-action="rest-skip">${svgIcon('close')}</button>
      <button class="text-2" style="font-size:13px;font-weight:700;" data-action="rest-skip">Skip</button>
    </div>
    <div class="rest-label">REST</div>
    <div class="ring-wrap">
      <svg viewBox="0 0 260 260"><circle class="ring-track" cx="130" cy="130" r="110"/><circle class="ring-progress" id="rest-ring" cx="130" cy="130" r="110" stroke-dasharray="${2*Math.PI*110}" stroke-dashoffset="0"/></svg>
      <div class="ring-center"><div class="ring-time" id="rest-clock">${fmtClock(seconds)}</div></div>
    </div>
    <button class="btn btn-ghost rest-addbtn" data-action="rest-add30">+ 30 sec</button>
    <button class="btn btn-dark" style="margin-top:12px;" data-action="rest-pause" id="rest-pause-btn">${svgIcon('pause')} Pause</button>
    <div class="glass rest-upnext card-tap" data-action="noop">
      ${hicon(CATEGORY_META[nextCat]?CATEGORY_META[nextCat].icon:'fullbody',{size:'sm'})}
      <div><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;">Up Next</div><div style="font-weight:700;font-size:13.5px;">${esc(nextEx.name)}</div><div style="font-size:11.5px;color:var(--text-3);">Set ${s.exercises[s.exIndex].loggedSets.length+1} of ${nextEx.plannedSets}</div></div>
    </div>
  `;
  const circumference = 2*Math.PI*110;
  RestTimer.start(seconds,
    (remaining,total)=>{
      $('rest-clock').textContent = fmtClock(remaining);
      const ring = $('rest-ring');
      if (ring) ring.style.strokeDashoffset = circumference * (1 - remaining/total);
    },
    ()=>{ onDone(); }
  );
}

function finishWorkout(){
  RestTimer.stop();
  const summary = Player.finish();
  showScreen('screen-player');
  renderWorkoutSummary(summary);
}
function renderWorkoutSummary(sum){
  const s = Player.session;
  openSheet(`
    <div class="sheet-center" style="flex-direction:column;padding:10px 4px 4px;">
      ${hicon('trophy',{size:'xl',accent:true})}
      <h2 class="h-display" style="font-size:22px;margin:16px 0 4px;">Workout Complete</h2>
      <p class="text-2" style="font-size:13px;">${esc(s.workoutName)}</p>
    </div>
    <div class="grid3" style="margin:20px 0;">
      <div class="glass stat-hero"><div class="n">${Math.round(sum.durationMs/60000)}</div><div class="l">Min</div></div>
      <div class="glass stat-hero"><div class="n">${sum.setsCount}</div><div class="l">Sets</div></div>
      <div class="glass stat-hero"><div class="n">${sum.volume}</div><div class="l">${unitLabel()} Volume</div></div>
    </div>
    ${sum.newPRs.length ? `<div class="glass card" style="margin-bottom:14px;border-color:rgba(255,200,87,0.4);">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">${hicon('trophy',{size:'sm',accent:true})}<b>New Personal Record${sum.newPRs.length>1?'s':''}!</b></div>
      ${sum.newPRs.map(pr=>`<div class="row" style="font-size:13px;padding:4px 0;"><span>${esc(pr.name)}</span><span class="stat-num accent-text">${displayWeight(pr.weight)} ${unitLabel()}</span></div>`).join('')}
    </div>` : ''}
    <div class="row" style="margin-bottom:20px;"><span class="text-2" style="font-size:13px;">🔥 Streak</span><b>${sum.streak} days</b></div>
    <button class="btn btn-primary btn-block" data-action="close-summary">Done</button>
  `, {center:true});
}

// ---------------------------------------------------------------------------
// PROGRESS
// ---------------------------------------------------------------------------
function renderProgress(){
  if (Router.params.tab) ProgressUI.tab = Router.params.tab;
  const tab = ProgressUI.tab;
  const stats = computeStats();
  const tabs = [['overview','Overview'],['history','History'],['prs','PRs'],['achievements','Achievements']];

  let body = '';
  if (tab==='overview'){
    const week = weeklyBarData();
    const maxW = Math.max(1, ...week.map(x=>x.value));
    const cal = calendarMonth(new Date().getFullYear(), new Date().getMonth());
    body = `
      <div class="stat-hero-grid">
        <div class="glass stat-hero"><div class="n">${stats.totalWorkouts}</div><div class="l">Workouts</div></div>
        <div class="glass stat-hero"><div class="n">${fmtDuration(stats.totalMs)}</div><div class="l">Duration</div></div>
        <div class="glass stat-hero"><div class="n">${stats.totalVolume}</div><div class="l">Volume ${unitLabel()}</div></div>
      </div>
      <div class="page-pad">
        <div class="glass chart-card" style="margin-bottom:14px;">
          <div class="row"><b style="font-size:13.5px;">Workouts This Week</b></div>
          <div class="bars" style="margin-top:10px;">${week.map(b=>`<div class="bar" style="height:${Math.max(6,(b.value/maxW)*100)}%;" title="${b.value}"></div>`).join('')}</div>
          <div class="row" style="margin-top:6px;">${week.map(b=>`<span class="text-3" style="font-size:9.5px;flex:1;text-align:center;">${b.label}</span>`).join('')}</div>
        </div>
        <div class="glass chart-card" style="margin-bottom:14px;">
          <div class="row"><b style="font-size:13.5px;">This Month</b></div>
          <div class="cal-wk" style="display:grid;grid-template-columns:repeat(7,1fr);margin-top:10px;">${['M','T','W','T','F','S','S'].map(d=>`<div>${d}</div>`).join('')}</div>
          <div class="calendar-grid" style="padding:0;">${cal.map(c=> c? `<div class="cal-day ${c.done?'done':''} ${c.isToday?'today':''}">${c.day}</div>` : `<div></div>`).join('')}</div>
        </div>
        <div class="glass card">
          <b style="font-size:13.5px;">Most Trained</b>
          <div class="row" style="margin-top:10px;">
            ${hicon(stats.mostTrained&&CATEGORY_META[stats.mostTrained]?CATEGORY_META[stats.mostTrained].icon:'fullbody',{size:'sm',accent:true})}
            <span class="text-2" style="flex:1;margin-left:10px;">${stats.mostTrained ? CATEGORY_META[stats.mostTrained].label : 'No data yet'}</span>
          </div>
        </div>
      </div>
    `;
  } else if (tab==='history'){
    const d = Store.get();
    body = `<div class="page-pad">${d.workoutHistory.length ? d.workoutHistory.map(historyRow).join('') : emptyStateHTML('clock','Your journey starts here','Complete your first workout.', 'Start Workout','nav','workouts')}</div>`;
  } else if (tab==='prs'){
    const d = Store.get();
    const prs = Object.entries(d.personalRecords);
    body = `<div class="page-pad stack">${prs.length ? prs.map(pr=>`
      <div class="glass pr-row"><div class="ex">${esc(pr[1].exerciseName||(EX_BY_ID[pr[0]]?EX_BY_ID[pr[0]].name:'Exercise'))}</div><div class="val">${displayWeight(pr[1].weight)} ${unitLabel()} × ${pr[1].reps}</div></div>
    `).join('') : emptyStateHTML('trophy','No PRs yet','Complete workouts to start setting records.', null,null,null)}</div>`;
  } else if (tab==='achievements'){
    const d = Store.get();
    body = `<div class="ach-grid">${ACHIEVEMENTS.map(a=>{
      const unlocked = d.achievements.unlocked.includes(a.id);
      return `<div class="glass ach-card ${unlocked?'':'locked'}">${hicon(a.icon,{accent:unlocked})}<span>${esc(a.name)}</span></div>`;
    }).join('')}</div>`;
  }

  $('progress-content').innerHTML = `
    <div class="topbar solid"><div class="topbar-title">Progress</div><button class="iconbtn" data-action="noop">${svgIcon('calendar')}</button></div>
    <div class="pg-tabs">${tabs.map(t=>`<button class="chip ${tab===t[0]?'is-active':''}" data-action="pg-tab" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
    ${body}
  `;
}
function historyRow(h){
  const dt = new Date(h.date);
  return `<div class="hist-row card-tap" data-action="open-history-item" data-id="${h.id}">
    <div class="hist-date"><div class="d">${dt.getDate()}</div><div class="m">${dt.toLocaleString('en',{month:'short'}).toUpperCase()}</div></div>
    <div style="flex:1;"><div style="font-weight:700;font-size:13.5px;">${esc(h.workoutName)}</div><div style="font-size:11.5px;color:var(--text-3);">${h.exerciseCount} ex · ${h.setsCount} sets · ${Math.round((h.durationMs||0)/60000)} min</div></div>
    <div class="stat-num text-2" style="font-size:12px;">${h.volume} ${unitLabel()}</div>
  </div>`;
}

// ---------------------------------------------------------------------------
// PROFILE / SETTINGS
// ---------------------------------------------------------------------------
function renderProfile(){
  const d = Store.get();
  const p = d.profile;
  const pwaHTML = window.deferredInstallPrompt ? `<div class="settings-group glass"><div class="settings-row card-tap" style="border-color:var(--accent);" data-action="install-pwa"><div class="lbl" style="color:var(--accent);">${svgIcon('sparkle')} Add to Home Screen (Install App)</div></div></div>` : '';

  $('profile-content').innerHTML = `
    <div class="profile-head">
      <div class="avatar profile-avatar" style="font-size:26px;">${(p.name||'A').slice(0,1).toUpperCase()}</div>
      <div class="profile-name">${esc(p.name||'Athlete')}</div>
      <div class="profile-tags">
        ${p.goal ? `<span class="pill-tag">${esc(GOAL_META[p.goal]?GOAL_META[p.goal].label:p.goal)}</span>`:''}
        ${p.experience ? `<span class="pill-tag muted">${esc(p.experience)}</span>`:''}
      </div>
    </div>

    ${pwaHTML}

    <div class="settings-group glass">
      <div class="settings-row card-tap" data-action="edit-name"><div class="lbl">${svgIcon('profile')} Name</div><span class="text-3">${esc(p.name)||'Set name'}</span></div>
      <div class="settings-row card-tap" data-action="edit-goal"><div class="lbl">${svgIcon('target')} Goal</div><span class="text-3">${p.goal?GOAL_META[p.goal].label:'Not set'}</span></div>
      <div class="settings-row card-tap" data-action="edit-experience"><div class="lbl">${svgIcon('star')} Experience</div><span class="text-3">${p.experience||'Not set'}</span></div>
      <div class="settings-row card-tap" data-action="edit-equipment"><div class="lbl">${svgIcon('machine_eq')} Equipment</div><span class="text-3">${(p.equipment||[]).join(', ')||'Not set'}</span></div>
    </div>

    <div class="settings-group glass">
      <div class="settings-row"><div class="lbl">${svgIcon('barbell_eq')} Units</div>
        <div class="unit-switch"><button data-action="set-unit" data-u="kg" class="${p.unit==='kg'?'is-active':''}">KG</button><button data-action="set-unit" data-u="lb" class="${p.unit==='lb'?'is-active':''}">LB</button></div>
      </div>
      <div class="settings-row"><div class="lbl">${svgIcon('sparkle')} Theme</div>
        <div class="theme-row">${THEMES.map(t=>`<button class="theme-dot ${p.theme===t.key?'is-active':''}" style="background:${t.swatch}" data-action="set-theme" data-t="${t.key}"></button>`).join('')}</div>
      </div>
    </div>

    <div class="settings-group glass">
      <div class="settings-row card-tap" data-action="nav" data-route="favorites"><div class="lbl">${svgIcon('star')} Favorites</div>${svgIcon('chevron')}</div>
      <div class="settings-row card-tap" data-action="nav" data-route="history"><div class="lbl">${svgIcon('clock')} History</div>${svgIcon('chevron')}</div>
      <div class="settings-row card-tap" data-action="nav" data-route="achievements"><div class="lbl">${svgIcon('trophy')} Achievements</div>${svgIcon('chevron')}</div>
      <div class="settings-row card-tap" data-action="open-planner"><div class="lbl">${svgIcon('calendar')} Weekly Planner</div>${svgIcon('chevron')}</div>
      <div class="settings-row card-tap" data-action="open-notes"><div class="lbl">${svgIcon('note')} Notes</div>${svgIcon('chevron')}</div>
    </div>

    <div class="settings-group glass">
      <div class="settings-row card-tap" data-action="do-export"><div class="lbl">${svgIcon('download')} Export My Data</div></div>
      <div class="settings-row card-tap" data-action="do-import"><div class="lbl">${svgIcon('share')} Import Data</div></div>
      <input type="file" id="import-file-input" accept="application/json" style="display:none;">
      <div class="settings-row card-tap" data-action="confirm-clear-data"><div class="lbl" style="color:var(--danger);">${svgIcon('trash')} Clear All Data</div></div>
    </div>

    <div class="page-pad text-3" style="font-size:11px;text-align:center;padding-top:6px;">HEX 333 · 100% on-device · No account, no server</div>
  `;
  $('import-file-input').addEventListener('change', (e)=>{
    const f = e.target.files[0]; if (!f) return;
    importAllData(f, (res)=>{
      if (res.ok){ toast('Data imported'); renderProfile(); }
      else toast(res.error,'err');
    });
  });
}

// ---------------------------------------------------------------------------
// GYM ASSIST
// ---------------------------------------------------------------------------
let AssistThread = [];
let AssistSource = 'local';

function renderAssist(){
  $('assist-content').innerHTML = `
    <div class="assist-top">
      <button class="iconbtn" data-action="back">${svgIcon('back')}</button>
      <div class="topbar-title" style="display:flex;align-items:center;gap:8px;">${svgIcon('bot')} Gym Assist</div>
      <button class="iconbtn" data-action="assist-clear">${svgIcon('close')}</button>
    </div>
    ${AssistThread.length===0 ? `
    <div class="assist-intro">
      <div class="assist-bot-hero">
        <div class="assist-bot-rings">
          <div class="assist-orbit-1"></div>
          <div class="assist-orbit-2"></div>
        </div>
        ${botAvatarSVG({cls:'hero-size'})}
      </div>
      <h2>HEX AI ASSISTANT</h2>
      <p>Ask about workouts, form cues, routines or nutrition.</p>
    </div>
    <div class="section-head" style="padding-top:0;"><h3 style="font-size:12px;letter-spacing:0.06em;">POPULAR QUESTIONS</h3></div>
    <div class="suggest-grid">${ASSIST_SUGGESTIONS.map(s=>`<button class="glass suggest-item card-tap" data-action="assist-suggest" data-q="${esc(s.q)}">${hicon(s.icon,{size:'sm'})}<span>${esc(s.q)}</span></button>`).join('')}</div>
    ` : `<div class="assist-thread" id="assist-thread">${AssistThread.map(assistMsgHTML).join('')}</div>`}

    <div class="assist-source-toggle">
      <button class="glass src-btn ${AssistSource==='local'?'is-active':''}" data-action="assist-source" data-src="local">${svgIcon('sparkle')} HEX 333</button>
      <button class="glass src-btn ${AssistSource==='google'?'is-active':''}" data-action="assist-source" data-src="google">${svgIcon('google')} Google Search</button>
    </div>
    <div class="assist-inputbar">
      <input class="assist-input" id="assist-input" placeholder="Ask anything...">
      <button class="iconbtn" data-action="assist-mic">${svgIcon('mic')}</button>
      <button class="fab-btn" style="width:46px;height:46px;" data-action="assist-send">${svgIcon('send')}</button>
    </div>
  `;
  const input = $('assist-input');
  if (input){
    input.addEventListener('keydown', e=>{ if (e.key==='Enter') assistSend(); });
  }
  const thread = $('assist-thread');
  if (thread) thread.scrollTop = thread.scrollHeight;
}
function assistMsgHTML(m){
  if (m.role==='user') return `<div class="msg user">${esc(m.text)}</div>`;
  let extra = '';
  if (m.workout){
    extra = `<div class="glass gen-workout-card">${m.workout.exercises.map(ex=>`<div class="gw-item"><span>${esc(ex.name)}</span><span class="text-3">${ex.sets}×${ex.reps}</span></div>`).join('')}
      <div class="generated-actions"><button class="btn btn-primary" style="height:44px;flex:1;" data-action="assist-start-generated" data-idx="${m._idx}">Start Workout ${svgIcon('chevron')}</button>${youtubeButton(m.workout.name + ' workout routine', 'Watch generated workout on YouTube')}</div>
    </div>`;
  }
  if (m.alternatives){
    extra = `<div class="msg-actions">${m.alternatives.map(a=>`<button class="chip" data-action="open-exercise-from-assist" data-id="${a.id}">${esc(a.name)}</button>`).join('')}</div>`;
  }
  if (m.list){
    extra = `<div class="msg-actions">${m.list.map(a=>`<button class="chip" data-action="open-exercise-from-assist" data-id="${a.id}">${esc(a.name)}</button>`).join('')}</div>`;
  }
  if (m.fallbackQuery){
    extra = `<div class="msg-actions"><button class="chip is-active" data-action="assist-google-open" data-q="${esc(m.fallbackQuery)}">${svgIcon('google')} Search Google</button></div>`;
  }
  return `<div class="msg bot">${esc(m.text)}${extra}</div>`;
}
function assistSuggestSend(q){ $('assist-input').value = q; assistSend(); }
function assistSend(){
  const input = $('assist-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  AssistThread.push({role:'user', text});

  if (AssistSource==='google'){
    openGoogleSearch(text);
    AssistThread.push({role:'bot', text: navigator.onLine ? 'Opened Google Search in a new tab.' : 'You\u2019re offline. Google Search needs an internet connection — your HEX 333 assistant is still available below.'});
    renderAssist();
    return;
  }

  const res = gymAssistRespond(text, AssistCtx);
  if (res.ctx) AssistCtx = res.ctx;
  const msg = { role:'bot', text: res.text };
  if (res.type==='workout'){
    msg.workout = res.generatedWorkout;
    msg._idx = AssistThread.length + 1;
    window._assistGenWorkouts = window._assistGenWorkouts || {};
    window._assistGenWorkouts[msg._idx] = res.generatedWorkout;
  }
  if (res.type==='alternatives') msg.alternatives = res.alternatives;
  if (res.type==='exercise_list') msg.list = res.list;
  if (res.type==='fallback') msg.fallbackQuery = res.query;
  AssistThread.push(msg);
  Store.set(d=> d.gymAssistHistory.push({q:text, a:res.text, date:new Date().toISOString()}));
  renderAssist();
}
function openGoogleSearch(query){
  if (!navigator.onLine){ toast('You\u2019re offline — Google Search needs a connection','err'); return; }
  const url = 'https://www.google.com/search?q=' + encodeURIComponent(query);
  window.open(url, '_blank', 'noopener');
}

// ---------------------------------------------------------------------------
// HISTORY / ACHIEVEMENTS / FAVORITES (standalone screens)
// ---------------------------------------------------------------------------
function renderHistoryScreen(){
  const d = Store.get();
  $('history-content').innerHTML = `
    <div class="topbar solid"><button class="iconbtn" data-action="back">${svgIcon('back')}</button><div class="topbar-title">History</div><div style="width:40px;"></div></div>
    <div class="page-pad">${d.workoutHistory.length ? d.workoutHistory.map(historyRow).join('') : emptyStateHTML('clock','Your journey starts here','Complete your first workout.', 'Start Workout','nav','workouts')}</div>
  `;
}
function renderAchievementsScreen(){
  const d = Store.get();
  $('achievements-content').innerHTML = `
    <div class="topbar solid"><button class="iconbtn" data-action="back">${svgIcon('back')}</button><div class="topbar-title">Achievements</div><div style="width:40px;"></div></div>
    <div class="ach-grid">${ACHIEVEMENTS.map(a=>{
      const unlocked = d.achievements.unlocked.includes(a.id);
      return `<div class="glass ach-card ${unlocked?'':'locked'}">${hicon(a.icon,{accent:unlocked})}<span>${esc(a.name)}</span></div>`;
    }).join('')}</div>
  `;
}
function renderFavoritesScreen(){
  const d = Store.get();
  const favEx = d.favorites.exercises.map(id=>EX_BY_ID[id]).filter(Boolean);
  const favWk = d.favorites.workouts.map(id=>WK_BY_ID[id]).filter(Boolean);
  $('favorites-content').innerHTML = `
    <div class="topbar solid"><button class="iconbtn" data-action="back">${svgIcon('back')}</button><div class="topbar-title">My Favorites</div><div style="width:40px;"></div></div>
    ${(favEx.length+favWk.length)===0 ? `<div class="page-pad">${emptyStateHTML('star','No favorites yet','Save exercises and workouts for quick access.', 'Explore','nav','exercises')}</div>` : `
    ${favWk.length ? `<div class="section-head"><h3>Workouts</h3></div><div class="page-pad stack">${favWk.map(workoutListRow).join('')}</div>` : ''}
    ${favEx.length ? `<div class="section-head"><h3>Exercises</h3></div><div class="page-pad">${favEx.map(exerciseRow).join('')}</div>` : ''}
    `}
  `;
}

// ---------------------------------------------------------------------------
// CUSTOM WORKOUT BUILDER
// ---------------------------------------------------------------------------
function renderBuilder(){
  const editId = Router.params.id;
  const d = Store.get();
  if (editId){
    const existing = d.customWorkouts.find(w=>w.id===editId);
    BuilderState = existing ? JSON.parse(JSON.stringify(existing)) : { id:null, name:'', description:'', exercises:[] };
  } else if (!BuilderState){
    BuilderState = { id:null, name:'', description:'', exercises:[] };
  }
  paintBuilder();
}
function paintBuilder(){
  const rows = BuilderState.exercises.map((be,i)=>{
    const ex = EX_BY_ID[be.exerciseId];
    return `<div class="glass builder-exrow">
      <span class="drag">${svgIcon('workouts')}</span>
      <div class="info"><div class="n">${esc(ex.name)}</div><div class="s">${be.sets} sets × ${be.reps} reps</div></div>
      <div class="row-actions">${youtubeButton(ex.name + ' proper form tutorial', 'Watch exercise tutorial on YouTube')}<button class="iconbtn" style="width:32px;height:32px;" data-action="builder-remove-ex" data-i="${i}">${svgIcon('trash')}</button></div>
    </div>`;
  }).join('');
  $('builder-content').innerHTML = `
    <div class="topbar solid"><button class="iconbtn" data-action="back">${svgIcon('back')}</button><div class="topbar-title">Custom Workout</div><button class="btn btn-sm btn-primary" data-action="builder-save">Save</button></div>
    <div class="page-pad">
      <div class="field"><label>Workout Name</label><input class="input" id="builder-name" value="${esc(BuilderState.name)}" placeholder="e.g. My Push Day"></div>
      <div class="field"><label>Description</label><textarea class="textarea" id="builder-desc" placeholder="Optional notes...">${esc(BuilderState.description)}</textarea></div>
      <div class="row" style="margin:18px 0 10px;"><label style="font-weight:700;font-size:13px;">Exercises (${BuilderState.exercises.length})</label>
        <button class="btn btn-sm btn-ghost" data-action="builder-add-ex">${svgIcon('plus')} Add</button>
      </div>
      <div class="stack" id="builder-ex-list">${rows || '<p class="text-3" style="font-size:13px;">No exercises yet — tap Add to build your workout.</p>'}</div>
    </div>
  `;
  $('builder-name').addEventListener('input', e=> BuilderState.name = e.target.value);
  $('builder-desc').addEventListener('input', e=> BuilderState.description = e.target.value);
}
function openBuilderAddExercise(){
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:12px;">Add Exercise</h3>
    <div class="searchbar" style="margin-bottom:12px;">${svgIcon('search')}<input id="builder-pick-search" placeholder="Search exercises..."></div>
    <div class="stack" id="builder-pick-results" style="max-height:50vh;overflow-y:auto;"></div>
  `);
  const paint = (q)=>{
    const results = searchExercises(q, {}).slice(0,30);
    $('builder-pick-results').innerHTML = results.map(e=>`<div class="glass list-exercise card-tap" style="border-radius:14px;" data-action="builder-pick-ex" data-id="${e.id}">
      <div class="thumb">${hicon(CATEGORY_META[e.category]?CATEGORY_META[e.category].icon:'fullbody',{size:'sm'})}</div>
      <div class="info"><div class="name">${esc(e.name)}</div><div class="meta">${esc(e.primaryMuscle)}</div></div>
    </div>`).join('');
  };
  paint('');
  $('builder-pick-search').addEventListener('input', e=>paint(e.target.value));
}

// ---------------------------------------------------------------------------
// EMPTY STATE HELPER
// ---------------------------------------------------------------------------
function emptyStateHTML(icon, title, sub, btnLabel, action, routeOrId){
  return `<div class="empty-state">${hicon(icon,{size:'lg'})}<h3>${esc(title)}</h3><p>${esc(sub)}</p>
    ${btnLabel ? `<button class="btn btn-primary" data-action="${action}" data-route="${routeOrId||''}">${esc(btnLabel)}</button>` : ''}
  </div>`;
}
function emptyRow(text){ return `<p class="text-3" style="font-size:13px;padding:20px 0;text-align:center;">${esc(text)}</p>`; }

// ---------------------------------------------------------------------------
// TOUCH RIPPLE + HAPTIC FEEDBACK
// ---------------------------------------------------------------------------
(function initTouchFeel(){
  // Ripple on buttons and interactive glass elements
  const rippleSelector = '.btn,.iconbtn,.navitem,.card-tap,.list-workout,.selectcard,.suggest-item,.chip';

  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(rippleSelector);
    if (!el || el.disabled) return;

    // Set ripple origin for card-tap CSS
    if (el.classList.contains('card-tap')) {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
      const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);
      el.style.setProperty('--ripple-x', x + '%');
      el.style.setProperty('--ripple-y', y + '%');
    }

    // JS ripple for buttons
    if (el.matches('.btn,.iconbtn,.navitem')) {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement('span');
      ripple.className = 'touch-ripple';
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size/2}px;top:${e.clientY - rect.top - size/2}px;`;
      el.style.position = el.style.position || 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    }

    // Haptic feedback (if available)
    if (navigator.vibrate) navigator.vibrate(6);
  }, { passive: true });

  // Smooth horizontal scroll areas — snap-decelerate feel
  document.querySelectorAll('.chip-row,.hscroll,.workout-sequence').forEach(el => {
    el.style.scrollSnapType = 'x proximity';
    el.style.webkitOverflowScrolling = 'touch';
  });
})();

// ---------------------------------------------------------------------------
// GLOBAL ACTION DELEGATION
// ---------------------------------------------------------------------------
document.addEventListener('click', (e)=>{
  const t = e.target.closest('[data-action]');
  if (!t) return;
  const action = t.dataset.action;
  try { handleAction(action, t, e); }
  catch(err){ console.error('HEX333 action error', action, err); toast('Something went wrong there','err'); }
});

function handleAction(action, t, e){
  switch(action){
    case 'noop': break;
    case 'close-modal': closeModal(); break;
    case 'back': Router.back(); break;
    case 'nav': Router.navigate('#/'+t.dataset.route); break;
    case 'go-profile': Router.navigate('#/profile'); break;

    case 'open-notifications': toast('No new notifications'); break;
    case 'open-quick-menu': openQuickMenu(); break;

    case 'wk-tab': WorkoutsUI.tab = t.dataset.tab; WorkoutsUI.cat=null; WorkoutsUI.subfilter='all'; Router.navigate('#/workouts?tab='+t.dataset.tab); break;
    case 'filter-workout-cat': WorkoutsUI.cat = t.dataset.cat; WorkoutsUI.subfilter='all'; Router.navigate('#/workouts?cat='+t.dataset.cat); break;
    case 'clear-workout-cat': if(e) e.preventDefault(); WorkoutsUI.cat = null; WorkoutsUI.subfilter='all'; Router.navigate('#/workouts'); break;
    case 'wk-cat-pill': { const c = t.dataset.cat; WorkoutsUI.cat = c || null; WorkoutsUI.subfilter='all'; if(c) Router.navigate('#/workouts?cat='+c); else Router.navigate('#/workouts'); break; }
    case 'wk-subfilter': WorkoutsUI.subfilter = t.dataset.subfilter; renderWorkouts(); break;
    case 'open-workout': Router.navigate('#/workout/'+t.dataset.id); break;
    case 'open-custom-workout': Router.navigate('#/workout/'+t.dataset.id); break;
    case 'open-program': { const p = PROGRAMS.find(x=>x.id===t.dataset.id); if(p){ toast(p.name+' — '+p.weeks+' week program'); } break; }
    case 'open-youtube': openYouTubeSearch(t.dataset.query); break;
    case 'toggle-fav-workout': { const isFav = Store.toggleFavorite('workouts', t.dataset.id); toast(isFav?'Added to favorites':'Removed from favorites'); refreshCurrentScreen(); break; }
    case 'delete-custom-workout': confirmModal('Delete Workout?','This cannot be undone.', ()=>{ Store.set(d=>{ d.customWorkouts = d.customWorkouts.filter(w=>w.id!==t.dataset.id); }); closeModal(); renderWorkouts(); toast('Workout deleted'); }); break;

    case 'ex-cat': ExercisesUI.cat = t.dataset.cat; renderExerciseListOnly(); document.querySelectorAll('.chip-row .chip').forEach(c=>c.classList.remove('is-active')); t.classList.add('is-active'); break;
    case 'open-exercise': Router.navigate('#/exercise/'+t.dataset.id); break;
    case 'open-exercise-from-modal': closeModal(); Router.navigate('#/exercise/'+t.dataset.id); break;
    case 'open-exercise-from-assist': Router.navigate('#/exercise/'+t.dataset.id); break;
    case 'toggle-fav-exercise': { const isFav = Store.toggleFavorite('exercises', t.dataset.id); toast(isFav?'Added to favorites':'Removed from favorites'); refreshCurrentScreen(); break; }
    case 'open-muscle-finder': openMuscleFinder(); break;
    case 'finder-pick': finderPick(t.dataset.key); break;
    case 'open-eq-filter': openEquipmentFilterSheet(); break;
    case 'ex-tab': ExDetailUI.tab = t.dataset.tab; $('ex-tab-body').innerHTML = window._exDetailTabBody[t.dataset.tab]; document.querySelectorAll('.ex-tab').forEach(x=>x.classList.remove('is-active')); t.classList.add('is-active'); break;
    case 'add-to-workout': openAddToWorkoutSheet(t.dataset.id); break;

    case 'start-workout': closeModal(); startWorkoutFlow(t.dataset.id); break;
    case 'start-single-exercise': startSingleExercise(t.dataset.id); break;
    case 'complete-set': onCompleteSet(); break;
    case 'player-weight-inc': stepPlayerVal('weight',1); break;
    case 'player-weight-dec': stepPlayerVal('weight',-1); break;
    case 'player-reps-inc': stepPlayerVal('reps',1); break;
    case 'player-reps-dec': stepPlayerVal('reps',-1); break;
    case 'next-exercise-skip': if (!Player.isLastExercise()){ Player.nextExercise(); renderPlayer(); } else { finishWorkout(); } break;
    case 'prev-exercise': Player.prevExercise(); renderPlayer(); break;
    case 'exit-player': confirmModal('End Workout?','Your progress on this session will be lost.', ()=>{ closeModal(); WorkoutTimer.stop(); RestTimer.stop(); Router.navigate('#/home'); }); break;
    case 'player-menu': toast('Notes & options coming from this menu'); break;
    case 'close-summary': closeModal(); Router.navigate('#/home'); break;

    case 'rest-skip': RestTimer.skip(); break;
    case 'rest-add30': RestTimer.addSeconds(30); break;
    case 'rest-pause': { const paused = RestTimer.togglePause(); t.innerHTML = paused ? svgIcon('play')+' Resume' : svgIcon('pause')+' Pause'; break; }

    case 'pg-tab': ProgressUI.tab = t.dataset.tab; renderProgress(); break;
    case 'open-history-item': openHistoryDetail(t.dataset.id); break;

    case 'edit-name': editProfileField('name','Your Name'); break;
    case 'edit-goal': openPickerSheet('Goal', Object.keys(GOAL_META).map(k=>({key:k,label:GOAL_META[k].label})), 'goal'); break;
    case 'edit-experience': openPickerSheet('Experience', ['Beginner','Intermediate','Advanced'].map(x=>({key:x,label:x})), 'experience'); break;
    case 'edit-equipment': openPickerSheet('Equipment', EQUIPMENT_LIST.map(x=>({key:x,label:x})), 'equipment', true); break;
    case 'set-unit': Store.set(d=> d.profile.unit = t.dataset.u); renderProfile(); toast('Units set to '+t.dataset.u.toUpperCase()); break;
    case 'set-theme': applyTheme(t.dataset.t); renderProfile(); break;
    case 'do-export': exportAllData(); toast('Data exported'); break;
    case 'do-import': $('import-file-input').click(); break;
    case 'install-pwa':
      if (window.deferredInstallPrompt) {
        window.deferredInstallPrompt.prompt();
        window.deferredInstallPrompt.userChoice.then(() => {
          window.deferredInstallPrompt = null;
          if (Router.current === '/profile') renderProfile();
        });
      }
      break;
    case 'confirm-clear-data': confirmModal('Delete All Data?','This cannot be undone.', ()=>{ Store.clearAll(); closeModal(); toast('All data cleared'); Router.navigate('#/home'); }, true); break;
    case 'open-planner': openPlannerSheet(); break;
    case 'open-notes': openNotesSheet(); break;

    case 'assist-suggest': assistSuggestSend(t.dataset.q); break;
    case 'assist-send': assistSend(); break;
    case 'assist-mic': toast('Voice input isn\u2019t available in this browser demo'); break;
    case 'assist-source': AssistSource = t.dataset.src; renderAssist(); break;
    case 'assist-clear': AssistThread = []; renderAssist(); break;
    case 'assist-start-generated': { const gen = window._assistGenWorkouts[t.dataset.idx]; if (gen) startGeneratedWorkout(gen); break; }
    case 'assist-google-open': openGoogleSearch(t.dataset.q); break;

    case 'builder-add-ex': openBuilderAddExercise(); break;
    case 'builder-pick-ex': { const ex = EX_BY_ID[t.dataset.id]; BuilderState.exercises.push({exerciseId:ex.id, sets:ex.sets, reps:ex.reps, rest:ex.rest}); closeModal(); paintBuilder(); break; }
    case 'builder-remove-ex': BuilderState.exercises.splice(parseInt(t.dataset.i,10),1); paintBuilder(); break;
    case 'builder-save': saveBuilderWorkout(); break;

    default: break;
  }
}

function refreshCurrentScreen(){ Router.resolve(); }

function stepPlayerVal(kind, dir){
  const ex = Player.current();
  const unit = Store.get().profile.unit;
  if (kind==='weight'){
    const step = unit==='lb' ? 5 : 2.5;
    let shown = displayWeight(ex.currentWeight) + dir*step;
    shown = Math.max(0, shown);
    ex.currentWeight = unit==='lb' ? lbToKg(shown) : shown;
    $('player-weight-val').textContent = Math.round(displayWeight(ex.currentWeight)*10)/10;
  } else {
    ex.currentReps = Math.max(0, ex.currentReps + dir);
    $('player-reps-val').textContent = ex.currentReps;
  }
}

function confirmModal(title, sub, onConfirm, danger){
  openSheet(`
    <h3 class="h-display" style="font-size:18px;margin-bottom:6px;">${esc(title)}</h3>
    <p class="text-2" style="font-size:13.5px;margin-bottom:20px;">${esc(sub)}</p>
    <div class="stack">
      <button class="btn ${danger?'btn-danger':'btn-primary'} btn-block" id="confirm-yes">${danger?'Delete Everything':'Confirm'}</button>
      <button class="btn btn-ghost btn-block" id="confirm-no">Cancel</button>
    </div>
  `, {center:true});
  $('confirm-yes').onclick = onConfirm;
  $('confirm-no').onclick = closeModal;
}

function editProfileField(field, label){
  const d = Store.get();
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">${esc(label)}</h3>
    <input class="input" id="edit-field-input" value="${esc(d.profile[field]||'')}" style="margin-bottom:16px;">
    <button class="btn btn-primary btn-block" id="edit-field-save">Save</button>
  `, {center:true});
  $('edit-field-save').onclick = ()=>{
    Store.set(dd=> dd.profile[field] = $('edit-field-input').value.trim());
    closeModal(); renderProfile(); toast('Saved');
  };
}
function openPickerSheet(title, options, field, multi){
  const d = Store.get();
  const current = multi ? (d.profile[field]||[]) : d.profile[field];
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">${esc(title)}</h3>
    <div class="stack" id="picker-list">
      ${options.map(o=>`<button class="glass card-tap" style="padding:14px;display:flex;justify-content:space-between;align-items:center;" data-k="${esc(o.key)}">
        <span>${esc(o.label)}</span>${(multi? current.includes(o.key): current===o.key) ? svgIcon('check') : ''}
      </button>`).join('')}
    </div>
  `, {center:true});
  $('picker-list').querySelectorAll('button').forEach(b=>{
    b.addEventListener('click', ()=>{
      Store.set(dd=>{
        if (multi){
          const list = dd.profile[field];
          const i = list.indexOf(b.dataset.k);
          if (i>-1) list.splice(i,1); else list.push(b.dataset.k);
        } else {
          dd.profile[field] = b.dataset.k;
        }
      });
      if (multi){ openPickerSheet(title, options, field, multi); }
      else { closeModal(); renderProfile(); }
    });
  });
}
function openEquipmentFilterSheet(){
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">Filter by Equipment</h3>
    <div class="chip-row" style="flex-wrap:wrap;">
      <button class="chip ${!ExercisesUI.equipment?'is-active':''}" data-k="">All</button>
      ${EQUIPMENT_LIST.map(eq=>`<button class="chip ${ExercisesUI.equipment===eq?'is-active':''}" data-k="${eq}">${eq}</button>`).join('')}
    </div>
  `, {center:true});
  document.querySelectorAll('#modal-sheet-wrap .chip').forEach(b=>{
    b.addEventListener('click', ()=>{ ExercisesUI.equipment = b.dataset.k || null; closeModal(); renderExercises(); });
  });
}
function openAddToWorkoutSheet(exId){
  const d = Store.get();
  if (!d.customWorkouts.length){
    openSheet(`<div class="empty-state">${hicon('workouts',{size:'lg'})}<h3>No custom workouts yet</h3><p>Create one first, then add exercises to it.</p>
      <button class="btn btn-primary" id="goto-builder">Create Workout</button></div>`, {center:true});
    $('goto-builder').onclick = ()=>{ closeModal(); Router.navigate('#/builder'); };
    return;
  }
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">Add to Workout</h3>
    <div class="stack">${d.customWorkouts.map(w=>`<button class="glass card-tap" style="padding:14px;text-align:left;" data-id="${w.id}">${esc(w.name)}</button>`).join('')}</div>
  `, {center:true});
  document.querySelectorAll('#modal-sheet-wrap [data-id]').forEach(b=>{
    b.addEventListener('click', ()=>{
      const ex = EX_BY_ID[exId];
      let wname = '';
      Store.set(dd=>{
        const w = dd.customWorkouts.find(x=>x.id===b.dataset.id);
        w.exercises.push({exerciseId:ex.id, sets:ex.sets, reps:ex.reps, rest:ex.rest});
        wname = w.name;
      });
      closeModal(); toast('Added to '+wname);
    });
  });
}
function saveBuilderWorkout(){
  if (!BuilderState.name.trim()){ toast('Give your workout a name','err'); return; }
  if (!BuilderState.exercises.length){ toast('Add at least one exercise','err'); return; }
  Store.set(d=>{
    if (BuilderState.id){
      const i = d.customWorkouts.findIndex(w=>w.id===BuilderState.id);
      d.customWorkouts[i] = BuilderState;
    } else {
      BuilderState.id = 'c'+Date.now();
      d.customWorkouts.push(BuilderState);
    }
  });
  toast('Workout saved');
  BuilderState = null;
  Router.navigate('#/workouts?tab=custom');
}
function openHistoryDetail(id){
  const d = Store.get();
  const h = d.workoutHistory.find(x=>x.id===id);
  if (!h) return;
  openSheet(`
    <h3 class="h-display" style="font-size:18px;margin-bottom:4px;">${esc(h.workoutName)}</h3>
    <p class="text-2" style="font-size:12.5px;margin-bottom:16px;">${new Date(h.date).toLocaleString()}</p>
    <div class="grid3" style="margin-bottom:16px;">
      <div class="glass stat-hero"><div class="n">${Math.round((h.durationMs||0)/60000)}</div><div class="l">Min</div></div>
      <div class="glass stat-hero"><div class="n">${h.setsCount}</div><div class="l">Sets</div></div>
      <div class="glass stat-hero"><div class="n">${h.volume}</div><div class="l">${unitLabel()}</div></div>
    </div>
    <div class="stack">${h.exercises.map(ex=>`<div class="glass card"><b style="font-size:13px;">${esc(ex.name)}</b><div class="text-2" style="font-size:12px;margin-top:6px;">${ex.sets.map(s=>`${displayWeight(s.weight)}${unitLabel()}×${s.reps}`).join('  ·  ')||'No sets logged'}</div></div>`).join('')}</div>
  `);
}
function openPlannerSheet(){
  const d = Store.get();
  const days = [['mon','MON'],['tue','TUE'],['wed','WED'],['thu','THU'],['fri','FRI'],['sat','SAT'],['sun','SUN']];
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">Weekly Planner</h3>
    <div class="stack">${days.map(pair=>{
      const k=pair[0], label=pair[1];
      const wkId = d.planner[k];
      const wk = wkId ? WK_BY_ID[wkId] : null;
      return `<button class="glass card-tap" style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;" data-action="planner-pick-day" data-day="${k}">
        <span style="font-weight:700;font-size:12.5px;color:var(--text-3);width:44px;">${label}</span>
        <span style="flex:1;text-align:left;margin-left:8px;">${wk ? esc(wk.name) : 'Rest / Not set'}</span>
        ${svgIcon('chevron')}
      </button>`;
    }).join('')}</div>
  `);
  document.querySelectorAll('#modal-sheet-wrap [data-action="planner-pick-day"]').forEach(b=>{
    b.addEventListener('click', ()=> openPlannerDayPicker(b.dataset.day));
  });
}
function openPlannerDayPicker(day){
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">${day.toUpperCase()}</h3>
    <div class="stack" style="max-height:50vh;overflow-y:auto;">
      <button class="glass card-tap" style="padding:12px 14px;" data-id="">Rest Day</button>
      ${WORKOUTS.slice(0,30).map(w=>`<button class="glass card-tap" style="padding:12px 14px;text-align:left;" data-id="${w.id}">${esc(w.name)}</button>`).join('')}
    </div>
  `);
  document.querySelectorAll('#modal-sheet-wrap [data-id]').forEach(b=>{
    b.addEventListener('click', ()=>{
      Store.set(d=>{ if (b.dataset.id) d.planner[day]=b.dataset.id; else delete d.planner[day]; });
      closeModal(); toast('Planner updated'); openPlannerSheet();
    });
  });
}
function openNotesSheet(){
  const d = Store.get();
  openSheet(`
    <h3 class="h-display" style="font-size:17px;margin-bottom:14px;">General Notes</h3>
    <textarea class="textarea" id="notes-general" style="min-height:140px;" placeholder="Next session: increase bench press to 62.5kg...">${esc((d.notes.general||[]).join('\n'))}</textarea>
    <button class="btn btn-primary btn-block" style="margin-top:14px;" id="notes-save">Save</button>
  `, {center:true});
  $('notes-save').onclick = ()=>{
    Store.set(dd=> dd.notes.general = $('notes-general').value.split('\n').filter(Boolean));
    closeModal(); toast('Notes saved');
  };
}

// ---------------------------------------------------------------------------
// ROUTES
// ---------------------------------------------------------------------------
function setupRoutes(){
  Router.on('/home', ()=>{ showScreen('screen-home'); renderHome(); });
  Router.on('/workouts', ()=>{ showScreen('screen-workouts'); renderWorkouts(); });
  Router.on('/workout', ()=>{ showScreen('screen-workout-detail'); renderWorkoutDetail(); });
  Router.on('/exercises', ()=>{ showScreen('screen-exercises'); renderExercises(); });
  Router.on('/exercise', ()=>{ showScreen('screen-exercise-detail'); renderExerciseDetail(); });
  Router.on('/progress', ()=>{ showScreen('screen-progress'); renderProgress(); });
  Router.on('/profile', ()=>{ showScreen('screen-profile'); renderProfile(); });
  Router.on('/assist', ()=>{ showScreen('screen-assist'); renderAssist(); });
  Router.on('/history', ()=>{ showScreen('screen-history'); renderHistoryScreen(); });
  Router.on('/achievements', ()=>{ showScreen('screen-achievements'); renderAchievementsScreen(); });
  Router.on('/favorites', ()=>{ showScreen('screen-favorites'); renderFavoritesScreen(); });
  Router.on('/builder', ()=>{ hideChrome(); showScreen('screen-builder'); renderBuilder(); });
  Router.on('/quick', ()=>{ WorkoutsUI.tab='quick'; showScreen('screen-workouts'); renderWorkouts(); });
  Router.on('/planner', ()=>{ showScreen('screen-home'); renderHome(); openPlannerSheet(); });
}

// ---------------------------------------------------------------------------
// SERVICE WORKER & PWA
// ---------------------------------------------------------------------------
window.deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.deferredInstallPrompt = e;
  if (Router.current === '/profile') renderProfile();
});

function registerSW(){
  if ('serviceWorker' in navigator){
    window.addEventListener('load', ()=>{
      navigator.serviceWorker.register('sw.js').catch(()=>{ /* offline-first best effort */ });
    });
  }
}

// ---------------------------------------------------------------------------
// LIVE CLOCK
// ---------------------------------------------------------------------------
function startLiveClock() {
  const clockEl = document.getElementById('live-clock');
  if (!clockEl) return;
  function update() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  update();
  setInterval(update, 1000);

  // Dragging logic
  let isDragging = false;
  let startX = 0, startY = 0;
  let initialRight = 0, initialTop = 0;

  function getX(e) { return e.touches ? e.touches[0].clientX : e.clientX; }
  function getY(e) { return e.touches ? e.touches[0].clientY : e.clientY; }

  function onDown(e) {
    isDragging = true;
    startX = getX(e);
    startY = getY(e);
    const rect = clockEl.getBoundingClientRect();
    initialRight = window.innerWidth - rect.right;
    initialTop = rect.top;
  }

  function onMove(e) {
    if (!isDragging) return;
    e.preventDefault();
    const dx = getX(e) - startX;
    const dy = getY(e) - startY;

    let newTop = initialTop + dy;
    let newRight = initialRight - dx;

    // Boundary checks
    const maxX = window.innerWidth - clockEl.offsetWidth;
    const maxY = window.innerHeight - clockEl.offsetHeight;
    
    let newLeft = window.innerWidth - newRight - clockEl.offsetWidth;
    if (newLeft < 0) newRight = window.innerWidth - clockEl.offsetWidth;
    if (newLeft > maxX) newRight = 0;

    if (newTop < 0) newTop = 0;
    if (newTop > maxY) newTop = maxY;

    clockEl.style.top = newTop + 'px';
    clockEl.style.right = newRight + 'px';
  }

  function onUp() { isDragging = false; }

  clockEl.addEventListener('mousedown', onDown);
  clockEl.addEventListener('touchstart', onDown, {passive: false});
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, {passive: false});
  window.addEventListener('mouseup', onUp);
  window.addEventListener('touchend', onUp);
}

// ---------------------------------------------------------------------------
// INIT
// ---------------------------------------------------------------------------
(function init(){
  Store.load();
  applyTheme(Store.get().profile.theme || 'lime');
  setupChrome();
  setupRoutes();
  registerSW();
  startLiveClock();
  bootSplash();
})();
