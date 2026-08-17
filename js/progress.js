// HEX 333 — progress: streaks, PR detection, stat aggregation for charts

function isSameDay(a,b){
  const da=new Date(a), db=new Date(b);
  return da.getFullYear()===db.getFullYear() && da.getMonth()===db.getMonth() && da.getDate()===db.getDate();
}
function daysBetween(a,b){
  const da=new Date(a).setHours(0,0,0,0), db=new Date(b).setHours(0,0,0,0);
  return Math.round((db-da)/(1000*60*60*24));
}

function updateStreakOnComplete(d, dateISO){
  const s = d.streak;
  if (!s.lastWorkoutDate){
    s.current = 1;
  } else {
    const diff = daysBetween(s.lastWorkoutDate, dateISO);
    if (diff === 0) { /* same day, no change */ }
    else if (diff === 1) s.current += 1;
    else if (diff > 1) s.current = 1;
  }
  s.lastWorkoutDate = dateISO;
  if (s.current > s.longest) s.longest = s.current;
}

// session = { workoutId, workoutName, exercises:[{exerciseId,name,sets:[{weight,reps}]}], durationMs }
function recordWorkoutCompletion(session){
  const dateISO = new Date().toISOString();
  const newPRs = [];

  Store.set(d=>{
    let totalVolume = 0, totalSets = 0, totalReps = 0;
    session.exercises.forEach(ex=>{
      const validSets = ex.sets.filter(s=> s.reps>0);
      totalSets += validSets.length;
      validSets.forEach(s=>{ totalVolume += (s.weight||0) * (s.reps||0); totalReps += s.reps; });

      if (!d.exerciseHistory[ex.exerciseId]) d.exerciseHistory[ex.exerciseId] = [];
      d.exerciseHistory[ex.exerciseId].push({ date: dateISO, sets: validSets });

      const bestSet = validSets.reduce((best,s)=> (s.weight>((best&&best.weight)||0) ? s : best), null);
      if (bestSet && bestSet.weight>0){
        const prev = d.personalRecords[ex.exerciseId];
        if (!prev || bestSet.weight > prev.weight){
          d.personalRecords[ex.exerciseId] = { weight:bestSet.weight, reps:bestSet.reps, date:dateISO, exerciseName: ex.name };
          newPRs.push({ exerciseId:ex.exerciseId, name:ex.name, weight:bestSet.weight, reps:bestSet.reps });
        }
      }
    });

    d.workoutHistory.unshift({
      id: 'h' + Date.now(),
      workoutId: session.workoutId, workoutName: session.workoutName, date: dateISO,
      durationMs: session.durationMs, exerciseCount: session.exercises.length,
      setsCount: totalSets, repsCount: totalReps, volume: Math.round(totalVolume),
      exercises: session.exercises.map(e=>({exerciseId:e.exerciseId, name:e.name, sets:e.sets})),
    });

    updateStreakOnComplete(d, dateISO);
  });

  const unlocked = checkAchievements();
  return { newPRs, unlocked, streak: Store.get().streak.current };
}

function computeStats(){
  const d = Store.get();
  const h = d.workoutHistory;
  const now = Date.now();
  const weekAgo = now - 7*86400000;
  const monthAgo = now - 30*86400000;

  const totalWorkouts = h.length;
  const weekly = h.filter(x=> new Date(x.date).getTime() >= weekAgo).length;
  const monthly = h.filter(x=> new Date(x.date).getTime() >= monthAgo).length;
  const totalMs = h.reduce((s,x)=> s + (x.durationMs||0), 0);
  const totalVolume = h.reduce((s,x)=> s + (x.volume||0), 0);
  const totalSets = h.reduce((s,x)=> s + (x.setsCount||0), 0);
  const totalReps = h.reduce((s,x)=> s + (x.repsCount||0), 0);

  const muscleCounts = {};
  h.forEach(session=> session.exercises.forEach(e=>{
    const ex = EX_BY_ID[e.exerciseId]; if (!ex) return;
    muscleCounts[ex.category] = (muscleCounts[ex.category]||0) + 1;
  }));
  let mostTrained = null, max=0;
  for (const k in muscleCounts){ if (muscleCounts[k]>max){ max=muscleCounts[k]; mostTrained=k; } }

  return {
    totalWorkouts, weekly, monthly, totalMs, totalVolume, totalSets, totalReps,
    currentStreak: d.streak.current, longestStreak: d.streak.longest,
    mostTrained, muscleCounts,
    avgDurationMs: totalWorkouts ? Math.round(totalMs/totalWorkouts) : 0,
    prCount: Object.keys(d.personalRecords).length,
  };
}

// last 7 days: workouts-per-day counts, Mon-first
function weeklyBarData(){
  const d = Store.get();
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const counts = [0,0,0,0,0,0,0];
  const today = new Date();
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay()+6)%7));
  monday.setHours(0,0,0,0);
  d.workoutHistory.forEach(h=>{
    const diff = daysBetween(monday, h.date);
    if (diff>=0 && diff<7) counts[diff]++;
  });
  return days.map((label,i)=>({label, value:counts[i]}));
}

function last6WeeksVolume(){
  const d = Store.get();
  const buckets = new Array(6).fill(0);
  const now = Date.now();
  d.workoutHistory.forEach(h=>{
    const weeksAgo = Math.floor((now - new Date(h.date).getTime()) / (7*86400000));
    if (weeksAgo>=0 && weeksAgo<6) buckets[5-weeksAgo] += (h.volume||0);
  });
  return buckets.map((v,i)=>({label:`W${i+1}`, value:v}));
}

function calendarMonth(year, month){ // month: 0-indexed
  const d = Store.get();
  const doneDates = new Set(d.workoutHistory.map(h=> new Date(h.date).toDateString()));
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay()+6)%7; // Mon=0
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const cells = [];
  for (let i=0;i<startOffset;i++) cells.push(null);
  for (let day=1; day<=daysInMonth; day++){
    const dt = new Date(year, month, day);
    cells.push({ day, done: doneDates.has(dt.toDateString()), isToday: isSameDay(dt, new Date()) });
  }
  return cells;
}

function exerciseWeightProgression(exerciseId){
  const d = Store.get();
  const hist = d.exerciseHistory[exerciseId] || [];
  return hist.map(h=>{
    const top = h.sets.reduce((m,s)=> Math.max(m, s.weight||0), 0);
    return { date: h.date, weight: top };
  });
}
